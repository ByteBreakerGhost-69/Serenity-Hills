"use client";

import { EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

/**
 * Pasca-proses khusus preset Tinggi: oklusi ambien layar (N8AO, setengah resolusi) → SMAA → tone mapping.
 * EffectComposer mematikan tone mapping renderer selama aktif, jadi tone mapping (Neutral, sama dengan
 * preset lain) diterapkan sekali di akhir rantai.
 */
export function PostFX() {
  return (
    <EffectComposer multisampling={0}>
      <N8AO halfRes quality="performance" aoRadius={1.6} distanceFalloff={0.8} intensity={2.2} color="#1c1a16" />
      <SMAA />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  );
}
