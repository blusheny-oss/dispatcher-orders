#!/usr/bin/env python3
"""Включает GitHub Pages (источник: ветка gh-pages / root) и печатает статус."""
import json
import sys
import urllib.error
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


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except Exception:
            return e.code, {}


# возможно, Pages уже включён
status, page = call("GET", "/repos/" + REPO + "/pages")
if status == 200:
    print("PAGES_ALREADY_ON")
else:
    status, page = call("POST", "/repos/" + REPO + "/pages", {
        "source": {"branch": "gh-pages", "path": "/"},
    })
    if status not in (201, 202):
        print("ERROR=" + str(status) + " " + json.dumps(page)[:300])
        sys.exit(1)
    print("PAGES_ENABLED")

print("html_url=" + page.get("html_url", "https://blusheny-oss.github.io/dispatcher-orders/"))
print("status=" + str(page.get("status", "?")))
