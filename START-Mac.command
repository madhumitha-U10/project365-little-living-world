#!/bin/bash
cd "$(dirname "$0")" || exit 1
fail() { echo; echo "Something went wrong. Take a screenshot of this window."; read -r -p "Press Enter to close."; exit 1; }
if [ ! -f node_modules/.installed ]; then
  echo "First-time setup. This takes a few minutes..."
  npm install || fail
  touch node_modules/.installed
fi
echo "Starting Project 365. Keep this window open while you use it."
npm run dev -- --port 8080 --open || fail
