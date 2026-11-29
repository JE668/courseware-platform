# Courseware Platform

> 基于铜匠实验室/3d-courseware 方法论的「1 对 1 理科 3D 交互课件平台」

## 📋 项目简介

本项目是一个面向教育培训机构的 **1 对 1 理科 3D 交互课件平台**，支持高中物理/化学/生物/地理（人教版）的 54 个核心知识点。

### 核心能力

- **师生强同步** (< 100ms)：WebRTC DataChannel 首选 + Socket.io 兜底，教师端主控参数/相机/标注广播
- **参数可调仿真**：每个知识点 = 一个 `SimUnit`，包含完整的 `SimParam` 定义与纯函数 `SimKernel`
- **知识点零容错（教材溯源）**：每个参数/观测量均绑定 `TextbookRef`（出版社/年级/学科/章节/页码/图表/引文）
- **离线包导出**：一键打包课件资源 + 指令流，支持无网络环境回放

### 部署架构

- **GitHub**：源码仓库 + GitHub Actions + GHCR 镜像仓库
- **NAS**：仅装 Docker + Docker Compose，`docker compose pull && up -d`
- **lucky**：单条路径路由规则，`courseware.domain.com` 路径分发

## 🏗️ 技术架构

### Monorepo 结构

```
courseware-platform/
├── docker-compose.yml          # 仅拉 GHCR 镜像，不本地构建
├── .env.example
├── lucky-rule.json             # 路径路由规则
├── packages/
│   ├── core/                   # 共享：TS 类型、Zod Schema、Casbin RBAC、JWT、反爬
│   ├── sim-kernels/            # 仿真内核（物理/化学/生物/地理）
│   ├── three-world/            # Three.js 场景/加载器/交互/标注
│   ├── console-ui/             # 教师中控台：ParamPanel、TeachingFlow、SyncToggle、TeacherTools
│   ├── teaching-content/       # 54 个知识点目录（含 schema/script/questions/ref）
│   ├── teacher-api/            # NestJS：认证、课件 CRUD、房间管理、WebSocket 信令、WebRTC 同步
│   ├── student-viewer/         # Vite+React+Three.js 学生端：加载课件、同步、答题、回放
│   └── blender-pipeline/       # 程序化建模脚本模板
├── scripts/                    # init-admin、migrate、import、backup、offline-bundle
└── .github/workflows/ci.yml    # GitHub Actions：测试→构建镜像→推 GHCR→SSH 部署 NAS
```

### 关键数据契约

```typescript
// packages/core/src/types/index.ts
interface SimUnit {                    // 一个知识点 = 一个可调仿真单元
  id: string;
  subject: 'physics' | 'chemistry' | 'biology' | 'geography';
  chapter: string;
  section: string;
  params: SimParam[];
  observables: SimObservable[];
  kernelId: string;
  textbookRefs: TextbookRef[];
}

interface SimParam {                   // 参数定义
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
  affects: string[];
  textbookRef?: TextbookRef;
}

interface TextbookRef {                // 教材溯源——零容错核心
  publisher: string;
  grade: string;
  subject: string;
  chapter: string;
  section: string;
  page: number;
  figure?: string;
  quote: string;
}

interface SimKernel {                  // 纯函数接口，可跑单测、可 WASM
  id: string;
  solve(input: SimKernelInput): SimKernelOutput;
  step(input: SimKernelInput, dt: number): SimKernelOutput;
  observables(output: SimKernelOutput): SimObservableValue[];
}
```

### 5 个典型仿真内核示例

| 学科 | 内核 | 核心算法 |
|------|------|----------|
| 物理 | 凸透镜成像 | 高斯透镜公式、放大率、像性判断 |
| 物理 | 串并联电路/欧姆定律 | 基尔霍夫定律、等效电阻、功率计算 |
| 化学 | 一级反应动力学/阿伦尼乌斯方程 | 积分速率方程、阿伦尼乌斯公式 |
| 生物 | DNA 复制/碱基配对状态机 | 状态机建模、碱基配对规则 |
| 地理 | 板块边界欧拉极旋转/地貌生成 | 欧拉极旋转、Perlin 噪声地貌 |

### 师生同步流

```
教师端（主控）                    学生端（跟随/自由切换）
    │                                  │
    ├── params 广播 ─────────────────►  │
    ├── camera  广播 ────────────────►  │  cameraSync: true  时跟随
    ├── annotation 广播 ─────────────►  │
    │                                  │
    │         WebRTC DataChannel (首选) │
    │         Socket.io (兜底)          │
```

**回放机制**：全指令流记录 → 离线重跑 `SimKernel.step()`

## 🚀 快速开始

### 1. 环境要求

- Node.js 20+
- pnpm 9+
- Docker + Docker Compose
- PostgreSQL 16 (生产由 docker-compose 管理)

