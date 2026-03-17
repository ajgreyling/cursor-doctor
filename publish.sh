#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "Bumping version (patch)..."
npm version patch --no-git-tag-version
echo "Building..."
npm run build
echo "Publishing to npm..."
npm publish "$@"
