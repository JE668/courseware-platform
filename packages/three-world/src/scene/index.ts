/**
 * Three.js 场景管理
 * 来源：铜匠实验室 world/scene
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CameraState, SimUnit, Annotation } from '@courseware/core';

export interface SceneConfig {
  antialias?: boolean;
  alpha?: boolean;
  preserveDrawingBuffer?: boolean;
  logarithmicDepthBuffer?: boolean;
}

export class SceneManager {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls | null = null;
  private animationId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private container: HTMLElement;

  constructor(container: HTMLElement, config: SceneConfig = {}) {
    this.container = container;
    
    this.renderer = new THREE.WebGLRenderer({
      antialias: config.antialias ?? true,
      alpha: config.alpha ?? true,
      preserveDrawingBuffer: config.preserveDrawingBuffer ?? false,
      logarithmicDepthBuffer: config.logarithmicDepthBuffer ?? true,
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 5, 10);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 1;
    this.controls.maxDistance = 100;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;

    this.setupLighting();
    this.setupResizeHandler();
  }

  private setupLighting(): void {
    // 环境光
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);

    // 主方向光
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    this.scene.add(dirLight);

    // 补光
    const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
    fillLight.position.set(-10, 10, -10);
    this.scene.add(fillLight);
  }

  private setupResizeHandler(): void {
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.container);
    
    window.addEventListener('resize', () => this.onResize());
  }

  private onResize(): void {
    const { clientWidth, clientHeight } = this.container;
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(clientWidth, clientHeight);
  }

  // 相机状态同步
  getCameraState(): CameraState {
    return {
      position: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
      target: this.controls ? [this.controls.target.x, this.controls.target.y, this.controls.target.z] : [0, 0, 0],
      zoom: this.camera.zoom,
      fov: this.camera.fov,
    };
  }

  setCameraState(state: CameraState, animate = true): void {
    const { position, target, zoom, fov } = state;
    if (animate) {
      // 使用GSAP动画过渡
      // 这里简化直接设置
    }
    this.camera.position.set(...position);
    if (this.controls) {
      this.controls.target.set(...target);
    }
    this.camera.zoom = zoom;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  // 场景加载
  async loadSimUnit(simUnit: SimUnit): Promise<THREE.Group> {
    const group = new THREE.Group();
    group.name = simUnit.id;
    
    // 这里应该根据simUnit.threeSceneId加载对应的GLTF/程序化模型
    // 暂时创建占位几何体
    const placeholder = this.createPlaceholder(simUnit);
    group.add(placeholder);
    
    this.scene.add(group);
    return group;
  }

  private createPlaceholder(simUnit: SimUnit): THREE.Mesh {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshStandardMaterial({
      color: 0x4a90d9,
      roughness: 0.5,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = { simUnitId: simUnit.id };
    return mesh;
  }

  // 标注渲染
  addAnnotation(annotation: Annotation): THREE.Object3D {
    const obj = this.createAnnotationObject(annotation);
    this.scene.add(obj);
    return obj;
  }

  private createAnnotationObject(annotation: Annotation): THREE.Object3D {
    const { type, position, content, style } = annotation;
    const color = new THREE.Color(style.color);
    
    let obj: THREE.Object3D;
    switch (type) {
      case 'point': {
        const geo = new THREE.SphereGeometry(0.05 * style.size, 16, 16);
        const mat = new THREE.MeshBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: style.opacity 
        });
        obj = new THREE.Mesh(geo, mat);
        break;
      }
      case 'text': {
        // 使用Sprite或TextGeometry
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({ 
            map: this.createTextTexture(content || '', style),
            transparent: true,
            opacity: style.opacity,
          })
        );
        sprite.scale.set(1 * style.size, 0.5 * style.size, 1);
        obj = sprite;
        break;
      }
      default: {
        const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        const mat = new THREE.MeshBasicMaterial({ color, opacity: style.opacity, transparent: true });
        obj = new THREE.Mesh(geo, mat);
      }
    }
    obj.position.set(...position);
    obj.userData = { annotationId: annotation.id };
    return obj;
  }

  private createTextTexture(text: string, style: Annotation['style']): THREE.Texture {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 256;
    ctx.font = `${24 * style.size}px sans-serif`;
    ctx.fillStyle = style.color;
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 128);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  removeAnnotation(annotationId: string): void {
    const obj = this.scene.getObjectByProperty('userData.annotationId', annotationId);
    if (obj) this.scene.remove(obj);
  }

  clearAnnotations(): void {
    const toRemove: THREE.Object3D[] = [];
    this.scene.traverse(obj => {
      if (obj.userData.annotationId) toRemove.push(obj);
    });
    toRemove.forEach(obj => this.scene.remove(obj));
  }

  // 动画循环
  startRenderLoop(callback?: (delta: number) => void): void {
    const animate = (time: number) => {
      this.animationId = requestAnimationFrame(animate);
      const delta = this.clock.getDelta();
      if (callback) callback(delta);
      if (this.controls) this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    this.clock = new THREE.Clock();
    animate(0);
  }

  stopRenderLoop(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private clock = new THREE.Clock();

  // 获取器
  getRenderer(): THREE.WebGLRenderer { return this.renderer; }
  getScene(): THREE.Scene { return this.scene; }
  getCamera(): THREE.PerspectiveCamera { return this.camera; }
  getControls(): OrbitControls | null { return this.controls; }

  // 清理
  dispose(): void {
    this.stopRenderLoop();
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', () => this.onResize());
    this.renderer.dispose();
    this.scene.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.container.removeChild(this.renderer.domElement);
  }
}
