#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
out="ThreeDim Studio.app"
target="$work/$out/Contents"
mkdir -p "$target/MacOS" "$target/Resources"
swiftc -swift-version 5 -O -framework AppKit -framework WebKit desktop/main.swift -o "$target/MacOS/ThreeDim"
icons="$work/Studio.iconset"
mkdir "$icons"
node desktop/icon.ts "$work/icon.png"
for size in 16 32 128 256 512; do
  for scale in 1 2; do
    px=$((size * scale))
    suffix=""
    if [ "$scale" = 2 ]; then suffix="@2x"; fi
    sips -z "$px" "$px" "$work/icon.png" --out "$icons/icon_${size}x${size}${suffix}.png" >/dev/null
  done
done
iconutil -c icns "$icons" -o "$target/Resources/Studio.icns"
plist="$target/Info.plist"
plutil -create xml1 "$plist"
plutil -insert CFBundleIdentifier -string local.threedim.studio "$plist"
plutil -insert CFBundleName -string "ThreeDim Studio" "$plist"
plutil -insert CFBundleExecutable -string ThreeDim "$plist"
plutil -insert CFBundleIconFile -string Studio "$plist"
plutil -insert CFBundlePackageType -string APPL "$plist"
plutil -insert CFBundleShortVersionString -string 0.1 "$plist"
plutil -insert CFBundleVersion -string 1 "$plist"
plutil -insert NodePath -string "$(node -p process.execPath)" "$plist"
plutil -insert NSAppTransportSecurity -dictionary "$plist"
plutil -insert NSAppTransportSecurity.NSAllowsLocalNetworking -bool true "$plist"
codesign --force --sign - "$work/$out"
# Atualiza apenas arquivos gerados pelo empacotador deste projeto.
mkdir -p "$out"
ditto "$work/$out" "$out"
codesign --verify "$out"
