#!/usr/bin/env python3
"""Ожидает подтверждение пользователя (device flow) и сохраняет токен в файл.

Аргумент: максимальное время ожидания в секундах (по умолчанию 540).
Коды выхода: 0 — токен получен, 1 — время вышло (ещё не подтверждено),
2 — ошибка (отказ, истечение срока и т.п.).
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

CLIENT_ID = "178c6fc778ccc68e1d6a"
STATE_PATH = "/home/z/my-project/download/.gh-device.json"
TOKEN_PATH = "/home/z/my-project/download/.github-token"

wait_sec = int(sys.argv[1]) if len(sys.argv) > 1 else 540
with open(STATE_PATH) as f:
    state = json.load(f)

interval = state["interval"]
deadline = time.time() + wait_sec

while time.time() < deadline:
    data = urllib.parse.urlencode({
        "client_id": CLIENT_ID,
        "device_code": state["device_code"],
        "grant_type": "urn:ietf:params:oauth:grant-type:device_code",
    }).encode()
    req = urllib.request.Request(
        "https://github.com/login/oauth/access_token",
        data=data,
        headers={"Accept": "application/json"},
    )
    try:
        resp = json.load(urllib.request.urlopen(req, timeout=30))
    except Exception as e:
        print("network_error=" + str(e))
        time.sleep(interval)
        continue

    err = resp.get("error")
    if err == "authorization_pending":
        time.sleep(interval)
        continue
    if err == "slow_down":
        interval += 5
        time.sleep(interval)
        continue
    if err:
        print("STATUS=" + err)
        sys.exit(2)

    token = resp.get("access_token")
    if token:
        with open(TOKEN_PATH, "w") as f:
            f.write(token)
        os.chmod(TOKEN_PATH, 0o600)
        print("STATUS=OK")
        sys.exit(0)

print("STATUS=PENDING")
sys.exit(1)
