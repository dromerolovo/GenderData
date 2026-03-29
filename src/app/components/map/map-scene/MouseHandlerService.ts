import { Injectable, ChangeDetectorRef } from '@angular/core';
import * as THREE from 'three';

@Injectable()
export class MouseHandlerService {
  private static readonly TOOLTIP_WIDTH = 240;
  private static readonly TOOLTIP_HEIGHT = 110;
  private static readonly TOOLTIP_OFFSET = 15;
  private static readonly TOOLTIP_MARGIN = 12;

  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private hoveredMesh: THREE.Mesh | null = null;
  
  private isDragging = false;
  private isPanning = false;
  private previousMousePosition = { x: 0, y: 0 };

  tooltipVisible = false;
  tooltipContent = { name: '', value: 0, nationalValue: 0, isRate: false };
  tooltipPosition = { x: 0, y: 0 };

  private _nationalValue = 0;
  private _isRate = false;

  setContext(nationalValue: number, isRate: boolean): void {
    this._nationalValue = nationalValue;
    this._isRate = isRate;
  }

  handleMouseDown(event: MouseEvent): void {
    if(event.button === 0) {
      console.log("Panning mode");
      this.isPanning = true;
    } else {
      this.isDragging = true;
    }
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }

  handleMouseMove(
    event: MouseEvent,
    canvas: HTMLCanvasElement,
    camera: THREE.Camera,
    scene: THREE.Scene,
    cdr: ChangeDetectorRef
  ): { isDragging: boolean; isPanning: boolean; deltaX?: number; deltaY?: number } {
    if (this.isDragging || this.isPanning) {
      const deltaX = event.clientX - this.previousMousePosition.x;
      const deltaY = event.clientY - this.previousMousePosition.y;
      this.previousMousePosition = { x: event.clientX, y: event.clientY };
      this.tooltipVisible = false;
      cdr.detectChanges();
      return { isDragging: this.isDragging, isPanning: this.isPanning, deltaX, deltaY };
    }

    const rect = canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, camera);
    const intersects = this.raycaster.intersectObjects(scene.children);

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;

      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.opacity = 1.0;
        mesh.material.emissive = new THREE.Color(0x444444);
      }

      if (mesh.name === 'connector') return { isDragging: false, isPanning: false };
      
      this.hoveredMesh = mesh;
      this.tooltipVisible = true;
      cdr.detectChanges();
      
      this.tooltipContent = {
        name: mesh.userData['name'] || 'Unknown',
        value: Math.round(mesh.userData['incidences'] * 10000) / 10000 || 0,
        nationalValue: this._nationalValue,
        isRate: this._isRate
      };
      this.tooltipPosition = this.computeTooltipPosition(event.clientX, event.clientY);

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

    return { isDragging: false, isPanning: false };
  }

  handleMouseUp(): void {
    this.isDragging = false;
    this.isPanning = false;
    console.log("set up panning to false")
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

  isPanningNow(): boolean {
    return this.isPanning;
  }

  private computeTooltipPosition(cursorX: number, cursorY: number): { x: number; y: number } {
    if (typeof window === 'undefined') {
      return {
        x: cursorX + MouseHandlerService.TOOLTIP_OFFSET,
        y: cursorY + MouseHandlerService.TOOLTIP_OFFSET,
      };
    }

    const offset = MouseHandlerService.TOOLTIP_OFFSET;
    const margin = MouseHandlerService.TOOLTIP_MARGIN;
    const tooltipWidth = MouseHandlerService.TOOLTIP_WIDTH;
    const tooltipHeight = MouseHandlerService.TOOLTIP_HEIGHT;

    // Keep tooltip near the pointer and only clamp when approaching viewport bounds.
    let x = cursorX + offset;
    let y = cursorY + offset;

    const maxX = Math.max(margin, window.innerWidth - tooltipWidth - margin);
    const maxY = Math.max(margin, window.innerHeight - tooltipHeight - margin);

    return {
      x: Math.min(Math.max(x, margin), maxX),
      y: Math.min(Math.max(y, margin), maxY),
    };
  }
}