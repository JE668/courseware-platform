/**
 * 标注系统
 * 点、线、文本、箭头、圆、矩形标注的创建、编辑、序列化
 */

import * as THREE from 'three';
import type { Annotation, CameraState } from '@courseware/core';

export interface AnnotationLayer {
  id: string;
  name: string;
  visible: boolean;
  annotations: Map<string, AnnotationObject>;
}

export interface AnnotationObject extends Annotation {
  threeObject: THREE.Object3D;
  layerId: string;
}

export class AnnotationManager {
  private layers: Map<string, AnnotationLayer> = new Map();
  private defaultLayerId = 'default';
  private nextId = 1;

  constructor(private scene: THREE.Scene) {
    this.createLayer('default', '默认图层');
  }

  createLayer(id: string, name: string): AnnotationLayer {
    const layer: AnnotationLayer = {
      id,
      name,
      visible: true,
      annotations: new Map(),
    };
    this.layers.set(id, layer);
    return layer;
  }

  getLayer(id: string): AnnotationLayer | undefined {
    return this.layers.get(id);
  }

  setLayerVisible(id: string, visible: boolean): void {
    const layer = this.layers.get(id);
    if (layer) {
      layer.visible = visible;
      layer.annotations.forEach(anno => {
        anno.threeObject.visible = visible;
      });
    }
  }

  // 创建标注
  createAnnotation(
    type: Annotation['type'],
    position: [number, number, number],
    options: {
      content?: string;
      style?: Partial<Annotation['style']>;
      layerId?: string;
      metadata?: Record<string, unknown>;
    } = {}
  ): AnnotationObject {
    const id = `anno_${this.nextId++}_${Date.now()}`;
    const layerId = options.layerId || this.defaultLayerId;
    const layer = this.layers.get(layerId);
    if (!layer) throw new Error(`Layer ${layerId} not found`);

    const style: Annotation['style'] = {
      color: '#ff6b6b',
      size: 1,
      opacity: 1,
      ...options.style,
    };

    const annotation: Annotation = {
      id,
      type,
      position,
      content: options.content,
      style,
      metadata: options.metadata,
      createdBy: 'teacher',
      createdAt: Date.now(),
    };

    const threeObject = this.createThreeObject(annotation);
    threeObject.userData = { annotationId: id, layerId };

    const annoObject: AnnotationObject = {
      ...annotation,
      threeObject,
      layerId,
    };

    layer.annotations.set(id, annoObject);
    this.scene.add(threeObject);
    
    return annoObject;
  }

