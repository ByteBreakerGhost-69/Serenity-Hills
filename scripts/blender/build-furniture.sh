#!/usr/bin/env bash
# Furnitur villa: model CC0 Poly Haven (reference-assets/cc0/polyhaven/models, tidak di-commit) + model skrip → GLB terkompresi.
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
"$BLENDER" -b --factory-startup -P scripts/blender/build_furniture.py -- reference-assets/cc0/polyhaven/models public/models/furniture/raw.glb | grep "\[furniture\]"
npx --yes @gltf-transform/cli@4.5.1 optimize public/models/furniture/raw.glb public/models/furniture/furniture.glb \
  --compress meshopt --texture-compress webp --texture-size 512 --simplify false --join false --flatten false --palette false --instance false | tail -1
