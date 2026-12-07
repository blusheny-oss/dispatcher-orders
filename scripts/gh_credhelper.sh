#!/bin/sh
# Git credential helper: отдаёт токен из файла, не раскрывая его в командной строке.
echo "username=x-access-token"
echo "password=$(cat /home/z/my-project/download/.github-token)"
