#!/usr/bin/env bash
# Bangunan kawasan ilustratif (tanpa aset eksternal) → GLB terkompresi.
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
"$BLENDER" -b --factory-startup -P scripts/blender/build_estate_buildings.py -- public/models/estate/raw.glb | grep "\[estate\]"
npx --yes @gltf-transform/cli@4.5.1 optimize public/models/estate/raw.glb public/models/estate/buildings.glb \
  --compress meshopt --simplify false --join false --flatten false --palette false --instance false | tail -1
