#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
EXPECTED_NPM_USER="${NPM_USERNAME:-ajgreyling}"
CURRENT_NPM_USER="$(npm whoami 2>/dev/null || true)"

if [ -z "$CURRENT_NPM_USER" ]; then
  echo "Not logged in to npm. Run: npm login"
  exit 1
fi

if [ "$CURRENT_NPM_USER" != "$EXPECTED_NPM_USER" ]; then
  echo "Logged in as '$CURRENT_NPM_USER', expected '$EXPECTED_NPM_USER'."
  echo "Use: npm login --registry https://registry.npmjs.org/"
  exit 1
fi

echo "Bumping version (patch)..."
npm version patch --no-git-tag-version
echo "Building..."
npm run build
echo "Publishing to npm..."
npm publish --registry https://registry.npmjs.org/ --access public "$@"
