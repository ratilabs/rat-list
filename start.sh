#!/usr/bin/env bash

cd "$(dirname "$0")" || exit 1

echo "Starting RatList backend..."
(cd backend && exec node server.js) &
BACKEND_PID=$!

trap 'kill "$BACKEND_PID" 2>/dev/null' EXIT

echo "Starting RatList frontend..."
cd frontend || exit 1
npm run dev
