import { signal, Component, OnInit, OnDestroy, ElementRef, ViewChild, PLATFORM_ID, inject, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import * as d3 from 'd3';
import { MapState } from '../../services/state/map-state/map-state';
import { ChoroplethClassifier } from '../../core/services/classifier/choropleth-classifier';
import { MapLegend } from "./map-legend/map-legend";
import { LegendState } from '../../services/state/leyend-state/legend-state';

import { SceneManagerService } from './map-scene/SceneManagerService';
import { CameraControllerService } from './map-scene/CameraControllerService';
import { MouseHandlerService } from './map-scene/MouseHandlerService';
import { GeometryBuilderService } from './map-scene/GeometryBuilderService';
import { TooltipConnectorService } from './map-scene/TooltipConnectorService';
import { MapFilters } from "./map-filters/map-filters";
import { MapDisplayControls } from './map-display-controls/map-display-controls';
import { MapDensityScale } from './map-density-scale/map-density-scale';
import { FormsModule } from '@angular/forms';
import { getFilterOptions, TOPICS } from '../../core/ssot/topics';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, NzIconModule, MapLegend, MapFilters, MapDisplayControls, MapDensityScale, FormsModule],
  providers: [
    SceneManagerService,
    CameraControllerService,
    MouseHandlerService,
    GeometryBuilderService,
    TooltipConnectorService
  ],
  templateUrl: './map.html',
  styleUrls: ['./map.scss']
})
export class MapComponent implements OnInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) canvasContainer!: ElementRef;

  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private mapState = inject(MapState);
  private classifier = inject(ChoroplethClassifier);
  private legendState = inject(LegendState);

  private sceneManager = inject(SceneManagerService);
  private cameraController = inject(CameraControllerService);
  private mouseHandler = inject(MouseHandlerService);
  private geometryBuilder = inject(GeometryBuilderService);
  private tooltipConnector = inject(TooltipConnectorService);

  private animationId?: number;
  private geoData: any = null;
  
  autoRotate = true;

  get tooltipVisible() { return this.mouseHandler.tooltipVisible; }
  get tooltipContent() { return this.mouseHandler.tooltipContent; }
  get tooltipPosition() { return this.mouseHandler.tooltipPosition; }
  get activeYear() { return this.mapState.getActiveFilter()['year']; }
  

  constructor() {
    effect(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const state = this.mapState.mapState$();
      const view = this.mapState.displayView$();
      this.sceneManager.deleteAllMeshes();
      this.mouseHandler.clearHoveredMesh();

      if (view === '2d') {
        this.cameraController.setTopDownView();
      } else {
        this.cameraController.resetView();
      }

      if (this.geoData) {
        const values = this.mapState.getFilteredDataSet(this.geoData.features);
        this.classifier.loadData(values, state.activeTopicKey, this.mapState.getFilter());
        this.legendState.updateLegendState(this.classifier.getIntervals(), this.classifier.getColors());
        this.processGeoData(this.geoData, view);
      }
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sceneManager.initScene(this.canvasContainer.nativeElement);
      this.cameraController.setCamera(this.sceneManager.getCamera());
      this.setupControls();
      this.loadData();
      this.animate();
    }
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.sceneManager.dispose();
  }

  private setupControls(): void {
    const canvas = this.sceneManager.getRenderer().domElement;

    canvas.addEventListener('contextmenu', (e: MouseEvent) => {
      e.preventDefault();
    });

    canvas.addEventListener('mousedown', (e: MouseEvent) => {
      this.mouseHandler.handleMouseDown(e);
    });

    canvas.addEventListener('mousemove', (e: MouseEvent) => {
      const result = this.mouseHandler.handleMouseMove(
        e,
        canvas,
        this.sceneManager.getCamera(),
        this.sceneManager.getScene(),
        this.cdr
      );

      if(result.isPanning && result.deltaX !== undefined && result.deltaY !== undefined) {
        this.cameraController.handlePan(result.deltaX, result.deltaY);
      } 

      else if (result.isDragging && this.mapState.displayView$() === '3d' && result.deltaX !== undefined && result.deltaY !== undefined) {
        this.cameraController.handleDrag(result.deltaX, result.deltaY);
      }
    });

    canvas.addEventListener('mouseup', () => {
      this.mouseHandler.handleMouseUp();
    });

    canvas.addEventListener('wheel', (e: WheelEvent) => {
      e.preventDefault();
      this.cameraController.handleZoom(e.deltaY);
    });

    window.addEventListener('resize', () => this.onWindowResize());
  }

  private loadData(): void {
    d3.json('test1.geojson').then(
      (data: any) => {
        if (data) {
          this.geoData = data;
          const state = this.mapState.mapState$();
          const values = this.mapState.getFilteredDataSet(this.geoData.features);
          this.classifier.loadData(values, state.activeTopicKey, this.mapState.getFilter());
          this.legendState.updateLegendState(this.classifier.getIntervals(), this.classifier.getColors());
          this.processGeoData(data, this.mapState.displayView$());
        } else {
          this.processGeoData(this.createSampleData());
        }
      },
      () => {
        this.processGeoData(this.createSampleData());
      }
    );
  }

  private processGeoData(data: any, mode: '2d' | '3d' = '3d'): void {
    data.features.forEach((feature: any) => {
      const incidences = this.mapState.getFilteredData(feature);
      const values = this.classifier.getValuesFromExtrusion(incidences);
      const { meshes, borders } = this.geometryBuilder.createExtrudedRegion(
        feature,
        values.colorForExtrusion,
        values.heightForExtrusion,
        incidences,
        mode
      );

      meshes.forEach(mesh => { this.sceneManager.addToScene(mesh); });
      borders.forEach(border => this.sceneManager.addToScene(border));
    });
  }

  private updateConnectorLine(): void {
    this.sceneManager.removeFromScene('connector');
    
    const hoveredMesh = this.mouseHandler.getHoveredMesh();
    if (!hoveredMesh || !this.tooltipVisible) return;
    
    const line = this.tooltipConnector.createConnectorLine(
      hoveredMesh,
      this.tooltipPosition,
      this.sceneManager.getCamera(),
      this.canvasContainer.nativeElement
    );
    
    this.sceneManager.addToScene(line);
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());

    if (this.autoRotate && this.mapState.displayView$() === '3d' && !this.mouseHandler.isDraggingNow() && !this.mouseHandler.isPanningNow()) {
      this.cameraController.autoRotate();
    }

    this.updateConnectorLine();
    
    this.sceneManager.render();
  }

  private onWindowResize(): void {
    const container = this.canvasContainer.nativeElement;
    this.sceneManager.resize(container.clientWidth, container.clientHeight);
  }

  private createSampleData(): any {
    return {
    };
  }

  toggleAutoRotate(): void {
    this.autoRotate = !this.autoRotate;
  }

  setYearFilterValue(year: number): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    this.mapState.updateFilterValue(topic, 'year', year);
  }

  get currentFilter(): Record<string, any> {
    return this.mapState.getActiveFilter();
  }

  get yearOptions() {                                                                                                                                                  
    const topic = this.mapState.mapState$().activeTopicKey;                                                                                                            
    return TOPICS[topic].filters.year.options;
  }

  get activeTopicLabel(): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    return TOPICS[topic].label;
  }

  get activeGenderLabel(): string {                                                                                                                                    
    const topic = this.mapState.mapState$().activeTopicKey;                                                                                                            
    const filter = this.mapState.getActiveFilter();        
    return getFilterOptions(topic, 'gender').find(opt => opt.value === filter['gender'])?.label ?? '';                                                                         
  }   
}