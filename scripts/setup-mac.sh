#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v brew >/dev/null || { echo 'Install Homebrew first: https://brew.sh'; exit 1; }
brew install node@22 ollama exiftool ffmpeg cmake python@3.11
export PATH="$(brew --prefix node@22)/bin:$PATH"
npm install
npm run build
mkdir -p data
if command -v swiftc >/dev/null; then swiftc scripts/ocr.swift -o data/ocr || echo 'OCR compiler unavailable; vision OCR still works.'; fi
if [[ "${ENABLE_FACES:-1}" == 1 ]]; then
  "$(brew --prefix python@3.11)/bin/python3.11" -m venv .venv
  .venv/bin/pip install --upgrade pip
  .venv/bin/pip install face_recognition || echo 'Face dependency installation failed. See README.'
fi
if ! curl -fsS http://127.0.0.1:11434/api/tags >/dev/null; then brew services start ollama; fi
echo 'Run ollama pull qwen3-vl:4b once Ollama is running, then ./scripts/start-mac.sh.'
