# Courseware Platform

> 基于铜匠实验室 / 3d-courseware 方法论的「理科 3D 交互课件资源库」

## 一键部署

[![Deploy to Vercel](https://raw.githubusercontent.com/vercel/vercel/master/packages/vercel/vercel-deploy.png)](https://vercel.com/new?repo=JE668/courseware-platform)

点上面的按钮会跳到 Vercel 新建部署页并**预填本仓库 + 构建命令**（根目录 `vercel.json` 已配好 buildCommand/outputDirectory，全部指向 `web/`）。登录后直接 **Deploy** 即可，无需再改任何设置。之后每次 push 到 main 自动重新部署。

**本地一条命令（等效）**：

```bash
./web/deploy.sh
```

## 📋 项目简介

面向教育培训机构的 **理科 3D 交互课件 + 教材资源库**，覆盖高中物理/化学/生物/地理/语文/数学/英语的人教版知识点。

### 核心能力

- **247 门知识点课件**：每门含参数定义、公式、实验、易错点、考点、分步讲解、随堂练习（完整数据离线打包在 `web/public/courses.json`）
- **55 门铜匠 3D 互动课件**：单文件 Three.js HTML，`web/public/courses/` 一键筛选（manifest 校验同步）
- **1631 条飞书教材资源**：微课堂 / 互动课件 / 实验视频 / 视频类 / PPT，按 `type` 字段一键筛选（`web/public/resources.json`）
- **纯静态部署**：无后端、无数据库、无鉴权链路，Vercel / Cloudflare Pages / 任意静态托管一次部署即可运行

## 🏗️ 技术架构

```
courseware-platform/
├── web/                        # ★ 唯一可部署产物：Vite + React + Three.js 静态站
│   ├── public/
│   │   ├── courses/          # 55 门铜匠单文件 Three.js HTML（iframe 嵌入）
│   │   ├── courses.json      # 247 门知识点课件完整数据
│   │   ├── resources.json    # 1631 条飞书教材资源
│   │   └── manifest.json     # 55 个铜匠 slug 清单（CI 校验同步）
│   ├── src/                  # React SPA（hash 路由，无后端）
│   ├── scripts/              # CI 校验脚本（check-tongjiang-sync / check-dist）
│   ├── deploy.sh             # 一键构建 + 部署到 Vercel
│   └── vercel.json           # Vercel 部署配置
├── packages/                 # 内容数据源（用于重新生成 web/public/*.json）
│   ├── teaching-content/     # 247 个知识点目录（ref/params/observables/script/questions）
│   ├── core/                 # 共享 TS 类型、Zod Schema
│   ├── sim-kernels/          # 仿真内核（72 门课程规格）
│   ├── three-world/         # Three.js 场景/加载器/交互
│   ├── blender-pipeline/     # Blender 资产管线
│   └── 物理/化学/生物/地理/ ... # 各学科原始数据目录
├── scripts/                  # 数据生成脚本（gen-course-manifest 等）
├── data/                     # 飞书资源原始 JSON
└── .github/workflows/ci.yml  # 静态 web 构建 + 55 HTML 同步校验
```

## 🚀 部署

### 方式 1：Vercel 网页导入（推荐，点按钮）

点 [![Deploy to Vercel](https://raw.githubusercontent.com/vercel/vercel/master/packages/vercel/vercel-deploy.png)](https://vercel.com/new?repo=JE668/courseware-platform) 跳转 → 登录后**确认 Root Directory = `web`** → Deploy。之后每次 push 到 main 自动重新部署。

### 方式 2：本地一条命令

```bash
./web/deploy.sh          # npm install + build + npx vercel --prod
```

### 方式 3：Cloudflare Pages

导入 `web/`，构建命令 `npm install && npm run build`，输出目录 `dist`。

产物总大小 63MB（其中 54MB 是 55 门铜匠 HTML，其余代码+数据 gzip 后很小）。

## 🖥️ 本地开发

```bash
cd web && npm install && npm run dev   # http://localhost:5173
```

重新生成数据清单：`node scripts/gen-course-manifest.mjs`（读取 `web/public/courses/` → 写 `web/public/manifest.json`）。

## ✅ CI

`.github/workflows/ci.yml`：构建 `web/` → 校验 55 门铜匠 HTML 与 manifest 完全一致（不多不少）→ 校验 `dist/` 产物完整。push 到 main 自动跑；Vercel 侧自动部署。