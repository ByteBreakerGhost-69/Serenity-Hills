#!/usr/bin/env bash
# Membangun ulang villa GLB: data ruang → Blender headless → kompresi meshopt.
# Pemakaian (Git Bash): bash scripts/blender/build.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
node scripts/blender/export-rooms.mjs
# VILLA_AO: bake ambient occlusion (Cycles CPU, beberapa menit) ke atlas PNG mentah, lalu WebP untuk web.
VILLA_AO="${VILLA_AO:-public/models/villa/villa-ao-raw.png}" \
  "$BLENDER" -b --factory-startup -P scripts/blender/build_villa.py -- public/models/villa/villa-raw.glb | grep "\[build_villa\]\|Error"
node -e 'require("sharp")("public/models/villa/villa-ao-raw.png").blur(0.8).grayscale().webp({quality:82}).toFile("public/models/villa/villa-ao.webp").then(i=>console.log("[ao] villa-ao.webp",Math.round(i.size/1024)+"KB"))'
npx --yes @gltf-transform/cli@4.5.1 meshopt public/models/villa/villa-raw.glb public/models/villa/villa.glb | tail -1
