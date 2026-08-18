#!/usr/bin/env bash
set -e

if grep -qE '^FIRESTORE_EMULATOR_HOST=' .env.local .env 2>/dev/null; then
  npm run --silent seed:dev-user
fi

exec next dev
