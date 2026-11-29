/**
 * 场景加载器
 * 支持GLTF、程序化生成、铜匠模型迁移
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { SimUnit } from '@courseware/core';

export interface LoadOptions {
  dracoPath?: string;
  onProgress?: (progress: number) => void;
}

export class SceneLoader {
  private gltfLoader: GLTFLoader;
  private cache: Map<string, THREE.Group> = new Map();
  private loadingPromises: Map<string, Promise<THREE.Group>> = new Map();

  constructor(options: LoadOptions = {}) {
    this.gltfLoader = new GLTFLoader();
    
    if (options.dracoPath) {
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(options.dracoPath);
      this.gltfLoader.setDRACOLoader(dracoLoader);
    }
  }

  // 加载GLTF模型
  async loadGLTF(url: string, options: LoadOptions = {}): Promise<THREE.Group> {
    // 检查缓存
    if (this.cache.has(url)) {
      return this.cache.get(url)!.clone(true);
    }

    // 检查是否正在加载
    if (this.loadingPromises.has(url)) {
      const group = await this.loadingPromises.get(url)!;
      return group.clone(true);
    }

    const promise = this.loadGLTFInternal(url, options);
    this.loadingPromises.set(url, promise);

    try {
      const group = await promise;
      this.cache.set(url, group);
      this.loadingPromises.delete(url);
      return group.clone(true);
    } catch (error) {
      this.loadingPromises.delete(url);
      throw error;
    }
  }

  private async loadGLTFInternal(url: string, options: LoadOptions): Promise<THREE.Group> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          const group = gltf.scene;
          group.name = url.split('/').pop()?.replace('.gltf', '').replace('.glb', '') || 'model';
          
          // 标准化材质
          this.standardizeMaterials(group);
          
          // 计算包围盒
          const box = new THREE.Box3().setFromObject(group);
          const center = box.getCenter(new THREE.Vector3());
          group.position.sub(center); // 居中
          
          resolve(group);
        },
        (xhr) => {
          if (xhr.lengthComputable && options.onProgress) {
            options.onProgress(xhr.loaded / xhr.total);
          }
        },
        (error) => reject(error)
      );
    });
  }

  private standardizeMaterials(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(mat => {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.side = THREE.DoubleSide;
            }
          });
        }
      }
    });
  }

  // 程序化生成几何体
  createProceduralGeometry(type: 'convex-lens' | 'circuit' | 'molecule' | 'dna' | 'terrain', params: Record<string, number>): THREE.Group {
    const group = new THREE.Group();
    group.name = type;

    switch (type) {
      case 'convex-lens':
        this.createConvexLens(group, params);
        break;
      case 'circuit':
        this.createCircuit(group, params);
        break;
      case 'molecule':
        this.createMolecule(group, params);
        break;
      case 'dna':
        this.createDNA(group, params);
        break;
      case 'terrain':
        this.createTerrain(group, params);
        break;
    }

    return group;
  }

  private createConvexLens(group: THREE.Group, params: Record<string, number>): void {
    const { focalLength = 15, objectDistance = 30, objectHeight = 5 } = params;
    // 透镜几何体
    const lensGeo = new THREE.CylinderGeometry(2, 2, 0.5, 32, 1, true);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x88ccff,
      transmission: 0.95,
      thickness: 0.5,
      roughness: 0,
      metalness: 0,
      ior: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0,
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    group.add(lens);

    // 物体箭头
    const objGeo = new THREE.ConeGeometry(0.3, objectHeight * 0.1, 8);
    const objMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b });
    const obj = new THREE.Mesh(objGeo, objMat);
    obj.position.set(0, objectHeight * 0.05, -objectDistance / 10);
    obj.rotation.x = -Math.PI / 2;
    group.add(obj);

    // 主光线
    this.addRay(group, new THREE.Vector3(0, 0, -objectDistance / 10), new THREE.Vector3(0, 0, 0), 0x00ff00);
    this.addRay(group, new THREE.Vector3(0, objectHeight * 0.05, -objectDistance / 10), new THREE.Vector3(0, 0, 0), 0x00ff00);
  }

  private createCircuit(group: THREE.Group, params: Record<string, number>): void {
    const { connectionType = 0, r1 = 100, r2 = 200, voltage = 12 } = params;
    const isParallel = connectionType === 1;
    
    // 电池
    const batteryGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.5, 16);
    const batteryMat = new THREE.MeshStandardMaterial({ color: 0x333, metalness: 0.8 });
    const battery = new THREE.Mesh(batteryGeo, batteryMat);
    battery.position.set(-3, 0, 0);
    group.add(battery);

    // 电阻器
    const createResistor = (label: string, value: number, x: number, y: number) => {
      const geo = new THREE.BoxGeometry(1, 0.4, 0.4);
      const mat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, 0);
      mesh.userData = { label, value };
      group.add(mesh);
      return mesh;
    };

    if (isParallel) {
      createResistor('R1', r1, 0, 1.5);
      createResistor('R2', r2, 0, -1.5);
      // 连接线...
    } else {
      createResistor('R1', r1, 0, 0);
      createResistor('R2', r2, 2, 0);
    }
  }

  private createMolecule(group: THREE.Group, params: Record<string, number>): void {
    // 简化的分子模型
    const atomGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const bondGeo = new THREE.CylinderGeometry(0.1, 0.1, 1, 8);
    
    // 水分子 H2O
    const oMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
    const hMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const bondMat = new THREE.MeshStandardMaterial({ color: 0x888888 });

    const oxygen = new THREE.Mesh(atomGeo, oMat);
    oxygen.scale.setScalar(1.2);
    group.add(oxygen);

    const h1 = new THREE.Mesh(atomGeo, hMat);
    h1.position.set(0.95, 0.95, 0);
    group.add(h1);

    const h2 = new THREE.Mesh(atomGeo, hMat);
    h2.position.set(-0.95, 0.95, 0);
    group.add(h2);

    // 键
    for (const pos of [h1.position, h2.position]) {
      const bond = new THREE.Mesh(bondGeo, bondMat);
      bond.position.copy(pos).multiplyScalar(0.5);
      bond.lookAt(pos);
      bond.rotateX(Math.PI / 2);
      bond.scale.y = pos.length() * 0.5;
      group.add(bond);
    }
  }

  private createDNA(group: THREE.Group, params: Record<string, number>): void {
    const { templateLength = 30 } = params;
    const basePairs = Math.min(templateLength, 50);
    
    const helixRadius = 1;
    const helixHeight = basePairs * 0.34; // nm per bp
    const turns = basePairs / 10.5;

    const backboneMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.3 });
    const atMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b });
    const gcMat = new THREE.MeshStandardMaterial({ color: 0x4ecdc4 });

    for (let i = 0; i < basePairs; i++) {
      const angle = (i / 10.5) * Math.PI * 2;
      const y = (i / basePairs) * helixHeight - helixHeight / 2;
      
      // 糖磷酸骨架
      const x1 = Math.cos(angle) * helixRadius;
      const z1 = Math.sin(angle) * helixRadius;
      const x2 = Math.cos(angle + Math.PI) * helixRadius;
      const z2 = Math.sin(angle + Math.PI) * helixRadius;

      const bpGeo = new THREE.CylinderGeometry(0.05, 0.05, helixRadius * 2, 8);
      const bpMat = (i % 2 === 0) ? atMat : gcMat; // 交替AT/GC
      const bp = new THREE.Mesh(bpGeo, bpMat);
      bp.position.set(0, y, 0);
      bp.rotation.z = Math.PI / 2;
      group.add(bp);
    }
  }

  private createTerrain(group: THREE.Group, params: Record<string, number>): void {
    const { width = 50, height = 50, segments = 100 } = params;
    const geo = new THREE.PlaneGeometry(width, height, segments, segments);
    const mat = new THREE.MeshStandardMaterial({ 
      color: 0x8FBC8F, 
      wireframe: false,
      side: THREE.DoubleSide 
    });
    const terrain = new THREE.Mesh(geo, mat);
    terrain.rotation.x = -Math.PI / 2;
    
    // 简单的噪声地形
    const positions = geo.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const noise = Math.sin(x * 0.5) * Math.cos(y * 0.5) * 2;
      positions.setZ(i, noise);
    }
    geo.computeVertexNormals();
    
    group.add(terrain);
  }

  private addRay(group: THREE.Group, start: THREE.Vector3, end: THREE.Vector3, color: number): void {
    const points = [start.clone(), end.clone()];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 });
    const line = new THREE.Line(geo, mat);
    group.add(line);
  }

  // 缓存管理
  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size;
  }
}

export const sceneLoader = new SceneLoader({ dracoPath: '/draco/' });
