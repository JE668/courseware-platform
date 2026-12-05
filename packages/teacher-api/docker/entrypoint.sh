#!/bin/sh
# teacher-api 启动入口：后台初始化空库（建表 → 建管理员 → 导入知识点），API 立刻启动监听。
# 设计要点：
#   1) init 在后台跑，exec node 让 API 立即监听 → healthcheck（/api/health）秒过，gateway 不会被卡。
#   2) init 任何一步失败只打告警、绝不 crash 容器（不 set -e），保证服务可用。
#   3) 检测 SQL 用单引号 'teacher'，避免 sh 把 $$ 当 PID 展开导致永远误判。
#   4) 幂等：初始化过则跳过，不重复导数据/覆盖账号。
echo "[teacher-api] DATABASE_URL=${DATABASE_URL:+<已设置>}"

# 后台执行初始化，避免阻塞 API 启动
(
  # --- 检测是否需要初始化（teacher 表存在且非空 = 已初始化）---
  NEEDS_INIT=$(node -e '
    const { PrismaClient } = require("@prisma/client");
    const p = new PrismaClient();
    const t = p.$queryRawUnsafe("SELECT 1 FROM information_schema.tables WHERE table_schema=current_schema() AND table_name=\x27teacher\x27");
    t.then((rows) => rows.length ? p.teacher.count() : Promise.resolve(0))
     .then((c) => { console.log(c === 0 ? "yes" : "no"); return p.$disconnect(); })
     .catch((e) => { console.error("[init] 检测查询失败(视为空库):", e.message); console.log("yes"); return p.$disconnect(); });
  ' || echo "yes")

  if [ "$NEEDS_INIT" != "yes" ]; then
    echo "[teacher-api] 数据库已初始化，跳过建库/建号/导数据。"
    exit 0
  fi

  echo "[teacher-api] 检测到空数据库，开始后台初始化..."

  echo "[teacher-api] [1/3] 同步数据库表结构 (prisma db push)"
  pnpm exec prisma db push --schema=../db/prisma/schema.prisma --accept-data-loss --skip-generate \
    || echo "⚠️ [teacher-api] db push 失败（服务仍会启动，可稍后手动重跑）"

  # --- 建管理员：只有真的建出 teacher，才继续导入（否则 import 会因找不到 teacher 而 exit(1)）---
  created=0
  if [ -n "$ADMIN_EMAIL" ]; then
    if [ -z "$ADMIN_PASSWORD" ]; then
      ADMIN_PASSWORD=$(openssl rand -base64 18 2>/dev/null | tr -dc 'A-Za-z0-9' | cut -c1-16)
      [ -z "$ADMIN_PASSWORD" ] && ADMIN_PASSWORD=$(head -c 24 /dev/urandom | od -An -tx1 | tr -dc 'a-zA-Z0-9' | cut -c1-16)
      echo "=============================================================="
      echo "  自动生成管理员密码: $ADMIN_PASSWORD"
      echo "  账号邮箱: $ADMIN_EMAIL"
      echo "  (请立即复制保存)"
      echo "=============================================================="
    fi
    if pnpm exec tsx ../../../scripts/init-admin.ts "$ADMIN_EMAIL" "$ADMIN_PASSWORD" "${ADMIN_NAME:-管理员}"; then
      created=1
    else
      echo "⚠️ [teacher-api] 建号失败（可能已存在）。可走网页「初始化平台」页或稍后重试。"
    fi
  else
    echo "[teacher-api] 未设置 ADMIN_EMAIL，跳过建号 —— 请打开网页在「初始化平台」页创建账号。"
  fi

  # --- 导入知识点：仅在已确保存在 teacher 时执行（否则脚本会 exit(1)）---
  if [ "$created" = "1" ]; then
    echo "[teacher-api] [3/3] 导入知识点"
    pnpm exec tsx ../../../scripts/import-knowledge-points.ts \
      || echo "⚠️ [teacher-api] 导入知识点失败（服务仍可用，可稍后重跑 import:knowledge）"
  else
    echo "[teacher-api] [3/3] 跳过导入知识点（尚未有 teacher 账号）。建号后再运行一次本容器或手动 import 即可。"
  fi

  echo "[teacher-api] 初始化流程结束。"
) > /tmp/init.log 2>&1 &

echo "[teacher-api] 初始化已在后台进行(日志 /tmp/init.log)，启动 API 服务..."
exec "$@"
