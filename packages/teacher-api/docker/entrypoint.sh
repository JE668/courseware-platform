#!/bin/sh
# teacher-api 启动入口：首次启动时初始化空库（建表 → 建管理员 → 导入知识点），API 随后启动监听。
#
# 关键设计：
#   1) 本脚本以 root 运行：prisma db push 需要写 node_modules(@prisma/engines)，非 root 会
#      "Can't write to ... please make sure you install prisma with the right permissions"。
#      所有初始化完成后，再用 su-exec 降权为 nestjs 运行真正的 API 进程。
#   2) 初始化日志直接打到主 stdout（进 docker logs），不再藏进 /tmp/init.log。
#   3) 幂等：检测到 teacher 表已存在且非空则跳过，不重复建库/建号/导数据。
#   4) 检测 SQL 用 lower(table_name)，兼容 Prisma 默认建出的 "Teacher"（大写）表名。

echo "[teacher-api] DATABASE_URL=${DATABASE_URL:+<已设置>}"
echo "[teacher-api] 检查数据库是否需要初始化..."

NEEDS_INIT=$(node -e '
  const { PrismaClient } = require("@prisma/client");
  const p = new PrismaClient();
  const t = p.$queryRawUnsafe("SELECT 1 FROM information_schema.tables WHERE table_schema=current_schema() AND lower(table_name)=\x27teacher\x27");
  t.then((rows) => rows.length ? p.teacher.count() : Promise.resolve(0))
   .then((c) => { console.log(c === 0 ? "yes" : "no"); return p.$disconnect(); })
   .catch((e) => { console.error("[init] 检测查询失败(视为空库):", e.message); console.log("yes"); return p.$disconnect(); });
' || echo "yes")

if [ "$NEEDS_INIT" != "yes" ]; then
  echo "[teacher-api] 数据库已初始化，跳过建库/建号/导数据。"
  exec su-exec nestjs "$@"
fi

echo "[teacher-api] 检测到空数据库，开始初始化..."

echo "[teacher-api] [1/3] 同步数据库表结构 (prisma db push)"
dbpush_ok=0
for i in 1 2 3; do
  if pnpm exec prisma db push --schema=../db/prisma/schema.prisma --accept-data-loss --skip-generate; then
    dbpush_ok=1
    break
  fi
  echo "⚠️ [teacher-api] db push 第 ${i} 次失败，${i}/3 重试..."
  sleep 3
done
if [ "$dbpush_ok" != "1" ]; then
  echo "❌ [teacher-api] db push 三次均失败。请检查 DATABASE_URL / 数据库可写性后重跑容器。"
fi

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

  # --- 导入课件：把 229 个模板灌进 Courseware 表（挂到刚建的账号），主控台立刻有卡片 ---
  echo "[teacher-api] [4/4] 导入示例课件 (seed-courseware)"
  node ../../../scripts/seed-courseware.js \
    || echo "⚠️ [teacher-api] 导入课件失败（不影响服务，可稍后手动重跑）"
else
  echo "[teacher-api] [3/3] 跳过导入知识点（尚未有 teacher 账号）。建号后再运行一次本容器或手动 import 即可。"
fi

echo "[teacher-api] 初始化流程结束，以 nestjs 用户启动 API 服务..."
exec su-exec nestjs "$@"
