# 课程资源库 · Web 版（单镜像静态站）

纯静态站，一次部署到 Vercel / Cloudflare Pages / 任意静态托管即可运行。无后端、无数据库、无 WebSocket。

## 一键部署到 Vercel（一条命令）

```bash
./web/deploy.sh        # 或：cd web && ./deploy.sh
```

脚本自动完成 `npm install` → `npm run build` → `npx vercel --prod`。首次运行时 Vercel 会让你确认 Project / Scope，之后每次改完直接再跑一次即可。

<details>
<summary>没有装 Vercel CLI？用网页导入（等效）</summary>

1. [Vercel 登录](https://vercel.com/login) → **Add New → Project**
2. 导入本仓库（GitHub）
3. 设置：
   - **Root Directory**: `web`
   - **Build Command**: `npm install && npm run build`
   - **Output Directory**: `dist`
4. Deploy。之后 push 到 main 自动重新部署。

</details>

## 本地开发

```bash
cd web && npm install && npm run dev   # http://localhost:5173
```

## 数据（全部离线打包在 public/）

- `public/courses/` — 55 门铜匠单文件 Three.js HTML（iframe 嵌入，自带控制面板）
- `public/courses.json` — 247 门知识点课件（参数/公式/讲解/练习）
- `public/resources.json` — 1631 条飞书教材资源（微课堂/互动课件/视频/PPT）
- `public/manifest.json` — 55 个铜匠 slug 清单（CI 校验 public/courses 与其一致）

## 页面

- **首页**：247 门课件网格，科目 + 「铜匠 3D」一键筛选（稳定命中 55 门）
- **教材目录页**：1631 条飞书资源，按 type 字段筛选：微课堂(878) / 互动课件(525) / 实验视频(155) / 视频类(17) / PPT(25)
- **课件详情页**：铜匠 = iframe 嵌单文件 HTML；其余 192 门 = 通用参数化 Three.js 场景 + 滑块 + 分步讲解 + 随堂练习

## CI 校验

`web/scripts/check-tongjiang-sync.mjs` + `web/scripts/check-dist.mjs`：push 到 main 自动跑，确保 55 门 HTML 一个不多一个不少。