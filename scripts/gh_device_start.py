#!/usr/bin/env python3
"""Запуск GitHub device flow: получает код для пользователя."""
import json
import os
import urllib.parse
import urllib.request

CLIENT_ID = "178c6fc778ccc68e1d6a"  # публичный client_id официального GitHub CLI
STATE_PATH = "/home/z/my-project/download/.gh-device.json"

data = urllib.parse.urlencode({"client_id": CLIENT_ID, "scope": "repo"}).encode()
req = urllib.request.Request(
    "https://github.com/login/device/code",
    data=data,
    headers={"Accept": "application/json"},
)
resp = json.load(urllib.request.urlopen(req, timeout=30))

state = {
    "device_code": resp["device_code"],
    "interval": max(int(resp.get("interval", 5)), 1),
    "expires_in": int(resp["expires_in"]),
}
with open(STATE_PATH, "w") as f:
    json.dump(state, f)
os.chmod(STATE_PATH, 0o600)

print("USER_CODE=" + resp["user_code"])
print("VERIFICATION_URI=" + resp.get("verification_uri", "https://github.com/login/device"))
print("EXPIRES_IN=" + str(resp["expires_in"]))
