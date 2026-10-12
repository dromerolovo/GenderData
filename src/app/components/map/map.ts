import { Component, OnInit, OnDestroy, ElementRef, ViewChild, PLATFORM_ID, inject, ChangeDetectorRef, effect, Input, HostListener, signal, untracked } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { Router } from '@angular/router';
import * as THREE from 'three';
import { MapState } from '../../services/state/map-state/map-state';
import { DataState } from '../../services/state/data-state/data-state';
import { ChoroplethClassifier } from '../../core/services/classifier/choropleth-classifier';
import { MapLegend } from "./map-legend/map-legend";
import { LegendState } from '../../services/state/leyend-state/legend-state';

import { SceneManagerService } from './map-scene/SceneManagerService';
import { CameraControllerService } from './map-scene/CameraControllerService';
import { MouseHandlerService } from './map-scene/MouseHandlerService';
import { GeometryBuilderService } from './map-scene/GeometryBuilderService';
// import { TooltipConnectorService } from './map-scene/TooltipConnectorService';
import { MapFilters } from "./map-filters/map-filters";
import { MapDisplayControls } from './map-display-controls/map-display-controls';
import { InformationTooltip } from '../common/information-tooltip/information-tooltip';
import { MapDensityScale } from './map-density-scale/map-density-scale';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { getOptionLabelKey, getTopicLabelKey, topicHasFilter, isRateMetric, populationFilter, INDICATOR_TOPIC_KEYS, TopicKey, GeoData, Filter } from '../../core/ssot/topics';
import { FilterOptions } from '../../services/state/filter-options/filter-options';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, NzIconModule, MapDisplayControls, MapDensityScale, FormsModule, NzSelectModule, InformationTooltip, TranslocoPipe],
  providers: [
    SceneManagerService,
    CameraControllerService,
    MouseHandlerService,
    GeometryBuilderService,
    // TooltipConnectorService
  ],
  templateUrl: './map.html',
  styleUrls: ['./map.scss']
})
export class MapComponent implements OnInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) canvasContainer!: ElementRef;
  @Input() departmentSelectionMode = false;

  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private mapState = inject(MapState);
  private classifier = inject(ChoroplethClassifier);
  private legendState = inject(LegendState);

  private sceneManager = inject(SceneManagerService);
  private cameraController = inject(CameraControllerService);
  private mouseHandler = inject(MouseHandlerService);
  private geometryBuilder = inject(GeometryBuilderService);
  // private tooltipConnector = inject(TooltipConnectorService);

  private dataState = inject(DataState);
  private filterOptions = inject(FilterOptions);
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private animationId?: number;
  private previousTopicKey?: TopicKey | null;
  private departmentYearsSynced = false;
  private sceneReady = signal(false);
  private resizeObserver?: ResizeObserver;

  autoRotate = true;

  get tooltipVisible() { return this.mouseHandler.tooltipVisible; }
  get tooltipContent() { return this.mouseHandler.tooltipContent; }
  get tooltipPosition() { return this.mouseHandler.tooltipPosition; }
  get activeYear() { return this.mapState.getActiveFilter().year; }
  get isReady() { return this.mapState.isReady(); }
  

  constructor() {
    effect(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      if (!this.sceneReady()) return;
      const state = this.mapState.mapState$();
      const view = this.mapState.displayView$();
      this.sceneManager.deleteAllMeshes();
      this.mouseHandler.clearHoveredMesh();

      if (view === '2d') {
        this.cameraController.setTopDownView();
      } else {
        this.cameraController.resetView();
      }

      const geoData = this.dataState.geoData$();
      if (geoData) {
        const topic = state.activeTopicKey;
        if (topic) {
          const filter = this.mapState.getTopicFilter(topic);
          const scaleValues = this.dataState.topicHasGender(topic) && filter.gender !== 'all'
            ? this.dataState.getGenderCombinedDataSet(geoData.features, topic, filter)
            : this.dataState.getFilteredDataSet(geoData.features, topic, filter);
          const validValues = scaleValues.filter((v): v is number => v != null);
          this.classifier.loadData(validValues, topic, filter);
          const dataMin = validValues.length ? Math.min(...validValues) : 0;
          const dataMax = validValues.length ? Math.max(...validValues) : 0;
          this.legendState.updateLegendState(this.classifier.getIntervals(), this.classifier.getColors(), dataMin, dataMax);
          const isRate = isRateMetric(filter.metric);
          const nationalValue = this.dataState.getAverageForTopicFilter(topic, filter);
          this.mouseHandler.setContext(nationalValue, isRate);
        }

        this.processGeoData(geoData, view);

        if (this.departmentSelectionMode) {
          const selectedDepartment = this.mapState.getSelectedDepartment();
          if (selectedDepartment) {
            this.focusSelectedDepartment(selectedDepartment);
          }
        }
      }
    });

    effect(() => {
      if (!isPlatformBrowser(this.platformId) || !this.departmentSelectionMode) return;
      const selectedDepartment = this.mapState.selectedDepartment$();
      if (!selectedDepartment) return;
      this.focusSelectedDepartment(selectedDepartment);
    });

    // Department view: once the filters exist, show every indicator at the same year.
    effect(() => {
      if (!this.departmentSelectionMode || this.departmentYearsSynced || !this.mapState.isReady()) return;
      this.departmentYearsSynced = true;
      untracked(() => {
        const previousYear = this.mapState.getTopicFilter(this.previousTopicKey ?? 'population').year;
        this.mapState.resetFilter('human-trafficking');
        this.setYearForAllTopics(this.clampToDepartmentYears(previousYear));
      });
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (this.departmentSelectionMode) {
        this.previousTopicKey = this.mapState.mapState$().activeTopicKey;
        this.mapState.setActiveTopicKey('human-trafficking');
      }
      this.sceneManager.initScene(this.canvasContainer.nativeElement);
      this.cameraController.setCamera(this.sceneManager.getCamera());
      this.sceneReady.set(true);
      this.setupControls();
      this.animate();
    }
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.resizeObserver?.disconnect();
    this.sceneManager.dispose();
    if (this.departmentSelectionMode) {
      this.mapState.setActiveTopicKey(this.previousTopicKey ?? null);
    }
  }

  private setupControls(): void {
    const canvas = this.sceneManager.getRenderer().domElement;

    canvas.addEventListener('contextmenu', (e: MouseEvent) => {
      e.preventDefault();
    });

    canvas.addEventListener('mousedown', (e: MouseEvent) => {
      if (this.departmentSelectionMode) return;
      this.mouseHandler.handleMouseDown(e);
    });

    canvas.addEventListener('mousemove', (e: MouseEvent) => {
      if (this.departmentSelectionMode) return;
      const result = this.mouseHandler.handleMouseMove(
        e,
        canvas,
        this.sceneManager.getCamera(),
        this.sceneManager.getScene(),
        this.cdr
      );

      canvas.style.cursor = this.mouseHandler.tooltipVisible ? 'pointer' : 'default';

      if(result.isPanning && result.deltaX !== undefined && result.deltaY !== undefined) {
        this.cameraController.handlePan(result.deltaX, result.deltaY);
      } 

      else if (result.isDragging && this.mapState.displayView$() === '3d' && result.deltaX !== undefined && result.deltaY !== undefined) {
        this.cameraController.handleDrag(result.deltaX, result.deltaY);
      }
    });

    canvas.addEventListener('mouseup', () => {
      if (this.departmentSelectionMode) return;
      this.mouseHandler.handleMouseUp();
    });

    canvas.addEventListener('dblclick', (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, this.sceneManager.getCamera());
      const intersects = raycaster.intersectObjects(this.sceneManager.getScene().children);
      if (intersects.length > 0) {
        const name = intersects[0].object.userData?.['name'];
        if (name) {
          this.mapState.setSelectedDepartment(name);
          this.router.navigate(['/perfil-departamental']);
        }
      }
    });


    // canvas.addEventListener('wheel', (e: WheelEvent) => {
    //   e.preventDefault();
    //   this.cameraController.handleZoom(e.deltaY);
    // });

    window.addEventListener('resize', () => this.onWindowResize());

    this.resizeObserver = new ResizeObserver(() => this.onWindowResize());
    this.resizeObserver.observe(this.canvasContainer.nativeElement);
  }

  private processGeoData(data: GeoData, mode: '2d' | '3d' = '3d'): void {
    const topic = this.mapState.mapState$().activeTopicKey;

    const flatHeight = this.classifier.getExtrusionVals()[0] * 5;

    if (!topic || (this.departmentSelectionMode && !this.mapState.getSelectedDepartment())) {
      data.features.forEach(feature => {
        const { meshes, borders } = this.geometryBuilder.createExtrudedRegion(
          feature, 0xFAF5FF, flatHeight, 0, mode, 0xE8CEFD
        );
        meshes.forEach(mesh => this.sceneManager.addToScene(mesh));
        borders.forEach(border => this.sceneManager.addToScene(border));
      });
      return;
    }

    const filter = this.mapState.getTopicFilter(topic);
    
    const selectedDepartment = this.departmentSelectionMode ? this.mapState.getSelectedDepartment() : null;
    const normalizedSelectedDepartment = selectedDepartment
      ? this.normalizeDepartmentName(selectedDepartment)
      : null;
    const hasSelectedDepartmentMatch = normalizedSelectedDepartment
      ? data.features.some(feature =>
          this.normalizeDepartmentName(feature.properties.departmentName) === normalizedSelectedDepartment
        )
      : false;
    const lowestDensityColor = this.classifier.getColors()[0];

    data.features.forEach(feature => {
      // Missing values render like 0 (lowest color), as before.
      const incidences = this.dataState.getFilteredData(feature, topic, filter) ?? 0;
      const values = this.classifier.getValuesFromExtrusion(incidences);
      const featureDepartment = this.normalizeDepartmentName(feature.properties.departmentName);
      const isSelectedDepartment = !!normalizedSelectedDepartment && featureDepartment === normalizedSelectedDepartment;

      let colorForExtrusion: number;
      if (this.departmentSelectionMode) {
        colorForExtrusion = isSelectedDepartment ? 0xEB476F : lowestDensityColor;
      } else {
        colorForExtrusion =
          normalizedSelectedDepartment && hasSelectedDepartmentMatch && !isSelectedDepartment
            ? lowestDensityColor
            : values.colorForExtrusion;
      }

      const { meshes, borders } = this.geometryBuilder.createExtrudedRegion(
        feature,
        colorForExtrusion,
        values.heightForExtrusion,
        incidences,
        mode
      );

      meshes.forEach(mesh => { this.sceneManager.addToScene(mesh); });
      borders.forEach(border => this.sceneManager.addToScene(border));
    });
  }

  // private updateConnectorLine(): void {
  //   this.sceneManager.removeFromScene('connector');
  //
  //   const hoveredMesh = this.mouseHandler.getHoveredMesh();
  //   if (!hoveredMesh || !this.tooltipVisible) return;
  //
  //   const line = this.tooltipConnector.createConnectorLine(
  //     hoveredMesh,
  //     this.tooltipPosition,
  //     this.sceneManager.getCamera(),
  //     this.canvasContainer.nativeElement
  //   );
  //
  //   this.sceneManager.addToScene(line);
  // }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());

    if (
      this.autoRotate &&
      this.mapState.displayView$() === '3d' &&
      !this.mouseHandler.isDraggingNow() &&
      !this.mouseHandler.isPanningNow() &&
      !this.cameraController.isTransitioning()
    ) {
      this.cameraController.autoRotate();
    }

    this.cameraController.updateTransition();

    // this.updateConnectorLine();
    
    this.sceneManager.render();
  }

  private onWindowResize(): void {
    const container = this.canvasContainer.nativeElement;
    this.sceneManager.resize(container.clientWidth, container.clientHeight);
  }

  private normalizeDepartmentName(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  private focusSelectedDepartment(departmentName: string): void {
    const scene = this.sceneManager.getScene();
    if (!scene) return;

    const normalizedTarget = this.normalizeDepartmentName(departmentName);
    const departmentMeshes = scene.children.filter((object): object is THREE.Mesh => {
      if (!(object instanceof THREE.Mesh)) return false;
      if (object.name === 'connector') return false;
      const meshName = String(object.userData?.['name'] ?? '');
      return this.normalizeDepartmentName(meshName) === normalizedTarget;
    });

    if (!departmentMeshes.length) return;

    const bounds = new THREE.Box3();
    departmentMeshes.forEach(mesh => bounds.expandByObject(mesh));

    this.cameraController.focusOnBounds(bounds, this.mapState.displayView$());
  }

  @HostListener('mouseleave')
  onHostMouseLeave(): void {
    this.mouseHandler.clearHoveredMesh();
  }

  toggleAutoRotate(): void {
    this.autoRotate = !this.autoRotate;
  }

  setYearFilterValue(year: number): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) {
      this.mapState.updateFilterValue('population', 'year', year);
      return;
    }
    if (!this.departmentSelectionMode) {
      this.mapState.updateFilterValue(topic, 'year', year);
      return;
    }

    this.setYearForAllTopics(this.clampToDepartmentYears(year));
  }

  /** The department view shows every indicator at once, so it only offers years all of them have. */
  private departmentYears(): number[] {
    return this.filterOptions.getCommonYears(INDICATOR_TOPIC_KEYS);
  }

  private clampToDepartmentYears(year: number): number {
    const years = this.departmentYears();
    return Math.min(years[years.length - 1], Math.max(years[0], year));
  }

  private setYearForAllTopics(year: number): void {
    INDICATOR_TOPIC_KEYS.forEach(topic => this.mapState.updateFilterValue(topic, 'year', year));
    this.mapState.updateFilterValue('population', 'year', year);
  }

  get currentFilter(): Filter {
    return this.mapState.getActiveFilter();
  }

  get hasActiveTopic(): boolean {
    return this.mapState.mapState$().activeTopicKey !== null;
  }

  get yearOptions(): number[] {
    if (this.departmentSelectionMode) {
      return this.departmentYears();
    }
    return this.filterOptions.getYears(this.mapState.mapState$().activeTopicKey ?? 'population');
  }

  get activeTopicKey(): TopicKey | null {
    return this.mapState.mapState$().activeTopicKey;
  }

  get activeTopicLabel(): string {
    const topic = this.activeTopicKey;
    if (!topic) return this.transloco.translate('common.peru');
    return this.transloco.translate(getTopicLabelKey(topic));
  }

  get formattedTooltipValue(): string {
    const { value, isRate } = this.mouseHandler.tooltipContent;
    return isRate
      ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Math.round(value).toLocaleString('en-US');
  }

  get formattedNationalTooltipValue(): string {
    const { nationalValue, isRate } = this.mouseHandler.tooltipContent;
    return isRate
      ? nationalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Math.round(nationalValue).toLocaleString('en-US');
  }

  get activeMetricLabel(): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return 'Casos';
    const metric = this.mapState.getActiveFilter().metric;
    if (metric === null) return 'Casos';
    return this.transloco.translate(getOptionLabelKey('metric', metric));
  }

  get activeGenderLabel(): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return '';
    if (!topicHasFilter(topic, 'gender')) return '';
    const genderValue = this.mapState.getActiveFilter().gender ?? 'female';
    const label = this.transloco.translate(getOptionLabelKey('gender', genderValue));
    return `/ ${label}`;
  }

  get departmentSelected() : string | null {
    return this.mapState.getSelectedDepartment();
  }

  get yearSummaryDisplay(): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) {
      const year = this.mapState.getTopicFilter('population').year;
      const pop = this.dataState.getTotalPopulation(year);
      const inhabitants = this.transloco.translate('common.inhabitants');
      return pop ? `${Math.round(pop).toLocaleString('en-US')} ${inhabitants}` : '';
    }
    if (topic === 'population') return '';
    const filter = this.mapState.getTopicFilter(topic);
    const isRate = isRateMetric(filter.metric);
    const val = isRate
      ? this.dataState.getAverageForTopicFilter(topic, filter)
      : this.dataState.getTotalForTopicYearAndGender(topic, filter);
    const formatted = isRate
      ? val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Math.round(val).toLocaleString('en-US');
    if (isRate) {
      const nationalRate = this.transloco.translate('map.tooltip.nationalRate');
      return `${nationalRate}: ${formatted}`;
    }
    // Reads mid-sentence ("Perú: 248 cases"), so it uses the lowercase variant
    // rather than the standalone `cases` label used by the tooltip and filters.
    const cases = this.transloco.translate('map.tooltip.casesInline');
    return `${formatted} ${cases}`;
  }

  get departmentValue(): number | null {
    if (this.departmentSelectionMode) {
      const year = this.mapState.getActiveFilter().year;
      const department = this.mapState.getSelectedDepartment();
      if (!department) return this.dataState.getTotalPopulation(year);
      return this.dataState.getDepartmentValue(department, 'population', populationFilter(year, 'all'));
    }
    const year = this.mapState.getActiveFilter().year;
    return this.dataState.getTotalPopulation(year);
  }
}