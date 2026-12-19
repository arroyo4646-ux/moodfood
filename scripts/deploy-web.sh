#!/bin/bash
# Exporta la app a web y la publica en GitHub Pages (rama gh-pages, sin historial).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REMOTE="$(git remote get-url origin)"
OUT="$(mktemp -d)"
DEPLOY="$(mktemp -d)"

echo "▶ Exportando web…"
npx expo export -p web --output-dir "$OUT" --clear

cp -r "$OUT"/. "$DEPLOY"/
# Fallback SPA para rutas profundas (/moodfood/home, etc.)
cp "$DEPLOY/index.html" "$DEPLOY/404.html"
touch "$DEPLOY/.nojekyll"

cd "$DEPLOY"
git init -q -b gh-pages
git remote add origin "$REMOTE"
git add -A
git -c user.name="arroyo4646-ux" -c user.email="370877219+arroyo4646-ux@users.noreply.github.com" \
  commit -q -m "Deploy web (Moodfood)"
git push -q origin gh-pages --force
echo "✔ Publicado en https://arroyo4646-ux.github.io/moodfood/"
