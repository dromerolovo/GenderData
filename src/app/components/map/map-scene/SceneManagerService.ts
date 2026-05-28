import { inject, Injectable } from '@angular/core';
import * as THREE from 'three';
import { MapState } from '../../../services/state/map-state/map-state';

@Injectable()
export class SceneManagerService {

  mapState = inject(MapState);

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;

  initScene(container: HTMLElement): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xffffff);

    this.camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.2,
      2000
    );
    this.camera.position.set(0, -400, 300);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.setupLighting();
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(100, -100, 200);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight2.position.set(-100, 100, 100);
    this.scene.add(directionalLight2);
  }

  deleteAllMeshes(): void {
    if (!this.scene) return;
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
  }

  addToScene(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  removeFromScene(name: string): void {
    const object = this.scene.getObjectByName(name);
    if (object) {
      this.scene.remove(object);
      if (object instanceof THREE.Line) {
        object.geometry.dispose();
        if (object.material instanceof THREE.Material) {
          object.material.dispose();
        }
      }
    }
  }

  getSceneObject(name: string): THREE.Object3D | undefined {
    return this.scene.getObjectByName(name);
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  dispose(): void {
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  getScene(): THREE.Scene { return this.scene; }
  getCamera(): THREE.PerspectiveCamera { return this.camera; }
  getRenderer(): THREE.WebGLRenderer { return this.renderer; }
}