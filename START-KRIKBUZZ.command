#!/bin/bash
set -e
cd "$(dirname "$0")"
echo "=========================================="
echo "        KRIKBUZZ LIVE - FIRST SETUP       "
echo "=========================================="
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install Node.js, then open this file again."
  read -r -p "Press Return to close..."
  exit 1
fi
if [ ! -f .env ]; then
  cp .env.example .env
fi
if grep -q 'replace_with_your_' .env; then
  echo "Your API keys are not configured yet."
  echo "Opening the private .env file. Replace the two placeholder values with your NEW keys."
  echo "Do not share this file or upload it to GitHub."
  open -a TextEdit .env || true
  echo "Save .env in TextEdit, then return here."
  read -r -p "Press Return after saving your API keys..."
fi
echo "Installing project packages (first run may take a few minutes)..."
npm install
npm --prefix client install
echo "Starting Krikbuzz Live... Keep this Terminal window open."
(sleep 4; open http://localhost:5173) >/dev/null 2>&1 &
npm run dev
