import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class CameraControllerService {
  private camera!: THREE.PerspectiveCamera;
  private cameraAngle = { theta: 0, phi: Math.PI / 10 };
  private cameraDistance = 200;
  private cameraTarget = new THREE.Vector3(0, 0, 0);

  private isTransitionActive = false;
  private transitionT = 0;
  private transitionSpeed = 0.08;
  private transitionFromTarget = new THREE.Vector3();
  private transitionToTarget = new THREE.Vector3();
  private transitionFromDistance = 200;
  private transitionToDistance = 200;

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
    this.stopTransition();
    this.cameraAngle.theta += deltaX * 0.01;
    this.cameraAngle.phi += deltaY * 0.01;
    this.cameraAngle.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.cameraAngle.phi));
    this.updateCameraPosition();
  }

handlePan(deltaX: number, deltaY: number): void {
  this.stopTransition();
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
    this.stopTransition();
    this.cameraDistance += deltaY * 0.5;
    this.cameraDistance = Math.max(50, Math.min(1500, this.cameraDistance));
    this.updateCameraPosition();
  }

  autoRotate(): void {
    this.cameraAngle.theta += 0.003;
    this.updateCameraPosition();
  }

  setTopDownView(): void {
    this.stopTransition();
    this.cameraAngle.phi = 0.01;
    this.cameraAngle.theta = 0;
    this.cameraDistance = 200;
    this.cameraTarget.set(0, 0, 0);
    this.updateCameraPosition();
  }

  resetView(): void {
    this.stopTransition();
    this.cameraAngle.phi = Math.PI / 10;
    this.cameraAngle.theta = 0;
    this.cameraDistance = 200;
    this.cameraTarget.set(0, 0, 0);
    this.updateCameraPosition();
  }

  focusOnBounds(bounds: THREE.Box3, view: '2d' | '3d', padding = 1.5): void {
    if (!this.camera || bounds.isEmpty()) return;

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);

    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);

    const fitHeightDistance = size.y / (2 * Math.tan(vFov / 2));
    const fitWidthDistance = size.x / (2 * Math.tan(hFov / 2));
    const fitDepthDistance = size.z * 1.5;

    const nextDistance = Math.max(
      40,
      Math.min(1500, Math.max(fitHeightDistance, fitWidthDistance, fitDepthDistance) * padding)
    );

    this.startTransition(center, nextDistance);

    if (view === '2d') {
      this.cameraAngle.phi = 0.01;
    }

    this.updateTransition();
  }

  updateTransition(): void {
    if (!this.isTransitionActive) return;

    this.transitionT = Math.min(1, this.transitionT + this.transitionSpeed);
    const easedT = 1 - Math.pow(1 - this.transitionT, 3);

    this.cameraTarget.lerpVectors(this.transitionFromTarget, this.transitionToTarget, easedT);
    this.cameraDistance = THREE.MathUtils.lerp(this.transitionFromDistance, this.transitionToDistance, easedT);
    this.updateCameraPosition();

    if (this.transitionT >= 1) {
      this.isTransitionActive = false;
    }
  }

  isTransitioning(): boolean {
    return this.isTransitionActive;
  }

  private startTransition(target: THREE.Vector3, distance: number): void {
    this.transitionFromTarget.copy(this.cameraTarget);
    this.transitionToTarget.copy(target);
    this.transitionFromDistance = this.cameraDistance;
    this.transitionToDistance = distance;
    this.transitionT = 0;
    this.isTransitionActive = true;
  }

  private stopTransition(): void {
    this.isTransitionActive = false;
  }
}