### 2. 本地开发

```bash
# 克隆仓库
cd courseware-platform

# 安装依赖
pnpm install

# 复制环境变量
cp .env.example .env
# 编辑 .env 填入真实值

# 启动数据库
cd docker-compose.yml 所在目录
docker compose up -d db

# 运行数据库迁移
pnpm --filter @courseware/db run migrate

# 初始化管理员账号
pnpm --filter @courseware/teacher-api run init-admin

# 导入知识点数据
pnpm run import-knowledge-points

# 启动所有服务（开发模式）
pnpm -r run dev
```

### 3. 生产部署（NAS）

**前置条件**：
- NAS 已安装 Docker + Docker Compose
- NAS 已配置 lucky 反代（已有公网 IP、域名、SSL、WAF）
- GitHub 仓库已配置 4 个 Secrets

```bash
# 在 NAS 上
cd /path/to/deploy

# 拉取最新镜像并启动
docker compose pull
docker compose up -d
```

**GitHub Secrets 配置**：

| Secret | 说明 |
|--------|------|
| `NAS_HOST` | NAS SSH 地址 |
| `NAS_USER` | NAS SSH 用户名 |
| `NAS_SSH_KEY` | NAS SSH 私钥 |
| `NAS_PATH` | NAS 上 docker-compose.yml 所在目录 |

### 4. lucky 路由规则

参考 `lucky-rule.json`，核心规则：

| 路径 | 目标服务 | WebSocket |
|------|----------|-----------|
| `/api/*` | teacher-api:3001 | 否 |
| `/admin/*` | teacher-api:3001 | 否 |
| `/ws/*` | teacher-api:3001 | 是 |
| `/webrtc/*` | teacher-api:3001 | 是 |
| `/` | console-ui:80 | 否 |
| `/view/*` | student-viewer:80 | 否 |

## 📦 核心包说明

| 包 | 端口 | 技术栈 | 说明 |
|----|------|--------|------|
| `@courseware/core` | - | TypeScript, Zod, Casbin, jose | 共享类型、Schema、鉴权、反爬 |
| `@courseware/sim-kernels` | - | TypeScript | 4 学科仿真内核注册表 |
| `@courseware/three-world` | - | Three.js | 场景管理、GLTF 加载、交互、标注 |
| `@courseware/console-ui` | 80 | React, Vite, Three.js | 教师中控台 |
| `@courseware/teaching-content` | - | JSON | 54 知识点静态数据 |
| `@courseware/teacher-api` | 3001 | NestJS, Prisma, Socket.io | 后端 API、信令、同步 |
| `@courseware/student-viewer` | 80 | React, Vite, Three.js | 学生端查看器 |
| `@courseware/blender-pipeline` | - | Blender Python API | 程序化建模脚本 |
| `@courseware/db` | 5432 | Prisma, PostgreSQL | 数据库客户端 |

## 🔧 常用命令

```bash
# 全量构建
pnpm build

# 运行测试
pnpm test

# 类型检查
pnpm typecheck

# 代码规范
pnpm lint

# 格式化
pnpm format

# 迁移铜匠 HTML（一次性）
pnpm run migrate-from-tongjiang

# 创建离线包
pnpm run offline-bundle -- --coursewareId=xxx --sessionId=yyy

# 备份数据库
pnpm run backup
```

## 📚 知识点目录结构

```
teaching-content/knowledge-points/
├── physics/      # 30 个（光学 8、电学 10、力学 7、热学 5）
├── chemistry/    # 21 个（反应原理 8、物质结构 6、实验 7）
├── biology/      # 25 个（分子细胞 10、遗传进化 8、生态 7）
└── geography/    # 20 个（地球运动 5、地貌 5、气候 5、资源环境 5）
```

每个知识点目录包含：

```
<knowledge-point-id>/
├── params.schema.json      # SimParam[] 参数定义 + 教材溯源
├── teaching-script.json    # TeachingScriptStep[] 教学流程
├── questions.json          # Question[] 练习题
└── textbook-ref.json       # TextbookRef[] 溯源总表
```

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feat/xxx`
3. 提交变更：`git commit -m 'feat: xxx'`
4. 推送分支：`git push origin feat/xxx`
5. 创建 Pull Request

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint + Prettier 配置
- 提交信息遵循 Conventional Commits
- 所有新增仿真内核必须包含单元测试

## 📄 许可证

**个人兴趣非商用** → **CC BY-NC 4.0**

允许直接使用铜匠实验室代码/模型/课件内容。

- 铜匠实验室成品站：<https://lab.tongjiang.app> (54 门课件，单 HTML，CC BY-NC 4.0)
- 逆向方法论模板：<https://github.com/liangdabiao/3d-courseware> (C/world/model/console 四块结构)

## 📞 联系方式

如有问题请提交 Issue 或 PR。
