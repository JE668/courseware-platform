/**
 * 参数化 3D 场景模板
 *
 * 按 sceneType 渲染通用 3D 场景，供没有专属硬编码场景的学科复用
 * （语文/数学/英语，以及将来扩展的老学科知识点）。
 *
 * sceneType 来源：unit.textbookRefs[0].sceneType
 *   - function-curve  数学函数曲线（quadratic/sine/linear/exponential）
 *   - solid-geometry  几何体（欧拉公式/勾股定理/立体）
 *   - concept-map     概念关系网（英语语法/语文结构）
 *   - structure-tree  结构树（文章结构/句式成分）
 *   - text-cloud      词语云（语文意象/英语词根）
 *
 * 由 CoursewareViewer 在 createScene/updateScene 的 fallback 调用。
 */
import type { SimKernel, SimUnit } from '@courseware/core/types';
import * as THREE from 'three';

type ParamValues = Record<string, number>;
type SolveResult = { observables: Record<string, number> };

/** 颜色主题：按 subject 给一点区分 */
const SUBJECT_COLORS: Record<string, number> = {
  math: 0x3b82f6, // 蓝
  chinese: 0xdc2626, // 朱红（中式）
  english: 0x16a34a, // 绿
  physics: 0x8b5cf6, // 紫
  chemistry: 0x06b6d4, // 青
  biology: 0x22c55e, // 草绿
  geography: 0xf59e0b, // 土黄
};
const ACCENT = 0xf59e0b;
const GRID = 0x475569;

function primaryColor(unit: SimUnit): number {
  return SUBJECT_COLORS[unit.subject] ?? 0x3b82f6;
}

/** 把 param/observable 值归一化到 [-1,1] 便于映射到场景尺度 */
function normalize(v: number, min: number, max: number): number {
  if (max === min) return 0;
  return ((v - min) / (max - min)) * 2 - 1;
}

/**
 * 通用：画坐标轴（XY 平面为主，数学函数用）
 */
function addAxes(group: THREE.Group, store: (key: string, obj: THREE.Object3D) => void, size = 10) {
  const mat = new THREE.LineBasicMaterial({ color: GRID });
  const mk = (from: THREE.Vector3, to: THREE.Vector3, key: string) => {
    const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const line = new THREE.Line(geo, mat);
    group.add(line);
    store(key, line);
  };
  mk(new THREE.Vector3(-size, 0, 0), new THREE.Vector3(size, 0, 0), 'axis-x');
  mk(new THREE.Vector3(0, -size, 0), new THREE.Vector3(0, size, 0), 'axis-y');
  mk(new THREE.Vector3(0, 0, -size), new THREE.Vector3(0, 0, size), 'axis-z');
}

/* ────────────────────────────────────────────
 * 1. function-curve：数学函数曲线
 *    用 params 作为函数系数，kernel.solve 求关键点，
 *    在 XY 平面画 y=f(x) 曲线 + 关键点标记。
 * ──────────────────────────────────────────── */
function buildFunctionCurve(
  group: THREE.Group,
  store: (key: string, obj: THREE.Object3D) => void,
  kernel: SimKernel,
  unit: SimUnit,
  values: ParamValues,
  computed: SolveResult | null
) {
  const color = primaryColor(unit);
  addAxes(group, store, 10);

  // 曲线：x ∈ [-10,10]，用 kernel.solve 逐点求 y
  // 约定：把 x 作为额外输入喂给 solve；这里用 params 里第一个 param 当 x 扫描，
  // 其余 params 用当前 value 固定。若 kernel 提供 xParam 用之，否则用 'x'。
  const xKey = unit.params.find((p) => p.key === 'x')?.key ?? unit.params[0]?.key;
  const points: THREE.Vector3[] = [];
  if (xKey) {
    const step = 0.4;
    for (let x = -10; x <= 10; x += step) {
      const input: ParamValues = { ...values, [xKey]: x };
      try {
        const r = kernel.solve({ params: input });
        const yKey = Object.keys(r.observables)[0];
        const y = yKey ? Number(r.observables[yKey]) : 0;
        if (Number.isFinite(y)) points.push(new THREE.Vector3(x, y, 0));
      } catch {
        // 忽略不可解点
      }
    }
  }
  if (points.length >= 2) {
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, linewidth: 2 }));
    group.add(line);
    store('curve', line);
  }

  // 标记当前参数点（第一个 observable 值）
  if (computed) {
    const keys = Object.keys(computed.observables);
    if (keys.length > 0) {
      const yVal = computed.observables[keys[0]];
      const xVal = xKey ? values[xKey] : 0;
      if (Number.isFinite(yVal)) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.35, 16, 16),
          new THREE.MeshBasicMaterial({ color: ACCENT })
        );
        dot.position.set(xVal, yVal, 0.2);
        group.add(dot);
        store('marker', dot);
      }
    }
  }
}

