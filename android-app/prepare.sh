#!/usr/bin/env bash
# Builds the Capacitor Android project for Mahalla from the demo web build.
# Run from android-app/ after: pnpm --filter @workspace/mahalla run build:artifact
# Optional env: VERSION_CODE (whole number), VERSION_NAME (text).
set -euo pipefail
cd "$(dirname "$0")"

WEB="../artifacts/mahalla/dist/artifact"
ICON="../artifacts/mahalla/public/icon-512.png"
BG="#FAF9F5"

[ -f "$WEB/index.html" ] || { echo "No web build at $WEB. Run build:artifact first." >&2; exit 1; }

# 1. Fresh copy of the web build. The demo build answers /api/* in the app
#    itself (localStorage), so the APK works without a server.
rm -rf www && cp -R "$WEB" www

# 2. Native project. It is generated, not committed, so a new Capacitor
#    version only needs a package.json bump.
[ -d android ] || npx cap add android

# 3. Version shown on the phone and used for upgrades.
GRADLE=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${VERSION_CODE:-1}/" "$GRADLE"
sed -i -E "s/versionName \"[^\"]*\"/versionName \"${VERSION_NAME:-1.0}\"/" "$GRADLE"

# 4. Launcher icon and splash from the web app's icon, in place of Capacitor's.
if command -v magick >/dev/null; then IM="magick"; IDF="magick identify"
elif command -v convert >/dev/null; then IM="convert"; IDF="identify"
else IM=""; fi
if [ -n "$IM" ]; then
  RES=android/app/src/main/res
  rm -rf "$RES/mipmap-anydpi-v26"
  for pair in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
    d=${pair%%:*}; s=${pair##*:}
    for f in ic_launcher.png ic_launcher_round.png; do
      [ -f "$RES/mipmap-$d/$f" ] && $IM "$ICON" -resize "${s}x${s}" "$RES/mipmap-$d/$f"
    done
  done
  find "$RES" -name splash.png | while read -r f; do
    wh=$($IDF -format '%w %h' "$f"); w=${wh% *}; h=${wh#* }
    m=$(( (w < h ? w : h) / 3 ))
    $IM -size "${w}x${h}" "xc:$BG" \( "$ICON" -resize "${m}x${m}" \) -gravity center -composite "$f"
  done
else
  echo "ImageMagick not found: keeping Capacitor's default icon and splash." >&2
fi

# 5. Copy the web build into the native project.
npx cap sync android
