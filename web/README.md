# 课程资源库 · Web 版（单镜像静态站）

这是一个**单镜像静态站**，取代原来的 5 个 Docker 容器方案。
所有数据（247 门知识点课件、55 门铜匠 3D、1631 条飞书资源）打包进一个 Vite 静态站点，
一次部署到 Vercel / Cloudflare Pages / 任意静态托管即可运行，无需后端、无需数据库、无需 WebSocket。

## 一键部署到 Vercel

```bash
cd web
npm run build
npx vercel --prod   # 首次会问 Project/Scope，填好即可
```

或在 Vercel 网页上 New Project → 导入本仓库 → 设置：
- Root Directory: `web`
- Build Command: `npm install && npm run build`
- Output Directory: `dist`

## 本地开发

```bash
cd web
npm install
npm run dev   # http://localhost:5173
```

## 结构

- `web/public/courses/` — 55 门铜匠单文件 Three.js HTML（iframe 嵌入）
- `web/public/courses.json` — 247 门课件完整数据（参数/公式/讲解/练习）
- `web/public/resources.json` — 1631 条飞书教材资源（微课堂/互动课件/视频/PPT）
- `web/src/` — React 单页应用（hash 路由，无后端）

## 筛选说明

- 课件视图「铜匠 3D」= hasTongjiang=true 的 55 门，点一下即出
- 教材目录视图按飞书 `type` 字段一键筛选：微课堂 / 互动课件 / 实验视频 / 视频类 / PPT