/* ────────────────────────────────────────────
 * 2. solid-geometry：几何体
 *    按 params 里出现的特征（如 a/b/c 边、半径）画对应体，
 *    默认画一个可缩放的立方体+顶点球，体现欧拉 V-E+F。
 * ──────────────────────────────────────────── */
function buildSolidGeometry(
  group: THREE.Group,
  store: (key: string, obj: THREE.Object3D) => void,
  _kernel: SimKernel,
  unit: SimUnit,
  values: ParamValues,
  _computed: SolveResult | null
) {
  const color = primaryColor(unit);
  const scale = 3 + normalize(values[Object.keys(values)[0]] ?? 0, -1, 1) * 1.5;

  // 立方体框架
  const box = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(scale, scale, scale)),
    new THREE.LineBasicMaterial({ color })
  );
  group.add(box);
  store('solid-edges', box);

  // 8 顶点球
  const vertMat = new THREE.MeshBasicMaterial({ color: ACCENT });
  const s = scale / 2;
  for (const dx of [-s, s]) {
    for (const dy of [-s, s]) {
      for (const dz of [-s, s]) {
        const v = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), vertMat);
        v.position.set(dx, dy, dz);
        group.add(v);
        store(`vert-${dx}-${dy}-${dz}`, v);
      }
    }
  }

  // 底面网格参考
  const grid = new THREE.GridHelper(scale * 2, 4, GRID, GRID);
  grid.position.y = -scale;
  group.add(grid);
  store('grid', grid);
}

/* ────────────────────────────────────────────
 * 3. concept-map：概念关系网
 *    把 params（节点数）摆成环形，observable 决定连线粗细/亮度。
 * ──────────────────────────────────────────── */
function buildConceptMap(
  group: THREE.Group,
  store: (key: string, obj: THREE.Object3D) => void,
  _kernel: SimKernel,
  unit: SimUnit,
  values: ParamValues,
  _computed: SolveResult | null
) {
  const color = primaryColor(unit);
  const keys = Object.keys(values);
  const n = Math.max(3, Math.min(keys.length, 10));
  const radius = 4;
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    nodes.push(p);
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 16),
      new THREE.MeshBasicMaterial({ color })
    );
    node.position.copy(p);
    group.add(node);
    store(`node-${i}`, node);
  }
  // 环形连线
  const lineMat = new THREE.LineBasicMaterial({ color: ACCENT });
  for (let i = 0; i < n; i++) {
    const a = nodes[i];
    const b = nodes[(i + 1) % n];
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const line = new THREE.Line(geo, lineMat);
    group.add(line);
    store(`edge-${i}`, line);
  }
}

/* ────────────────────────────────────────────
 * 4. structure-tree：结构树
 *    二叉层级：根→2 子→4 孙，observable 影响"活跃"分支高亮。
 * ──────────────────────────────────────────── */
function buildStructureTree(
  group: THREE.Group,
  store: (key: string, obj: THREE.Object3D) => void,
  _kernel: SimKernel,
  unit: SimUnit,
  _values: ParamValues,
  _computed: SolveResult | null
) {
  const color = primaryColor(unit);
  const levels = [
    [{ x: 0, y: 6 }],
    [
      { x: -3, y: 2 },
      { x: 3, y: 2 },
    ],
    [
      { x: -4.5, y: -2 },
      { x: -1.5, y: -2 },
      { x: 1.5, y: -2 },
      { x: 4.5, y: -2 },
    ],
  ];
  const nodeMat = new THREE.MeshBasicMaterial({ color });
  const lineMat = new THREE.LineBasicMaterial({ color: GRID });
  const all: THREE.Vector3[] = [];
  levels.forEach((lv, li) => {
    lv.forEach((pos, pi) => {
      const v = new THREE.Vector3(pos.x, pos.y, 0);
      all.push(v);
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.45 - li * 0.08, 16, 16), nodeMat);
      node.position.copy(v);
      group.add(node);
      store(`tree-${li}-${pi}`, node);
      // 连到上一层父节点
      if (li > 0) {
        const parent = all[Math.floor(pi / 2) + (li === 1 ? 0 : levels[1].length)];
        const geo = new THREE.BufferGeometry().setFromPoints([parent, v]);
        const line = new THREE.Line(geo, lineMat);
        group.add(line);
        store(`tree-edge-${li}-${pi}`, line);
      }
    });
  });
}

