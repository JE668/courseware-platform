# Courseware Platform - Development Plan

## Project Overview
**courseware-platform** - 1对1理科3D交互课件平台，基于铜匠实验室/3d-courseware方法论
- 目标用户：教育培训机构，1对1课堂场景
- 核心能力：师生强同步(<100ms)、参数可调仿真、知识点零容错(教材溯源)、离线包导出
- 学科：高中物理/化学/生物/地理（人教版）
- 部署：NAS + Docker + lucky 反代（已有公网IP、域名、SSL、WAF）
- 授权：个人兴趣非商用 -> CC BY-NC 4.0 允许直接使用铜匠代码/模型/课件内容

## Completed Deliverables (14 Categories)

| Category | Status | Location |
|----------|--------|----------|
| docker-compose.yml | Done | /docker-compose.yml |
| .env.example | Done | /.env.example |
| lucky-rule.json | Done | /lucky-rule.json |
| packages/core | Done | /packages/core |
| packages/sim-kernels | Done | /packages/sim-kernels |
| packages/three-world | Done | /packages/three-world |
| packages/console-ui | Done | /packages/console-ui |
| packages/teaching-content | Done | /packages/teaching-content |
| packages/teacher-api | Done | /packages/teacher-api |
| packages/student-viewer | Done | /packages/student-viewer |
| packages/blender-pipeline | Done | /packages/blender-pipeline |
| scripts (migrate/import/init/backup/offline) | Done | /scripts |
| .github/workflows/ci.yml | Done | /.github/workflows/ci.yml |
| Dockerfiles (teacher-api, console-ui) | Done | /packages/*/Dockerfile |

## Current Project Status

### Build Status
All packages build successfully:
```bash
pnpm -r run build  # PASS
```

### Key Files Structure
```
courseware-platform/
├── docker-compose.yml          # 3 services: teacher-api, console-ui, db
├── .env.example                # All env vars (GitHub, Domain, DB, JWT, etc.)
├── lucky-rule.json             # 6 routing rules
├── packages/
│   ├── core/                   # TS types, Zod, Casbin RBAC, JWT, anti-scrape
│   ├── sim-kernels/            # 4 subjects, 54 kernel stubs + 5 core kernels
│   ├── three-world/            # SceneManager, loaders, interactions, annotations
│   ├── console-ui/             # Teacher console (ParamPanel, TeachingFlow, SyncToggle, TeacherTools)
│   ├── teaching-content/       # 54 knowledge point dirs with JSON templates
│   ├── teacher-api/            # NestJS: auth, courseware CRUD, rooms, WS, WebRTC
│   ├── student-viewer/         # Vite+React+Three.js student viewer
│   └── blender-pipeline/       # 4 Python scripts for 3D model generation
├── scripts/
│   ├── migrate-from-tongjiang.ts   # HTML -> modular extraction
│   ├── import-knowledge-points.ts  # JSON -> database import
│   ├── init-admin.ts               # Admin/teacher account creation
│   ├── backup.ts                   # DB + uploads backup
│   └── offline-bundle.ts           # Offline package generator
├── .github/workflows/ci.yml    # Test -> Build -> Push GHCR -> Deploy
├── packages/teacher-api/Dockerfile
├── packages/console-ui/Dockerfile
└── (missing: student-viewer Dockerfile, README.md)
```

## Remaining Tasks (Priority Order)

### P0 - Critical (Blockers for Deployment)

#### 1. Create student-viewer Dockerfile
**File**: packages/student-viewer/Dockerfile
**Requirements**:
- Multi-stage build (deps -> builder -> nginx runner)
- Build Vite+React+Three.js app
- Serve via nginx on port 80
- Include models directory
- Reference: packages/console-ui/Dockerfile pattern

#### 2. Update docker-compose.yml for student-viewer
**File**: docker-compose.yml
**Add service**:
```yaml
  student-viewer:
    image: ghcr.io/${GITHUB_REPOSITORY_OWNER}/courseware-platform-student-viewer:${IMAGE_TAG:-latest}
    container_name: courseware-student-viewer
    restart: unless-stopped
    ports:
      - "33080:80"
    depends_on:
      - teacher-api
```

#### 3. Update lucky-rule.json for student-viewer routing
**File**: lucky-rule.json
**Add rule** for /view/* path to student-viewer:80

#### 4. Update CI workflow for student-viewer
**File**: .github/workflows/ci.yml
**Add jobs**:
- build-student-viewer (mirror of build-console-ui)
- Update notify job dependencies

#### 5. Create README.md
**File**: README.md
**Sections needed**:
- Project overview & architecture diagram
- Quick start (local dev, NAS deployment)
- Environment variables reference
- Directory structure
- Scripts usage guide
- Teaching content authoring guide
- Blender pipeline usage
- CI/CD pipeline explanation
- Troubleshooting

### P1 - Important (Production Readiness)

#### 6. Run migration script on actual tongjiang-lab HTML files
**Prerequisites**: 
- Place 54 HTML files in /tongjiang-html/ (or ../3d-courseware/)
- Run: npx ts-node scripts/migrate-from-tongjiang.ts ../3d-courseware/packages ./packages

**Expected output**:
- 54 sim-kernel stub files in packages/sim-kernels/src/{physics,chemistry,biology,geography}/
- 54 teaching-content dirs with 4 JSON files each
- Updated index.ts files for each subject

#### 7. Implement simulation kernel logic (54 kernels)
**Files**: packages/sim-kernels/src/*/*.ts
**Current state**: All kernels have stub solve()/step() returning empty observables
**Work needed**: Extract actual physics/chemistry/biology/geography formulas from original HTML Three.js code
- Priority: 5 core kernels (convex-lens, circuit, kinetics, dna-replication, plate-tectonics) already have implementations in core/sim-core.ts
- Remaining 49 kernels need implementation

