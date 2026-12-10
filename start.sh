#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "$0")"

python_command=${PYTHON:-python3}
if ! command -v "$python_command" >/dev/null; then
    printf 'Установите Python или укажите команду запуска через PYTHON.\n' >&2
    exit 1
fi
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
    printf 'Установите Node.js 24 LTS вместе с npm.\n' >&2
    exit 1
fi

python_bin=.venv/bin/python
if [[ -f .venv/Scripts/python.exe ]]; then
    python_bin=.venv/Scripts/python.exe
fi
if [[ ! -x "$python_bin" ]]; then
    "$python_command" -m venv .venv
    if [[ -f .venv/Scripts/python.exe ]]; then
        python_bin=.venv/Scripts/python.exe
    fi
fi

if [[ ${TAROT_AI_MODE:-} == kimi ]]; then
    : "${TAROT_AI_API_KEY:?Задайте TAROT_AI_API_KEY для режима Kimi.}"
    export TAROT_AI_URL=${TAROT_AI_URL:-https://api.moonshot.ai/v1/chat/completions}
fi

"$python_bin" -m pip install -r requirements.txt
npm --prefix frontend ci --no-audit --no-fund

export DJANGO_SECRET_KEY=${DJANGO_SECRET_KEY:-$("$python_bin" -c 'from secrets import token_urlsafe; print(token_urlsafe(48))')}
"$python_bin" manage.py migrate --noinput
"$python_bin" manage.py shell --verbosity 0 -c '
from django.core.management import call_command
from tarot.models import Card

if not Card.objects.exists():
    call_command("loaddata", "cards")
'

stop_servers() {
    for pid in "${django_pid:-}" "${vite_pid:-}"; do
        if [[ -n "$pid" ]]; then
            kill "$pid" 2>/dev/null || true
        fi
    done
}
trap stop_servers EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

"$python_bin" manage.py runserver 127.0.0.1:8000 --noreload &
django_pid=$!
(
    cd frontend
    exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort
) &
vite_pid=$!

printf 'Откройте http://127.0.0.1:5173. Для остановки нажмите Ctrl+C.\n'
while kill -0 "$django_pid" 2>/dev/null && kill -0 "$vite_pid" 2>/dev/null; do
    sleep 1
done
if ! kill -0 "$django_pid" 2>/dev/null; then
    wait "$django_pid"
else
    wait "$vite_pid"
fi
