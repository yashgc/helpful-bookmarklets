#!/bin/bash
# Minifies all bookmarklet source.js files using terser
# Usage: ./minify.sh

for source in bookmarklets/*/source.js; do
  dir=$(dirname "$source")
  output="$dir/source.min.js"
  minified=$(npx --yes terser "$source" --compress --mangle)
  echo "javascript:$minified" > "$output"
  echo "Minified: $source -> $output"
done
