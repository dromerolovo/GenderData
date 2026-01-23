import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class TooltipConnectorService {

  createConnectorLine(
    hoveredMesh: THREE.Mesh,
    tooltipPosition: { x: number; y: number },
    camera: THREE.Camera,
    container: HTMLElement
  ): THREE.Line {
    const meshBox = new THREE.Box3().setFromObject(hoveredMesh);
    const meshCenter = new THREE.Vector3();
    meshBox.getCenter(meshCenter);
    
    const startPoint = meshCenter.clone();
    startPoint.z += 5;
    
    const rect = container.getBoundingClientRect();
    
    const tooltipNDC = new THREE.Vector3(
      ((tooltipPosition.x - rect.left) / rect.width) * 2 - 1,
      -((tooltipPosition.y - rect.top) / rect.height) * 2 + 1,
      0.5
    );
    
    const endPoint = tooltipNDC.unproject(camera);
    
    const direction = endPoint.clone().sub(camera.position).normalize();
    const distance = startPoint.distanceTo(camera.position) * 0.3;
    const tooltipWorldPos = camera.position.clone().add(direction.multiplyScalar(distance));
    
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
    
    return line;
  }
}