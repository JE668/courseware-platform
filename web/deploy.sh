#!/usr/bin/env bash
# 一键部署到 Vercel（本地）。首次会问 Project/Scope/确认。
set -euo pipefail
cd "$(dirname "$0")"
echo "==> 安装依赖 + 构建"
npm install
npm run build
echo "==> 部署到 Vercel（--prod）"
npx vercel --prod "$@"
echo "==> 完成，Vercel 会打印访问 URL。"