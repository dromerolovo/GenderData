import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class CameraControllerService {
  private camera!: THREE.PerspectiveCamera;
  private cameraAngle = { theta: 0, phi: Math.PI / 10 };
  private cameraDistance = 200;

  setCamera(camera: THREE.PerspectiveCamera): void {
    this.camera = camera;
  }

  updateCameraPosition(): void {
    this.camera.position.x = this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.cos(this.cameraAngle.theta);
    this.camera.position.y = this.cameraDistance * Math.sin(this.cameraAngle.phi) * Math.sin(this.cameraAngle.theta);
    this.camera.position.z = this.cameraDistance * Math.cos(this.cameraAngle.phi);
    this.camera.lookAt(0, 0, 0);
  }

  handleDrag(deltaX: number, deltaY: number): void {
    this.cameraAngle.theta += deltaX * 0.01;
    this.cameraAngle.phi += deltaY * 0.01;
    this.cameraAngle.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.cameraAngle.phi));
    this.updateCameraPosition();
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
}