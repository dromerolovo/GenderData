import { Injectable } from '@angular/core';
import * as THREE from 'three';
import * as d3 from 'd3';
import type { Position } from 'geojson';
import { DepartmentFeature } from '../../../core/ssot/topics';

@Injectable()
export class GeometryBuilderService {
  
  createExtrudedRegion(
    feature: DepartmentFeature,
    color: number,
    height: number,
    incidences: number,
    mode: '2d' | '3d' = '3d',
    borderColor?: number
  ): { meshes: THREE.Mesh[], borders: THREE.Line[] } {
    const projection = d3.geoMercator()
      .center([-75, -9.5])
      .scale(400)
      .translate([0, 0]);

    const geom = feature.geometry;
    let polygons: Position[][][] = [];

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

      const geometry = mode === '2d'
        ? new THREE.ShapeGeometry(shape)
        : new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });

      const material = mode === '2d'
        ? new THREE.MeshBasicMaterial({ color })
        : new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.7, flatShading: false });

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
          borderPoints.push(new THREE.Vector3(point[0], -point[1], mode === '2d' ? 0.1 : height));
        }
      });

      const borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
      const resolvedBorderColor = borderColor ?? (mode === '3d' ? 0x8c8f8d : 0xffffff);
      const borderMaterial = new THREE.LineBasicMaterial({
        color: resolvedBorderColor,
        linewidth: mode === '3d' ? 1 : 2,
        opacity: mode === '3d' ? 0.2 : 1,
        transparent: mode === '3d' ? true : false
      });

      const borderLine = new THREE.Line(borderGeometry, borderMaterial);
      borderLine.name = 'border';
      borderLine.raycast = () => {};
      borders.push(borderLine);
    });

    return { meshes, borders };
  }
}