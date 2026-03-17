#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "Building..."
npm run build
echo "Publishing to npm..."
npm publish "$@"
