#!/bin/bash
# Membuat app/kuis-live.apk tanpa Gradle.
# SDK = folder Android SDK (build-tools dan platforms), KUNCI = berkas keystore, SANDI = kata sandinya. Kunci tidak disimpan di repo.
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$SDK"/build-tools/* | sort -V | tail -1); JAR=$(ls "$SDK"/platforms/*/android.jar | sort -V | tail -1); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
"$BT/aapt2" compile --dir res -o "$T/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A assets -o "$T/a.apk" "$T/res.zip"
mkdir "$T/kelas"; javac -nowarn --release 11 -cp "$JAR" -d "$T/kelas" $(find src -name '*.java')
"$BT/d8" --release --min-api 29 --lib "$JAR" --output "$T" $(find "$T/kelas" -name '*.class')
(cd "$T" && zip -q a.apk classes.dex)
"$BT/zipalign" -f 4 "$T/a.apk" "$T/b.apk"
"$BT/apksigner" sign --ks "$KUNCI" --ks-pass env:SANDI --out ../app/kuis-live.apk "$T/b.apk"
rm -f ../app/kuis-live.apk.idsig; "$BT/apksigner" verify --print-certs ../app/kuis-live.apk | head -2; ls -l ../app/kuis-live.apk
