#!/usr/bin/env bash
# From examples/portable. For emulator testing only. No signing material.
set -eu
: "${ANDROID_JAR:?Path to android.jar (API 34)}"
: "${BUILD_TOOLS:?Path to the SDK build-tools directory}"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/classes" "$out/dex"
javac -source 8 -target 8 -cp "$ANDROID_JAR" -d "$out/classes" android/ProbeActivity.java
"$BUILD_TOOLS/aapt2" link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A android/assets -o "$out/probe.apk"
"$BUILD_TOOLS/d8" --lib "$ANDROID_JAR" --min-api 26 --output "$out/dex" "$out"/classes/org/blueprint/modular/probe/*.class
(cd "$out/dex" && zip -q "$out/probe.apk" classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 "$out/probe.apk" probe-unsigned.apk
