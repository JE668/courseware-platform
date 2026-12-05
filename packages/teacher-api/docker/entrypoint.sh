#!/bin/sh
# teacher-api 启动入口：库为空时自动初始化（建表 → 建管理员 → 导入知识点），再启动 API。
# 幂等：已初始化过则跳过，不会重复导入或覆盖账号。仅首次需要 ADMIN_* 环境变量或走浏览器首次设置页。
set -e

echo "[teacher-api] 数据库: ${DATABASE_URL:-<未设置>}"

# 1) 检测数据库是否已初始化（teacher 表是否存在且非空）
NEEDS_INIT=$(node -e '
  const { PrismaClient } = require("@prisma/client");
  const p = new PrismaClient();
  p.$queryRawUnsafe("SELECT 1 FROM information_schema.tables WHERE table_schema=current_schema() AND table_name=$$teacher$$")
    .then((t) => t.length ? p.teacher.count() : Promise.resolve(0))
    .then((c) => { console.log(c === 0 ? "yes" : "no"); })
    .catch(() => { console.log("no"); })
    .finally(() => p.$disconnect());
' 2>/dev/null || echo "no")

if [ "$NEEDS_INIT" = "yes" ]; then
  echo "[teacher-api] 检测到空数据库，开始初始化..."

  echo "[teacher-api] [1/3] 同步数据库表结构 (prisma db push)"
  pnpm exec prisma db push --schema=../db/prisma/schema.prisma --accept-data-loss --skip-generate

  echo "[teacher-api] [2/3] 创建初始管理员"
  if [ -n "$ADMIN_EMAIL" ]; then
    if [ -z "$ADMIN_PASSWORD" ]; then
      # 未设密码：自动生成强密码并打印到日志
      ADMIN_PASSWORD=$(openssl rand -base64 18 2>/dev/null | tr -dc 'A-Za-z0-9' | cut -c1-16 || echo "")
      if [ -z "$ADMIN_PASSWORD" ]; then
        ADMIN_PASSWORD=$(head -c 24 /dev/urandom | od -An -tx1 | tr -dc 'a-zA-Z0-9' | cut -c1-16)
      fi
      echo "=============================================================="
      echo "  自动生成管理员密码: $ADMIN_PASSWORD"
      echo "  账号邮箱: $ADMIN_EMAIL"
      echo "  (请从本行上方复制密码，妥善保存)"
      echo "=============================================================="
    fi
    pnpm exec tsx ../../../scripts/init-admin.ts "$ADMIN_EMAIL" "$ADMIN_PASSWORD" "${ADMIN_NAME:-管理员}"
  else
    echo "[teacher-api]   未设置 ADMIN_EMAIL，跳过建号 —— 请打开网页在「初始化平台」页创建账号。"
  fi

  echo "[teacher-api] [3/3] 导入知识点"
  pnpm exec tsx ../../../scripts/import-knowledge-points.ts
  echo "[teacher-api] 初始化完成。"
else
  echo "[teacher-api] 数据库已初始化，跳过建库/建号/导数据。"
fi

echo "[teacher-api] 启动 API 服务..."
exec "$@"
