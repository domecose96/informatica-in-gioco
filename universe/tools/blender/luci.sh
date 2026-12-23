#!/bin/sh
# Trasforma la mappa delle luci calcolata da Blender nei due file letti dal browser. Serve ImageMagick (magick).
cd "$(dirname "$0")/../../modelli" || exit 1
for l in 4096 2048; do
  magick _luci.png -resize ${l}x${l} -quality 84 -define webp:method=6 _l.webp
  { printf '/* Generato da tools/blender/luci.sh */\nwindow.UNIVERSE_LUCI="'; base64 -i _l.webp | tr -d '\n'; printf '";\n'; } > luci-$l.js
done
rm -f _l.webp _luci.png _luci.npy; ls -la luci-*.js
