#!/usr/bin/env python3
"""Проверяет публикацию репозитория: метаданные, файлы, коммиты."""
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


def get(path):
    req = urllib.request.Request(API + path, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


repo = get("/repos/" + REPO)
print("full_name=" + repo["full_name"])
print("html_url=" + repo["html_url"])
print("default_branch=" + repo["default_branch"])
print("size_kb=" + str(repo["size"]))

# файлы в HEAD на GitHub
gh_files = set()
tree = get("/repos/" + REPO + "/git/trees/main?recursive=1")
for item in tree.get("tree", []):
    if item["type"] == "blob":
        gh_files.add(item["path"])

# локальные отслеживаемые файлы
import subprocess
local = set(subprocess.run(
    ["git", "-C", "/home/z/my-project", "ls-files"],
    capture_output=True, text=True, check=True).stdout.split())

missing = sorted(local - gh_files)
extra = sorted(gh_files - local)
print("local_tracked=" + str(len(local)))
print("github_files=" + str(len(gh_files)))
print("missing_on_github=" + (",".join(missing) if missing else "NONE"))
print("extra_on_github=" + (",".join(extra) if extra else "NONE"))

commits = get("/repos/" + REPO + "/commits?per_page=10")
print("commit_count_shown=" + str(len(commits)))
for c in commits:
    print("commit: " + c["sha"][:7] + " " + c["commit"]["message"].splitlines()[0])
