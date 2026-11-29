# Blender 程序化建模管线

用于生成课件所需的 3D 模型（GLTF 格式），供 Three.js 场景加载使用。

## 目录结构

```
blender-pipeline/
├── scripts/
│   ├── generate_physics.py      # 物理模型生成（透镜、电路元件、力学装置）
│   ├── generate_chemistry.py    # 化学模型生成（分子结构、反应器、晶体）
│   ├── generate_biology.py      # 生物模型生成（DNA、细胞器、解剖模型）
│   ├── generate_geography.py    # 地理模型生成（地貌、板块、地球切片）
│   └── utils/
│       ├── materials.py         # 通用材质库
│       ├── export.py            # GLTF 导出工具
│       └── naming.py            # 命名规范
├── assets/
│   ├── textures/                # 纹理贴图
│   └── hdri/                    # 环境光贴图
└── templates/
    └── base_scene.blend         # 基础场景模板
```

## 命名规范

- 模型文件: `{subject}_{topic}_{variant}.gltf`
  - 例: `physics_optics_convex_lens_v1.gltf`
  - 例: `chemistry_molecule_water_v1.gltf`
- 材质命名: `mat_{subject}_{description}`
- 对象命名: `obj_{subject}_{component}`

## 使用方法

```bash
# 安装 Blender 4.0+
# 生成物理模型
npm run generate:physics

# 生成所有学科模型
npm run export:all
```

## 输出目录

生成的 GLTF 文件输出到 `packages/console-ui/public/models/`，供前端直接加载。
