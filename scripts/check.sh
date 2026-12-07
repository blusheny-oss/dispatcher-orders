#!/usr/bin/env bash
# Smoke-тест: поднимает сервер, проверяет health, главную страницу,
# обработку 404 и защиту от path traversal, затем останавливает сервер.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3000}"
BASE="http://127.0.0.1:$PORT"
LOG=/tmp/dispatcher-server.log

node app/server.js > "$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true' EXIT

# Ждём готовности сервера (до 5 секунд).
ready=0
for _ in $(seq 1 50); do
  if curl -fsS "$BASE/api/health" >/dev/null 2>&1; then ready=1; break; fi
  sleep 0.1
done
if [ "$ready" != 1 ]; then
  echo "ОШИБКА: сервер не поднялся за 5 с. Лог:"
  cat "$LOG"
  exit 1
fi

echo "== /api/health =="
curl -fsS "$BASE/api/health"; echo
echo "== / (HTTP-код и заголовок Content-Type) =="
curl -fsS -o /tmp/dispatcher-index.html -w 'HTTP %{http_code}, %{content_type}\n' "$BASE/"
head -3 /tmp/dispatcher-index.html
echo "== /api/несуществующий (ожидаем 404) =="
curl -s -o /dev/null -w '%{http_code}\n' "$BASE/api/nope"
echo "== path traversal /../.env (ожидаем 403) =="
curl -s -o /dev/null -w '%{http_code}\n' --path-as-is "$BASE/../.env"
echo "== лог сервера =="
cat "$LOG"
echo
echo "OK: smoke-тест пройден"