#### 8. Fill teaching content (54 x 4 JSON files)
**Files**: packages/teaching-content/knowledge-points/*/*/*.json
- params.schema.json - Parameter definitions with textbookRef
- teaching-script.json - Step-by-step teaching flow
- questions.json - Quiz questions (single/multiple/numeric/text)
- textbook-ref.json - 人教版 chapter/section/page/figure/quote (零容错核心)

#### 9. Generate 3D models via Blender pipeline
**Commands**:
```bash
cd packages/blender-pipeline
blender --background --python scripts/generate_physics.py
blender --background --python scripts/generate_chemistry.py
blender --background --python scripts/generate_biology.py
blender --background --python scripts/generate_geography.py
```
**Output**: GLB models in packages/console-ui/public/models/

#### 10. Import knowledge points to database
**Command**: npx ts-node scripts/import-knowledge-points.ts
**Prerequisites**: 
- Database running (docker compose up -d db)
- Admin account created (npx ts-node scripts/init-admin.ts)

### P2 - Nice to Have (Quality & Polish)

#### 11. Add unit tests for simulation kernels
**Files**: packages/sim-kernels/src/*/*.test.ts
**Framework**: Vitest
**Coverage target**: 80%+ for solve()/step()/observables()/validate()

#### 12. Add E2E tests for teacher-student sync
**Files**: packages/teacher-api/test/, packages/student-viewer/test/
**Scenarios**: 
- Parameter sync <100ms
- Camera sync toggle
- Annotation sync
- Reconnection handling

#### 13. Add API documentation (Swagger/OpenAPI)
**File**: packages/teacher-api/src/main.ts (already has SwaggerModule setup)
**Enhance**: DTOs with @ApiProperty, example responses

#### 14. Performance optimization
- WebRTC DataChannel optimization
- Three.js scene reuse
- Bundle size analysis (pnpm run build -- --mode analyze)

#### 15. Monitoring & logging
- Add Prometheus metrics endpoint
- Structured logging (pino)
- Health check enhancements

## Deployment Checklist

### Pre-deployment (One-time)
- [ ] GitHub repo created with 4 Secrets:
  - NAS_HOST - NAS IP/hostname
  - NAS_USER - SSH username
  - NAS_SSH_KEY - Private key for SSH
  - NAS_PATH - Deployment path on NAS (e.g. /volume1/docker/courseware-platform)
- [ ] NAS: SSH public key added to ~/.ssh/authorized_keys
- [ ] Domain DNS: courseware.domain.com -> NAS public IP
- [ ] Lucky reverse proxy configured with lucky-rule.json
- [ ] SSL certificates in place (Let's Encrypt or manual)

### First Deployment
```bash
# 1. Push to GitHub (triggers CI)
git push origin main

# 2. On NAS (after CI completes)
cd /volume1/docker/courseware-platform
docker compose pull
docker compose up -d

# 3. Initialize database
docker compose exec teacher-api npx prisma migrate deploy

# 4. Create admin account
docker compose exec teacher-api npx ts-node scripts/init-admin.ts teacher@example.com password123 "张老师" physics 11

# 5. Run migration (if HTML files available)
docker compose exec teacher-api npx ts-node scripts/migrate-from-tongjiang.ts /source /target

# 6. Import knowledge points
docker compose exec teacher-api npx ts-node scripts/import-knowledge-points.ts

# 7. Generate offline bundles (optional)
docker compose exec teacher-api npx ts-node scripts/offline-bundle.ts physics_optics_convex_lens
```

### Verification
- [ ] https://courseware.domain.com -> console-ui (teacher console)
- [ ] https://courseware.domain.com/view/xxx -> student-viewer
- [ ] https://courseware.domain.com/api/health -> teacher-api health
- [ ] WebSocket connection works
- [ ] Teacher param change -> student sees update <100ms

## Package.json Scripts Reference

### Root (courseware-platform)
```json
{
  "scripts": {
    "build": "pnpm -r run build",
    "dev": "pnpm --filter @courseware/teacher-api run start:dev & pnpm --filter @courseware/console-ui run dev",
    "test": "pnpm -r run test",
    "lint": "pnpm -r run lint",
    "typecheck": "pnpm -r run typecheck",
    "db:generate": "pnpm --filter @courseware/teacher-api run db:generate",
    "db:migrate": "pnpm --filter @courseware/teacher-api run db:migrate",
    "db:studio": "pnpm --filter @courseware/teacher-api run db:studio"
  }
}
```

### Individual Packages
| Package | Key Scripts |
|---------|-------------|
| core | build, test, lint |
| sim-kernels | build, test |
| three-world | build |
| console-ui | dev, build, preview |
| teacher-api | start:dev, build, start:prod, db:generate, db:migrate, db:studio |
| student-viewer | dev, build, preview |
| blender-pipeline | (manual: blender --background --python scripts/*.py) |

## Development Workflow

### Local Development
```bash
# 1. Install dependencies
pnpm install

# 2. Start database
docker compose up -d db

# 3. Generate Prisma client
pnpm db:generate

# 4. Run migrations
pnpm db:migrate

# 5. Create admin
npx ts-node scripts/init-admin.ts dev@example.com devpass123 "开发老师" physics 10

# 6. Start dev servers
pnpm dev
# teacher-api: http://localhost:3001
# console-ui: http://localhost:5173
# student-viewer: http://localhost:5174 (if configured)
```

### Adding a New Knowledge Point
1. Create directory: packages/teaching-content/knowledge-points/{subject}/{chapter}/{point}/
2. Add 4 JSON files following existing templates
3. Add kernel: packages/sim-kernels/src/{subject}/{point}.ts
4. Update subject index: packages/sim-kernels/src/{subject}/index.ts
5. Generate 3D model (Blender)
6. Run import script

### Updating Simulation Logic
1. Edit kernel: packages/sim-kernels/src/{subject}/{point}.ts
2. Implement solve(), step(), observables(), validate()
3. Add unit tests
4. Build and test: pnpm --filter @courseware/sim-kernels build && pnpm --filter @courseware/sim-kernels test

## Key References

- **铜匠实验室成品站**: lab.tongjiang.app (54 门课件，单 HTML，CC BY-NC 4.0)
- **逆向方法论模板**: github.com/liangdabiao/3d-courseware (C/world/model/console 四块结构)
- **项目规范**: 本文档 + README.md (待创建) + 各包内 CLAUDE.md (如有)

## Next Immediate Actions (Recommended Order)

1. **Create packages/student-viewer/Dockerfile** (30 min)
2. **Update docker-compose.yml + lucky-rule.json** (15 min)
3. **Update .github/workflows/ci.yml for student-viewer** (30 min)
4. **Create README.md** (1-2 hours)
5. **Push to GitHub, configure Secrets, test CI** (30 min)
6. **Deploy to NAS, verify stack** (1 hour)
7. **Run migration on actual HTML files** (1-2 hours)
8. **Implement kernel logic & fill teaching content** (ongoing, weeks)

## Architecture Decisions Log

| Decision | Rationale | Date |
|----------|-----------|------|
| Monorepo (pnpm workspaces) | Shared types, atomic commits, easy refactoring | 2024-11 |
| WebRTC DataChannel + Socket.io fallback | <100ms sync, NAT traversal, reliability | 2024-11 |
| SimKernel as pure functions | Testable, WASM-portable, deterministic replay | 2024-11 |
| TextbookRef as first-class citizen | 零容错教材溯源，法务/教研核心需求 | 2024-11 |
| GHCR + NAS docker compose pull | Zero local build, reproducible, secure | 2024-11 |
| Blender Python API for models | Procedural, parametric, version-controlled | 2024-11 |
| Offline bundle as ZIP + index.html | Air-gapped classroom support | 2024-11 |

---
*Last updated: 2024-11-29*
*Session: courseware-platform development planning*
