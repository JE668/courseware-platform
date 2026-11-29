/**
 * 交互控制
 * 轨道控制、参数拖拽、标注绘制、射线拾取
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CameraState, Annotation } from '@courseware/core';

export interface InteractionConfig {
  enablePan?: boolean;
  enableZoom?: boolean;
  enableRotate?: boolean;
  minDistance?: number;
  maxDistance?: number;
  minPolarAngle?: number;
  maxPolarAngle?: number;
}

export class InteractionManager {
  private controls: OrbitControls;
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2 = new THREE.Vector2();
  private draggedObject: THREE.Object3D | null = null;
  private dragPlane: THREE.Plane = new THREE.Plane();
  private dragOffset: THREE.Vector3 = new THREE.Vector3();
  
  // 回调
  onCameraChange?: (state: CameraState) => void;
  onParameterChange?: (key: string, value: number) => void;
  onAnnotationAdd?: (annotation: Annotation) => void;
  onAnnotationRemove?: (id: string) => void;
  onObjectSelect?: (object: THREE.Object3D | null) => void;

  private boundOnPointerDown: (event: PointerEvent) => void;
  private boundOnPointerMove: (event: PointerEvent) => void;
  private boundOnPointerUp: (event: PointerEvent) => void;
  private boundOnWheel: (event: WheelEvent) => void;
  private boundOnDoubleClick: (event: MouseEvent) => void;
  private boundOnKeyDown: (event: KeyboardEvent) => void;

  constructor(
    private camera: THREE.PerspectiveCamera,
    private renderer: THREE.WebGLRenderer,
    private scene: THREE.Scene,
    config: InteractionConfig = {}
  ) {
    this.controls = new OrbitControls(camera, renderer.domElement);
    this.setupControls(config);
    this.raycaster = new THREE.Raycaster();
    
    // 绑定事件处理器以便正确移除
    this.boundOnPointerDown = this.onPointerDown.bind(this);
    this.boundOnPointerMove = this.onPointerMove.bind(this);
    this.boundOnPointerUp = this.onPointerUp.bind(this);
    this.boundOnWheel = this.onWheel.bind(this);
    this.boundOnDoubleClick = this.onDoubleClick.bind(this);
    this.boundOnKeyDown = this.onKeyDown.bind(this);
    
    this.setupEventListeners();
  }

  private setupControls(config: InteractionConfig): void {
    this.controls.enablePan = config.enablePan ?? true;
    this.controls.enableZoom = config.enableZoom ?? true;
    this.controls.enableRotate = config.enableRotate ?? true;
    this.controls.minDistance = config.minDistance ?? 1;
    this.controls.maxDistance = config.maxDistance ?? 100;
    this.controls.minPolarAngle = config.minPolarAngle ?? 0;
    this.controls.maxPolarAngle = config.maxPolarAngle ?? Math.PI;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    this.controls.addEventListener('change', () => {
      if (this.onCameraChange) {
        this.onCameraChange(this.getCameraState());
      }
    });
  }

  private setupEventListeners(): void {
    const dom = this.renderer.domElement;
    
    dom.addEventListener('pointerdown', this.boundOnPointerDown);
    dom.addEventListener('pointermove', this.boundOnPointerMove);
    dom.addEventListener('pointerup', this.boundOnPointerUp);
    dom.addEventListener('wheel', this.boundOnWheel, { passive: false });
    dom.addEventListener('dblclick', this.boundOnDoubleClick);
    
    // 键盘快捷键
    window.addEventListener('keydown', this.boundOnKeyDown);
  }

  private onPointerDown(event: PointerEvent): void {
    this.setMousePosition(event);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    if (intersects.length > 0) {
      const object = intersects[0].object;
      this.draggedObject = object;
      
      // 设置拖拽平面
      this.dragPlane.setFromNormalAndCoplanarPoint(
        this.camera.getWorldDirection(new THREE.Vector3()),
        intersects[0].point
      );
      this.dragOffset.copy(intersects[0].point).sub(object.getWorldPosition(new THREE.Vector3()));
      
      this.controls.enabled = false;
    }
  }

  private onPointerMove(event: PointerEvent): void {
    this.setMousePosition(event);
    
    if (this.draggedObject) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersectPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.dragPlane, intersectPoint)) {
        intersectPoint.sub(this.dragOffset);
        this.draggedObject.position.copy(intersectPoint);
      }
      return;
    }
    
    // 悬停高亮
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    // 重置之前的高亮
    this.scene.traverse(obj => {
      if (obj instanceof THREE.Mesh && obj.userData.hovered) {
        obj.material.emissive?.setHex(0);
        obj.userData.hovered = false;
      }
    });
    
    if (intersects.length > 0) {
      const obj = intersects[0].object;
      if (obj instanceof THREE.Mesh && !obj.userData.annotationId) {
        obj.material.emissive = obj.material.emissive || new THREE.Color();
        obj.material.emissive.setHex(0x333333);
        obj.userData.hovered = true;
      }
    }
  }

  private onPointerUp(event: PointerEvent): void {
    if (this.draggedObject) {
      this.draggedObject = null;
      this.controls.enabled = true;
    }
  }

  private onWheel(event: WheelEvent): void {
    // 防止页面滚动
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  }

  private onDoubleClick(event: MouseEvent): void {
    // dblclick 事件是 MouseEvent
    const pointerEvent = event as unknown as PointerEvent;
    this.setMousePosition(pointerEvent);
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    
    if (intersects.length > 0) {
      // 聚焦到点击对象
      const target = intersects[0].point;
      this.controls.target.lerp(target, 0.5);
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    // 快捷键：R重置相机，F聚焦选中，Delete删除标注
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    
    switch (event.key.toLowerCase()) {
      case 'r':
        this.resetCamera();
        break;
      case 'f':
        this.focusSelected();
        break;
      case 'delete':
      case 'backspace':
        this.deleteSelectedAnnotation();
        break;
    }
  }

  private setMousePosition(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  getCameraState(): CameraState {
    return {
      position: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
      target: [this.controls.target.x, this.controls.target.y, this.controls.target.z],
      zoom: this.camera.zoom,
      fov: this.camera.fov,
    };
  }

  setCameraState(state: CameraState, animate = true): void {
    const { position, target, zoom, fov } = state;
    this.camera.position.set(...position);
    this.controls.target.set(...target);
    this.camera.zoom = zoom;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
    if (!animate) this.controls.update();
  }

  resetCamera(): void {
    this.camera.position.set(0, 5, 10);
    this.controls.target.set(0, 0, 0);
    this.camera.zoom = 1;
    this.camera.fov = 60;
    this.camera.updateProjectionMatrix();
    this.controls.update();
  }

  focusSelected(): void {
    // 聚焦到选中的对象或场景中心
    const box = new THREE.Box3().setFromObject(this.scene);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      this.controls.target.lerp(center, 0.3);
    }
  }

  deleteSelectedAnnotation(): void {
    // 查找选中的标注并删除
    this.scene.traverse(obj => {
      if (obj.userData.selected && obj.userData.annotationId) {
        if (this.onAnnotationRemove) this.onAnnotationRemove(obj.userData.annotationId);
        this.scene.remove(obj);
      }
    });
  }

  // 标注模式
  private annotationMode: 'none' | 'point' | 'text' | 'arrow' = 'none';
  private annotationStyle: Annotation['style'] = { color: '#ff6b6b', size: 1, opacity: 1 };

  setAnnotationMode(mode: 'none' | 'point' | 'text' | 'arrow', style?: Partial<Annotation['style']>): void {
    this.annotationMode = mode;
    if (style) this.annotationStyle = { ...this.annotationStyle, ...style };
  }

  getAnnotationMode(): string { return this.annotationMode; }

  update(): void {
    this.controls.update();
  }

  dispose(): void {
    this.controls.dispose();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.boundOnPointerDown);
    dom.removeEventListener('pointermove', this.boundOnPointerMove);
    dom.removeEventListener('pointerup', this.boundOnPointerUp);
    dom.removeEventListener('wheel', this.boundOnWheel);
    dom.removeEventListener('dblclick', this.boundOnDoubleClick);
    window.removeEventListener('keydown', this.boundOnKeyDown);
  }
}