  private createThreeObject(annotation: Annotation): THREE.Object3D {
    const { type, position, content, style } = annotation;
    const color = new THREE.Color(style.color);
    const group = new THREE.Group();
    group.position.set(...position);

    switch (type) {
      case 'point': {
        const geo = new THREE.SphereGeometry(0.08 * style.size, 16, 16);
        const mat = new THREE.MeshBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: style.opacity,
          depthTest: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = 1000;
        group.add(mesh);
        
        // 添加脉冲动画圆环
        const ringGeo = new THREE.RingGeometry(0.08 * style.size, 0.15 * style.size, 32);
        const ringMat = new THREE.MeshBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: 0.3,
          side: THREE.DoubleSide,
          depthTest: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.renderOrder = 999;
        group.add(ring);
        group.userData.ring = ring;
        break;
      }
      
      case 'text': {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        canvas.width = 512;
        canvas.height = 128;
        ctx.font = `${28 * style.size}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = style.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(content || '', 256, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({ 
          map: texture, 
          transparent: true, 
          opacity: style.opacity,
          depthTest: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(2 * style.size, 0.5 * style.size, 1);
        sprite.renderOrder = 1000;
        group.add(sprite);
        break;
      }
      
      case 'arrow': {
        const dir = new THREE.Vector3(0, -1, 0);
        const origin = new THREE.Vector3(0, 0.3 * style.size, 0);
        const length = 0.5 * style.size;
        const arrow = new THREE.ArrowHelper(dir, origin, length, style.color, 0.15 * style.size, 0.1 * style.size);
        group.add(arrow);
        break;
      }
      
      case 'circle': {
        const geo = new THREE.RingGeometry(0.15 * style.size, 0.2 * style.size, 64);
        const mat = new THREE.MeshBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: style.opacity,
          side: THREE.DoubleSide,
          depthTest: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.renderOrder = 1000;
        group.add(mesh);
        break;
      }
      
      case 'rectangle': {
        const geo = new THREE.PlaneGeometry(0.5 * style.size, 0.3 * style.size);
        const mat = new THREE.MeshBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: style.opacity,
          side: THREE.DoubleSide,
          depthTest: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.renderOrder = 1000;
        group.add(mesh);
        break;
      }
      
      case 'line': {
        // 线段需要两个点，这里简化为从原点指向position的线
        const points = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(...position),
        ];
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({ 
          color, 
          transparent: true, 
          opacity: style.opacity,
          linewidth: 2 * style.size,
        });
        const line = new THREE.Line(geo, mat);
        group.add(line);
        break;
      }
    }

    // 始终面向相机（Billboard效果）
    if (type !== 'line') {
      group.userData.billboard = true;
    }

    return group;
  }

  // 更新标注
  updateAnnotation(id: string, updates: Partial<Annotation>): boolean {
    for (const layer of this.layers.values()) {
      const anno = layer.annotations.get(id);
      if (anno) {
        Object.assign(anno, updates);
        // 重建Three.js对象
        this.scene.remove(anno.threeObject);
        anno.threeObject = this.createThreeObject(anno);
        anno.threeObject.userData = { annotationId: id, layerId: anno.layerId };
        this.scene.add(anno.threeObject);
        return true;
      }
    }
    return false;
  }

  // 移动标注
  moveAnnotation(id: string, position: [number, number, number]): boolean {
    return this.updateAnnotation(id, { position });
  }

  // 删除标注
  removeAnnotation(id: string): boolean {
    for (const layer of this.layers.values()) {
      const anno = layer.annotations.get(id);
      if (anno) {
        this.scene.remove(anno.threeObject);
        layer.annotations.delete(id);
        return true;
      }
    }
    return false;
  }

  // 清空图层
  clearLayer(layerId: string): void {
    const layer = this.layers.get(layerId);
    if (layer) {
      layer.annotations.forEach(anno => {
        this.scene.remove(anno.threeObject);
      });
      layer.annotations.clear();
    }
  }

  // 获取所有标注（用于同步/回放）
  getAllAnnotations(): Annotation[] {
    const result: Annotation[] = [];
    for (const layer of this.layers.values()) {
      layer.annotations.forEach(anno => {
        const { threeObject, layerId, ...annotation } = anno;
        result.push(annotation);
      });
    }
    return result;
  }

  // 从数据恢复标注
  restoreAnnotations(annotations: Annotation[], layerId = 'default'): void {
    const layer = this.layers.get(layerId) || this.createLayer(layerId, layerId);
    for (const anno of annotations) {
      const threeObject = this.createThreeObject(anno);
      threeObject.userData = { annotationId: anno.id, layerId };
      const annoObject: AnnotationObject = { ...anno, threeObject, layerId };
      layer.annotations.set(anno.id, annoObject);
      this.scene.add(threeObject);
    }
  }

  // 序列化导出
  serialize(): string {
    const data = {
      layers: {} as Record<string, Annotation[]>,
    };
    for (const [layerId, layer] of this.layers) {
      data.layers[layerId] = [];
      layer.annotations.forEach(anno => {
        const { threeObject, layerId: _, ...annotation } = anno;
        data.layers[layerId].push(annotation);
      });
    }
    return JSON.stringify(data);
  }

  // 反序列化导入
  deserialize(json: string): void {
    const data = JSON.parse(json);
    for (const [layerId, annotations] of Object.entries(data.layers)) {
      this.restoreAnnotations(annotations as Annotation[], layerId);
    }
  }

  // 帧更新（用于动画效果）
  update(camera: THREE.Camera): void {
    for (const layer of this.layers.values()) {
      if (!layer.visible) continue;
      layer.annotations.forEach(anno => {
        if (anno.threeObject.userData.billboard) {
          anno.threeObject.quaternion.copy(camera.quaternion);
        }
        // 脉冲动画
        if (anno.threeObject.userData.ring) {
          const ring = anno.threeObject.userData.ring;
          const time = Date.now() * 0.003;
          const scale = 1 + Math.sin(time) * 0.3;
          ring.scale.setScalar(scale);
          ring.material.opacity = 0.3 * (1 - Math.sin(time) * 0.5);
        }
      });
    }
  }
}
