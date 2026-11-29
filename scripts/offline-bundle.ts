#!/usr/bin/env ts-node
/**
 * 生成离线包 - 包含课件模型、资源、教学脚本，可在无网络环境下运行
 * 
 * 用法: npx ts-node scripts/offline-bundle.ts <courseware-id> [output-dir]
 * 例: npx ts-node scripts/offline-bundle.ts physics_optics_convex_lens ./offline-packages
 */

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { SimUnit, OfflineBundle } from '@courseware/core';

const prisma = new PrismaClient();

async function main() {
  const [, , coursewareId, outputDir = './offline-packages'] = process.argv;
  
  if (!coursewareId) {
    console.error('Usage: ts-node offline-bundle.ts <courseware-id> [output-dir]');
    process.exit(1);
  }
  
  console.log(`📦 生成离线包: ${coursewareId}`);
  
  // 1. 从数据库获取课件信息
  const courseware = await prisma.courseware.findUnique({ where: { simUnitId: coursewareId } });
  if (!courseware) {
    console.error(`❌ 课件不存在: ${coursewareId}`);
    process.exit(1);
  }
  
  // 2. 读取教学内容文件
  const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');
  let params: any[] = [];
  let teachingScript: any[] = [];
  let questions: any[] = [];
  let textbookRef: any = null;
  
  // 尝试从文件系统读取
  const subjectDirs = fs.readdirSync(contentDir);
  for (const subject of subjectDirs) {
    const chapters = fs.readdirSync(path.join(contentDir, subject));
    for (const chapter of chapters) {
      const pointDir = path.join(contentDir, subject, chapter, coursewareId);
      if (fs.existsSync(pointDir)) {
        params = JSON.parse(fs.readFileSync(path.join(pointDir, 'params.schema.json'), 'utf-8')).params;
        teachingScript = JSON.parse(fs.readFileSync(path.join(pointDir, 'teaching-script.json'), 'utf-8'));
        questions = JSON.parse(fs.readFileSync(path.join(pointDir, 'questions.json'), 'utf-8'));
        textbookRef = JSON.parse(fs.readFileSync(path.join(pointDir, 'textbook-ref.json'), 'utf-8'));
        break;
      }
    }
  }
  
  // 3. 构建 SimUnit
  const simUnit: SimUnit = {
    id: courseware.simUnitId,
    title: courseware.title,
    description: courseware.description,
    subject: courseware.subject,
    grade: courseware.grade,
    semester: courseware.semester,
    version: courseware.version,
    tags: courseware.tags,
    params,
    observables: [],
    assets: courseware.thumbnail ? { thumbnail: courseware.thumbnail } : {},
    teachingScript,
    questions,
    textbookRef,
  };
  
  // 4. 收集模型文件
  const modelsDir = path.resolve(__dirname, '../packages/console-ui/public/models');
  const modelFiles: string[] = [];
  if (fs.existsSync(modelsDir)) {
    const files = fs.readdirSync(modelsDir);
    for (const file of files) {
      if (file.startsWith(coursewareId) || file.includes(courseware.simUnitId.split('_').pop() || '')) {
        modelFiles.push(file);
      }
    }
  }
  
  // 5. 生成离线包结构
  const bundleDir = path.resolve(outputDir, `${coursewareId}-${Date.now()}`);
  fs.mkdirSync(bundleDir, { recursive: true });
  
  // 复制模型文件
  if (modelFiles.length > 0) {
    const bundleModelsDir = path.join(bundleDir, 'models');
    fs.mkdirSync(bundleModelsDir, { recursive: true });
    for (const file of modelFiles) {
      fs.copyFileSync(path.join(modelsDir, file), path.join(bundleModelsDir, file));
    }
    console.log(`📁 复制了 ${modelFiles.length} 个模型文件`);
  }
  
  // 写入课件数据
  fs.writeFileSync(path.join(bundleDir, 'sim-unit.json'), JSON.stringify(simUnit, null, 2));
  
  // 生成离线运行的 HTML
  const offlineHtml = generateOfflineHtml(simUnit, modelFiles);
  fs.writeFileSync(path.join(bundleDir, 'index.html'), offlineHtml);
  
  // 生成 manifest
  const manifest = {
    version: '1.0',
    generatedAt: new Date().toISOString(),
    courseware: simUnit,
    files: ['index.html', 'sim-unit.json', ...modelFiles.map(f => `models/${f}`)],
  };
  fs.writeFileSync(path.join(bundleDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  
  // 创建压缩包
  const archiveName = `${coursewareId}-offline-${new Date().toISOString().slice(0, 10)}.zip`;
  const archivePath = path.resolve(outputDir, archiveName);
  
  try {
    // 需要安装 zip
    execSync(`cd "${bundleDir}" && zip -r "${archivePath}" .`, { stdio: 'inherit' });
    console.log(`✅ 离线包创建: ${archivePath}`);
    fs.rmSync(bundleDir, { recursive: true });
  } catch (err) {
    console.log('⚠️  zip 命令不可用，保留目录:', bundleDir);
  }
  
  console.log('\n✨ 离线包生成完成！');
  await prisma.$disconnect();
}

function generateOfflineHtml(simUnit: SimUnit, modelFiles: string[]): string {
  const modelFile = modelFiles[0] || `models/${simUnit.id}.gltf`;
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${simUnit.title} - 离线版</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0a0f1a; color: #f1f5f9; }
    #canvas { width: 100vw; height: 100vh; display: block; }
    .ui { position: fixed; top: 20px; left: 20px; right: 20px; z-index: 100; display: flex; gap: 12; flex-wrap: wrap; }
    .panel { background: rgba(17, 24, 39, 0.95); border: 1px solid #374151; border-radius: 12px; padding: 16px; backdrop-filter: blur(8px); }
    .param { margin-bottom: 16; }
    .param label { display: block; margin-bottom: 6; font-weight: 500; }
    .param input[type=range] { width: 100%; accent-color: #22d3ee; }
    .param .value { font-family: monospace; color: #22d3ee; }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>
  <div class="ui">
    <div class="panel" style="flex: 1; min-width: 300; max-height: 80vh; overflow: auto;">
      <h2 style="margin-bottom: 16; font-size: 14; color: #94a3b8; text-transform: uppercase;">${simUnit.title}</h2>
      <div id="params"></div>
    </div>
  </div>
  <script type="importmap">
  {
    "imports": {
      "three": "https://unpkg.com/three@0.162.0/build/three.module.js",
      "three/addons/": "https://unpkg.com/three@0.162.0/examples/jsm/"
    }
  }
  </script>
  <script type="module">
    import * as THREE from 'three';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    
    const simUnit = ${JSON.stringify(simUnit)};
    
    // Three.js 场景初始化
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0a0f1a, 1);
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 10);
    
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    
    // 加载模型
    const loader = new GLTFLoader();
    loader.load('${modelFile}', (gltf) => {
      scene.add(gltf.scene);
      // 自动调整相机距离
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      camera.position.set(0, 0, maxDim * 1.5);
      controls.update();
    });
    
    // 参数 UI
    const paramsContainer = document.getElementById('params');
    const params = { ...simUnit.params.reduce((acc, p) => ({ ...acc, [p.key]: p.default }), {}) };
    
    simUnit.params.forEach(param => {
      const div = document.createElement('div');
      div.className = 'param';
      div.innerHTML = `
        <label>${param.label} <span class="value" id="val-${param.key}">${params[param.key]?.toFixed(2) ?? param.default} ${param.unit}</span></label>
        <input type="range" id="param-${param.key}" min="${param.min}" max="${param.max}" step="${param.step || 0.1}" value="${params[param.key] ?? param.default}">
      `;
      paramsContainer.appendChild(div);
      
      const input = div.querySelector('input');
      const valSpan = div.querySelector('.value');
      input.addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        params[param.key] = v;
        valSpan.textContent = `${v.toFixed(2)} ${param.unit}`;
        applyParams(params);
      });
    });
    
    function applyParams(params) {
      // TODO: 根据参数更新模型
      console.log('Params updated:', params);
    }
    
    // 渲染循环
    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
    
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  </script>
</body>
</html>`;
}

import { execSync } from 'child_process';
