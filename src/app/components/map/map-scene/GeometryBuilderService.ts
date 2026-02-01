import { Injectable } from '@angular/core';
import * as THREE from 'three';
import * as d3 from 'd3';

@Injectable()
export class GeometryBuilderService {
  
  createExtrudedRegion(
    feature: any,
    color: number,
    height: number,
    incidences: number
  ): { meshes: THREE.Mesh[], borders: THREE.Line[] } {
    const projection = d3.geoMercator()
      .center([-75, -9.5])
      .scale(400)
      .translate([0, 0]);

    const geom = feature.geometry;
    let polygons: any[] = [];

    if (geom.type === 'Polygon') {
      polygons = [geom.coordinates];
    } else if (geom.type === 'MultiPolygon') {
      polygons = geom.coordinates;
    }

    const meshes: THREE.Mesh[] = [];
    const borders: THREE.Line[] = [];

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
        name: feature.properties['departmentName'],
        incidences: incidences
      };

      meshes.push(mesh);
      
      const borderPoints: THREE.Vector3[] = [];
      outerRing.forEach((coord: number[]) => {
        const point = projection(coord as [number, number]);
        if (point) {
          borderPoints.push(new THREE.Vector3(point[0], -point[1], height));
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
      borders.push(borderLine);
    });

    return { meshes, borders };
  }
}