#!/usr/bin/env python3
"""Создаёт публичный репозиторий на GitHub через API (токен из файла)."""
import json
import sys
import urllib.error
import urllib.request

TOKEN_PATH = "/home/z/my-project/download/.github-token"
API = "https://api.github.com"

with open(TOKEN_PATH) as f:
    token = f.read().strip()

headers = {
    "Authorization": "token " + token,
    "Accept": "application/vnd.github+json",
    "User-Agent": "sandbox-publisher",
}


def api_call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except Exception:
            return e.code, {}


# 1) кто авторизован
status, user = api_call("GET", "/user")
if status != 200:
    print("ERROR=user_info " + str(status) + " " + json.dumps(user)[:300])
    sys.exit(1)
login = user.get("login", "")
print("LOGIN=" + login)

# 2) создать репозиторий (если имя занято — запасной вариант)
description = ("Диспетчер заявок — MVP: React + TypeScript + Vite + Tailwind. "
               "Дашборд, заявки, клиенты, задачи, аналитика, ИИ-имитация.")
for name in ("dispatcher-orders", "dispatcher-orders-app"):
    status, repo = api_call("POST", "/user/repos", {
        "name": name,
        "description": description,
        "private": False,
        "has_wiki": False,
        "has_projects": False,
    })
    if status == 201:
        print("REPO=" + repo["full_name"])
        print("URL=" + repo["html_url"])
        sys.exit(0)
    msg = json.dumps(repo.get("errors", repo))[:200]
    print("CREATE_" + name + "=" + str(status) + " " + msg)

print("ERROR=create_failed")
sys.exit(1)
