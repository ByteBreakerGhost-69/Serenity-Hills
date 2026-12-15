#!/usr/bin/env bash
# Membangun ulang villa GLB: data ruang → Blender headless → kompresi meshopt.
# Pemakaian (Git Bash): bash scripts/blender/build.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
node scripts/blender/export-rooms.mjs
"$BLENDER" -b --factory-startup -P scripts/blender/build_villa.py -- public/models/villa/villa-raw.glb | grep "\[build_villa\]"
npx --yes @gltf-transform/cli@4.5.1 meshopt public/models/villa/villa-raw.glb public/models/villa/villa.glb | tail -1
