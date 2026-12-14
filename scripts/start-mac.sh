#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$(brew --prefix node@22)/bin:$PATH"
export OLLAMA_MODEL="${OLLAMA_MODEL:-qwen3-vl:4b}"
if [[ -x .venv/bin/python ]] && .venv/bin/python -c 'import face_recognition' >/dev/null 2>&1; then export FACE_PYTHON="$PWD/.venv/bin/python"; fi
if [[ -x data/ocr ]]; then export OCR_BIN="$PWD/data/ocr"; fi
npm start