/* ────────────────────────────────────────────
 * 5. text-cloud：词语云
 *    用若干立方块代替"词条"，observable 决定块的大小分布。
 * ──────────────────────────────────────────── */
function buildTextCloud(
  group: THREE.Group,
  store: (key: string, obj: THREE.Object3D) => void,
  _kernel: SimKernel,
  unit: SimUnit,
  values: ParamValues,
  computed: SolveResult | null
) {
  const color = primaryColor(unit);
  const seed = Object.values(values).reduce((a, b) => a + b, 0);
  const count = 12;
  const firstObs = computed ? Object.values(computed.observables)[0] : 1;
  for (let i = 0; i < count; i++) {
    // 伪随机但稳定（基于 seed+i）
    const r = Math.abs(Math.sin(seed + i * 12.9898));
    const size = 0.5 + ((firstObs ?? 1) % 5) * 0.15 + r * 0.5;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(size * 2, size, 0.3),
      new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? ACCENT : color,
        transparent: true,
        opacity: 0.85,
      })
    );
    const angle = (i / count) * Math.PI * 2;
    const rad = 2 + r * 3;
    box.position.set(Math.cos(angle) * rad, Math.sin(angle) * rad * 0.6, r);
    box.rotation.z = (r - 0.5) * 0.6;
    group.add(box);
    store(`cloud-${i}`, box);
  }
}

/* ────────────────────────────────────────────
 * 模板分派
 * ──────────────────────────────────────────── */
/** 老学科默认模板：没有 sceneType 的知识点按学科兜底到合适模板 */
const SUBJECT_DEFAULT_TEMPLATE: Record<string, string> = {
  physics: 'function-curve', // 物理量间关系多可用曲线表达
  chemistry: 'concept-map', // 化学概念/物质转化关系网
  biology: 'structure-tree', // 生物结构/层级关系
  geography: 'concept-map', // 地理要素关系网
  math: 'function-curve',
  chinese: 'text-cloud',
  english: 'concept-map',
};

export function sceneTypeOf(unit: SimUnit): string {
  // 优先用知识点自带的 sceneType（语文/数学/英语 18 个有），否则按学科兜底
  return unit.textbookRefs?.[0]?.sceneType || SUBJECT_DEFAULT_TEMPLATE[unit.subject] || '';
}

export function hasTemplate(unit: SimUnit): boolean {
  return [
    'function-curve',
    'solid-geometry',
    'concept-map',
    'structure-tree',
    'text-cloud',
  ].includes(sceneTypeOf(unit));
}

export function createTemplateScene(
  scene: THREE.Scene,
  objects: Map<string, THREE.Object3D>,
  kernel: SimKernel,
  unit: SimUnit
) {
  objects.forEach((o) => scene.remove(o));
  objects.clear();
  const group = new THREE.Group();
  const store = (key: string, obj: THREE.Object3D) => {
    group.add(obj);
    objects.set(key, obj);
  };

  const values: ParamValues = {};
  unit.params.forEach((p) => {
    values[p.key] = p.default;
  });
  let computed: SolveResult | null = null;
  try {
    const r = kernel.solve({ params: values });
    const obs: Record<string, number> = {};
    for (const [k, v] of Object.entries(r.observables)) obs[k] = Number(v);
    computed = { observables: obs };
  } catch {
    /* keep null */
  }

  const type = sceneTypeOf(unit);
  switch (type) {
    case 'function-curve':
      buildFunctionCurve(group, store, kernel, unit, values, computed);
      break;
    case 'solid-geometry':
      buildSolidGeometry(group, store, kernel, unit, values, computed);
      break;
    case 'concept-map':
      buildConceptMap(group, store, kernel, unit, values, computed);
      break;
    case 'structure-tree':
      buildStructureTree(group, store, kernel, unit, values, computed);
      break;
    case 'text-cloud':
      buildTextCloud(group, store, kernel, unit, values, computed);
      break;
  }

  scene.add(group);
  objects.set('__template-group__', group);
}

export function updateTemplateScene(
  scene: THREE.Scene,
  objects: Map<string, THREE.Object3D>,
  kernel: SimKernel,
  unit: SimUnit,
  _paramValues: ParamValues
) {
  // 简单策略：参数变化就重建（模板足够轻，重建成本低）
  createTemplateScene(scene, objects, kernel, unit);
}
