#!/usr/bin/env bash
# Vegetasi realistis: model CC0 Poly Haven (reference-assets/cc0/polyhaven/models, tidak di-commit) → Blender → satu GLB terkompresi.
# Pemakaian (Git Bash): bash scripts/blender/build-vegetation.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
RAW=public/models/vegetation/raw
rm -rf "$RAW"
"$BLENDER" -b --factory-startup -P scripts/blender/build_vegetation.py -- reference-assets/cc0/polyhaven/models "$RAW" | grep "\[vegetation\]"
npx --yes @gltf-transform/cli@4.5.1 merge "$RAW"/{tree_a,tree_b,palm,shrub}_lod{0,1,2}.glb "$RAW/merged.glb" --merge-scenes > /dev/null
npx --yes @gltf-transform/cli@4.5.1 optimize "$RAW/merged.glb" public/models/vegetation/vegetation.glb \
  --compress meshopt --texture-compress webp --texture-size 512 --simplify false --join false --flatten false --palette false --instance false | tail -1
