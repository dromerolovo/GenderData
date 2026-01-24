import { Injectable, ChangeDetectorRef } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class MouseHandlerService {
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private hoveredMesh: THREE.Mesh | null = null;
  
  private isDragging = false;
  private previousMousePosition = { x: 0, y: 0 };

  tooltipVisible = false;
  tooltipContent = { name: '', incidences: 0 };
  tooltipPosition = { x: 0, y: 0 };

  handleMouseDown(event: MouseEvent): void {
    this.isDragging = true;
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  handleMouseMove(
    event: MouseEvent,
    canvas: HTMLCanvasElement,
    camera: THREE.Camera,
    scene: THREE.Scene,
    cdr: ChangeDetectorRef
  ): { isDragging: boolean; deltaX?: number; deltaY?: number } {
    if (this.isDragging) {
      const deltaX = event.clientX - this.previousMousePosition.x;
      const deltaY = event.clientY - this.previousMousePosition.y;
      this.previousMousePosition = { x: event.clientX, y: event.clientY };
      return { isDragging: true, deltaX, deltaY };
    }

    const rect = canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, camera);
    const intersects = this.raycaster.intersectObjects(scene.children);

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      if (mesh.name === 'connector') return { isDragging: false };
      
      this.hoveredMesh = mesh;
      this.tooltipVisible = true;
      cdr.detectChanges();
      
      this.tooltipContent = {
        name: mesh.userData['name'] || 'Unknown',
        incidences: Math.round(mesh.userData['incidences'] * 10000) / 10000 || 0
      };
      this.tooltipPosition = { x: event.clientX + 15, y: event.clientY + 15 };

      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.emissive = new THREE.Color(0x333333);
      }
    } else {
      if (this.hoveredMesh && this.hoveredMesh.material instanceof THREE.MeshStandardMaterial) {
        this.hoveredMesh.material.emissive.setHex(0x000000);
      }
      this.hoveredMesh = null;
      this.tooltipVisible = false;
    }

    return { isDragging: false };
  }

  handleMouseUp(): void {
    this.isDragging = false;
  }

  getHoveredMesh(): THREE.Mesh | null {
    return this.hoveredMesh;
  }

  clearHoveredMesh(): void {
    this.hoveredMesh = null;
    this.tooltipVisible = false;
  }

  isDraggingNow(): boolean {
    return this.isDragging;
  }
}