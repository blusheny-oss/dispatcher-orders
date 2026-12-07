#!/usr/bin/env python3
"""Финал: темы репозиторию, проверка ссылки на скачивание ZIP."""
import json
import urllib.request

TOKEN_PATH = "/home/z/my-project/download/.github-token"
API = "https://api.github.com"
REPO = "blusheny-oss/dispatcher-orders"

with open(TOKEN_PATH) as f:
    token = f.read().strip()
headers = {
    "Authorization": "token " + token,
    "Accept": "application/vnd.github+json",
    "User-Agent": "sandbox-publisher",
}

# 1) темы репозитория
body = json.dumps({"names": ["react", "typescript", "vite", "tailwindcss",
                             "mvp", "request-management"]}).encode()
req = urllib.request.Request(API + "/repos/" + REPO + "/topics",
                             data=body, headers=headers, method="PUT")
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        print("topics=" + ",".join(json.load(r).get("names", [])))
except Exception as e:
    print("topics_error=" + str(e)[:120])

# 2) ссылка на скачивание ZIP (без токена, как видит её любой пользователь)
url = "https://github.com/" + REPO + "/archive/refs/heads/main.zip"
req2 = urllib.request.Request(url, method="HEAD",
                              headers={"User-Agent": "sandbox-publisher"})
try:
    with urllib.request.urlopen(req2, timeout=30) as r:
        print("zip_link_status=" + str(r.status))
        print("zip_link=" + url)
except Exception as e:
    print("zip_link_error=" + str(e)[:120])
