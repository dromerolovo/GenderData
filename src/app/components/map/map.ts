import { Component, OnInit, OnDestroy, ElementRef, ViewChild, PLATFORM_ID, inject, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import * as d3 from 'd3';
import { MapState } from '../../services/state/map-state/map-state';
import { DataMapper, dataTopicMapping } from '../../utils/DataMapper';
import { ChoroplethClassifier } from '../../core/services/classifier/choropleth-classifier';
import { MapLegend } from "./map-legend/map-legend";
import { LegendState } from '../../services/state/leyend-state/legend-state';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, MapLegend],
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

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId?: number;
  
  private isDragging = false;
  private previousMousePosition = { x: 0, y: 0 };
  private cameraAngle = { theta: 0, phi: Math.PI / 10 };
  private cameraDistance = 200;

  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private hoveredMesh: THREE.Mesh | null = null;
  tooltipVisible = false;
  tooltipContent = { name: '', incidences: 0 };
  tooltipPosition = { x: 0, y: 0 };

  private geoData: any = null;
  
  autoRotate = true;

  constructor() {
    effect(() => {
       const state = this.mapState.mapState$();
       this.deleteAllMeshes();
        if (this.geoData) {
          const values = this.mapState.getFilteredDataSet(this.geoData.features);
          this.classifier.loadData(values, state.activeDataTopic, this.mapState.getFilter());
          this.legendState.updateLegendState(this.classifier.getIntervals(), this.classifier.getColors());
          this.processGeoData(this.geoData);
        }
    })
  }


  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initThreeJS();
      this.setupLighting();
      this.setupControls();
      this.loadData();
      this.animate();
    }
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  private initThreeJS(): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x141414);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, -400, 300);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    const container = this.canvasContainer.nativeElement;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.canvasContainer.nativeElement.appendChild(this.renderer.domElement);
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
    directionalLight.position.set(100, -100, 200);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.7);
    directionalLight2.position.set(-100, 100, 100);
    this.scene.add(directionalLight2);
  }

  private setupControls(): void {
    const canvas = this.renderer.domElement;

    //@TODO: pad the camera with right drag behavior
    canvas.addEventListener('mousedown', (e: MouseEvent) => {
      this.isDragging = true;
      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener('mousemove', (e: MouseEvent) => {
      if (this.isDragging) {
        const deltaX = e.clientX - this.previousMousePosition.x;
        const deltaY = e.clientY - this.previousMousePosition.y;

        this.cameraAngle.theta += deltaX * 0.01;
        this.cameraAngle.phi += deltaY * 0.01;

        this.cameraAngle.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.cameraAngle.phi));

        this.previousMousePosition = { x: e.clientX, y: e.clientY };
        this.updateCamera();
        return;
      }

      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.scene.children);

      if (intersects.length > 0) {
        const mesh = intersects[0].object as THREE.Mesh;
        if (mesh.name === 'connector') return;
        this.hoveredMesh = mesh;

        this.tooltipVisible = true;
        this.cdr.detectChanges();
        this.tooltipContent = {
          name: mesh.userData['name'] || 'Unknown',
          incidences: mesh.userData['incidences'] || 0
        }

        this.tooltipPosition = { x: e.clientX + 15, y: e.clientY + 15 };

        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          mesh.material.emissive = new THREE.Color(0x333333);
        }
        
      } else {
        if(this.hoveredMesh && this.hoveredMesh.material instanceof THREE.MeshStandardMaterial) {
          this.hoveredMesh.material.emissive.setHex(0x000000);
        }
        this.hoveredMesh = null;
        this.tooltipVisible = false;
      }
    });



    canvas.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    canvas.addEventListener('wheel', (e: WheelEvent) => {
      e.preventDefault();
      this.cameraDistance += e.deltaY * 0.5;
      this.cameraDistance = Math.max(50, Math.min(1500, this.cameraDistance));
      this.updateCamera();
    });

    window.addEventListener('resize', () => this.onWindowResize());
  }

  private updateCamera(): void {
    this.camera.position.x = this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.cos(this.cameraAngle.theta);
    this.camera.position.y = this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.sin(this.cameraAngle.theta);
    this.camera.position.z = this.cameraDistance * Math.cos(this.cameraAngle.phi);
    this.camera.lookAt(0, 0, 0);
  }

  private updateConnectorLine(): void {
    const oldLine = this.scene.getObjectByName('connector');
    if (oldLine) {
      this.scene.remove(oldLine);
      if (oldLine instanceof THREE.Line) {
        oldLine.geometry.dispose();
        if (oldLine.material instanceof THREE.Material) {
          oldLine.material.dispose();
        }
      }
    }
    
    if (!this.hoveredMesh || !this.tooltipVisible) return;
    
    const meshBox = new THREE.Box3().setFromObject(this.hoveredMesh);
    const meshCenter = new THREE.Vector3();
    meshBox.getCenter(meshCenter);
    
    const startPoint = meshCenter.clone();
    startPoint.z += 5;
    
    const container = this.canvasContainer.nativeElement;
    const rect = container.getBoundingClientRect();
    
    const tooltipNDC = new THREE.Vector3(
      ((this.tooltipPosition.x - rect.left) / rect.width) * 2 - 1,
      -((this.tooltipPosition.y - rect.top) / rect.height) * 2 + 1,
      0.5
    );
    
    const endPoint = tooltipNDC.unproject(this.camera);
    
    const direction = endPoint.clone().sub(this.camera.position).normalize();
    const distance = startPoint.distanceTo(this.camera.position) * 0.3;
    const tooltipWorldPos = this.camera.position.clone().add(direction.multiplyScalar(distance));
    
    const points = [startPoint, tooltipWorldPos];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    
    const material = new THREE.LineBasicMaterial({ 
      color: 0x000000, 
      opacity: 0.6, 
      transparent: true,
      linewidth: 2
    });
    
    const line = new THREE.Line(geometry, material);
    line.name = 'connector';
    line.renderOrder = 999;
    
    this.scene.add(line);
  }

  private loadData(): void {
    d3.json('test1.geojson').then(
      (data: any) => {
        if (data) {
          this.geoData = data;
          this.processGeoData(data);
        } else {
          this.processGeoData(this.createSampleData());
        }
      },
      () => {
        this.processGeoData(this.createSampleData());
      }
    );
  }

  private processGeoData(data: any): void {
    data.features.forEach((feature: any) => {
      this.createExtrudedRegion(feature);
    });
  }

  private deleteAllMeshes(): void {
    const objectsToRemove: THREE.Object3D[] = [];
    
    this.scene.children.forEach((object) => {
      if (object instanceof THREE.Mesh && object.name !== 'connector') {
        objectsToRemove.push(object);
      }

      if(object instanceof THREE.Line && object.name === 'border') {
        objectsToRemove.push(object);
      }
    });

    objectsToRemove.forEach((mesh) => {
      this.scene.remove(mesh);
      
      if (mesh instanceof THREE.Mesh) {
        mesh.geometry.dispose();
        
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(mat => mat.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });

    this.hoveredMesh = null;
    this.tooltipVisible = false;
  }

  private createExtrudedRegion(feature: any): void {
    const projection = d3.geoMercator()
      .center([-75, -9.5])
      .scale(400)
      .translate([0, 0]);

    const incidences = this.mapState.getFilteredData(feature);
    const values = this.classifier.getValuesFromExtrusion(incidences);

    const color = values.colorForExtrusion;
    const height = values.heightForExtrusion;

    const geom = feature.geometry;
    let polygons: any[] = [];

    if (geom.type === 'Polygon') {
      polygons = [geom.coordinates];
    } else if (geom.type === 'MultiPolygon') {
      polygons = geom.coordinates;
    }

    polygons.forEach(polygon => {
      const outerRing = polygon[0];
      const shape = new THREE.Shape();

      outerRing.forEach((coord: number[], i: number) => {
        const point = projection(coord as [number, number]);
        if (point) {
          if (i === 0) {
            shape.moveTo(point[0], -point[1]);
          } else {
            shape.lineTo(point[0], -point[1]);
          }
        }
      });

      const extrudeSettings = {
        depth: height,
        bevelEnabled: false
      };

      const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      const material = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.1,
        roughness: 0.7,
        flatShading: false
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      mesh.userData = {
        name: feature.properties['NOMBDEP'],
        incidences: incidences
      };

      this.scene.add(mesh);

      const borderPoints: THREE.Vector3[] = [];
      outerRing.forEach((coord: number[]) => {
        const point = projection(coord as [number, number]);
        if (point) {
          borderPoints.push(new THREE.Vector3(point[0], -point[1], height)); // z = height for top border
        }
      });

      const borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
      const borderMaterial = new THREE.LineBasicMaterial({ 
        color: 0x8c8f8d,
        linewidth: 1,
        opacity: 0.2,
        transparent: true
      });

      const borderLine = new THREE.Line(borderGeometry, borderMaterial);
      borderLine.name = 'border';
      borderLine.raycast = () => {};
      this.scene.add(borderLine);
    });
  }

  

  private createSampleData(): any {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'Region A', incidences: 150 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-77.5, -12.5], [-76.5, -12.5], [-76.5, -11.5],
              [-77.5, -11.5], [-77.5, -12.5]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Region B', incidences: 450 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-76.5, -12.5], [-75.5, -12.5], [-75.5, -11.5],
              [-76.5, -11.5], [-76.5, -12.5]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Region C', incidences: 850 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-75.5, -12.5], [-74.5, -12.5], [-74.5, -11.5],
              [-75.5, -11.5], [-75.5, -12.5]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Region D', incidences: 25 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-77.5, -11.5], [-76.5, -11.5], [-76.5, -10.5],
              [-77.5, -10.5], [-77.5, -11.5]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Region E', incidences: 320 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-76.5, -11.5], [-75.5, -11.5], [-75.5, -10.5],
              [-76.5, -10.5], [-76.5, -11.5]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Region F', incidences: 600 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-75.5, -11.5], [-74.5, -11.5], [-74.5, -10.5],
              [-75.5, -10.5], [-75.5, -11.5]
            ]]
          }
        }
      ]
    };
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());

    if (this.autoRotate && !this.isDragging) {
      this.cameraAngle.theta += 0.003;
      this.updateCamera();
    }

    this.updateConnectorLine();

    this.renderer.render(this.scene, this.camera);
  }

  private onWindowResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  toggleAutoRotate(): void {
    this.autoRotate = !this.autoRotate;
  }
}