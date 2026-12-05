#!/bin/sh
# One-shot NAS bootstrap: push schema -> (optional) create admin -> import knowledge points.
# Idempotent: safe to re-run. Uses tsx (root devDependency) to run the repo scripts.
set -e
echo "==> [1/3] Pushing Prisma schema to the database..."
pnpm --filter @courseware/db exec prisma db push --accept-data-loss --skip-generate

if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  echo "==> [2/3] Creating/updating admin account ${ADMIN_EMAIL}..."
  pnpm run init:admin "${ADMIN_EMAIL}" "${ADMIN_PASSWORD}" "${ADMIN_NAME:-管理员}" "${ADMIN_SUBJECT:-}" "${ADMIN_GRADE:-}"
else
  echo "==> [2/3] Skipping admin creation (ADMIN_EMAIL / ADMIN_PASSWORD not set)."
fi

echo "==> [3/3] Importing knowledge points (229)..."
pnpm run import:knowledge

echo "==> Init complete."
