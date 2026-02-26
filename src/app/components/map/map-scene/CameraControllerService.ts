import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class CameraControllerService {
  private camera!: THREE.PerspectiveCamera;
  private cameraAngle = { theta: 0, phi: Math.PI / 10 };
  private cameraDistance = 200;
  private cameraTarget = new THREE.Vector3(0, 0, 0);

  setCamera(camera: THREE.PerspectiveCamera): void {
    this.camera = camera;
  }

  updateCameraPosition(): void {
    this.camera.position.x = this.cameraTarget.x + this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.cos(this.cameraAngle.theta);
    this.camera.position.y = this.cameraTarget.y + this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.sin(this.cameraAngle.theta);
    this.camera.position.z = this.cameraTarget.z + this.cameraDistance * Math.cos(this.cameraAngle.phi);
    this.camera.lookAt(this.cameraTarget);
  }

  handleDrag(deltaX: number, deltaY: number): void {
    this.cameraAngle.theta += deltaX * 0.01;
    this.cameraAngle.phi += deltaY * 0.01;
    this.cameraAngle.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.cameraAngle.phi));
    this.updateCameraPosition();
  }

handlePan(deltaX: number, deltaY: number): void {
  const panSpeed = 0.5;

  const worldX = new THREE.Vector3(1, 0, 0);  
  const worldY = new THREE.Vector3(0, 1, 0);  


  const panOffset = new THREE.Vector3();
  panOffset.addScaledVector(worldX, -deltaX * panSpeed); 
  panOffset.addScaledVector(worldY, deltaY * panSpeed);  

  this.camera.position.add(panOffset);
  this.cameraTarget.add(panOffset);
}

  handleZoom(deltaY: number): void {
    this.cameraDistance += deltaY * 0.5;
    this.cameraDistance = Math.max(50, Math.min(1500, this.cameraDistance));
    this.updateCameraPosition();
  }

  autoRotate(): void {
    this.cameraAngle.theta += 0.003;
    this.updateCameraPosition();
  }

  setTopDownView(): void {
    this.cameraAngle.phi = 0.01;
    this.cameraAngle.theta = 0;
    this.cameraDistance = 200;
    this.cameraTarget.set(0, 0, 0);
    this.updateCameraPosition();
  }

  resetView(): void {
    this.cameraAngle.phi = Math.PI / 10;
    this.cameraAngle.theta = 0;
    this.cameraDistance = 200;
    this.cameraTarget.set(0, 0, 0);
    this.updateCameraPosition();
  }
}