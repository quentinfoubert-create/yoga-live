#!/usr/bin/env bash
# Ajustements du projet Android généré par Capacitor : caméra, icône, version.
set -euo pipefail
cd "$(dirname "$0")/android"
MAN=app/src/main/AndroidManifest.xml
grep -q 'android.permission.CAMERA' $MAN || sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-permission android:name="android.permission.WAKE_LOCK" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />#' $MAN
grep -q 'android.permission.CAMERA' $MAN
# écran allumé et rotation libre (portrait et paysage)
sed -i 's#android:name=".MainActivity"#android:name=".MainActivity"\n            android:screenOrientation="fullSensor"#' $MAN
# icônes
command -v convert >/dev/null || sudo apt-get install -y -q imagemagick
ICON=../www/icons/icon-512.png
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  n=${d%%:*}; s=${d##*:}; dir=app/src/main/res/mipmap-$n
  for f in ic_launcher.png ic_launcher_round.png; do convert "$ICON" -resize ${s}x${s} "$dir/$f"; done
  fs=$((s*9/4)); convert ../www/icons/icon-maskable-512.png -resize ${fs}x${fs} "$dir/ic_launcher_foreground.png"
done
f=app/src/main/res/values/ic_launcher_background.xml; [ -f $f ] && sed -i "s#<color name=\"ic_launcher_background\">[^<]*<#<color name=\"ic_launcher_background\">\#122428<#" $f || true
# numéro de version = numéro de compilation
VC=${VERSION_CODE:-1}
sed -i "s/versionCode [0-9]*/versionCode $VC/; s/versionName \"[^\"]*\"/versionName \"1.$VC\"/" app/build.gradle
grep -n "versionCode\|versionName" app/build.gradle
