#!/usr/bin/env bash
# Запуск сервера «Диспетчер заявок».
set -euo pipefail
cd "$(dirname "$0")/.."
exec node app/server.js
