import * as THREE from "three";

export const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Pass B: 2D Damped Thermal Shockwave Ping-Pong FBO Simulation for Ground-Zero Footer
export const WAVE_SIM_FRAGMENT_SHADER = `
  uniform sampler2D u_prev_wave;
  uniform vec2 u_sim_res;
  uniform float u_time;
  uniform float u_plunge_x;
  uniform vec4 u_drop;
  uniform float u_stir;
  uniform vec2 u_stir_pos;
  uniform float u_impact_progress;

  varying vec2 vUv;

  void main() {
    vec2 texel = 1.0 / u_sim_res;
    vec4 centerData = texture2D(u_prev_wave, vUv);
    float c = centerData.r * 2.0 - 1.0;
    float cPrev = centerData.g * 2.0 - 1.0;

    float l = texture2D(u_prev_wave, vUv - vec2(texel.x, 0.0)).r * 2.0 - 1.0;
    float r = texture2D(u_prev_wave, vUv + vec2(texel.x, 0.0)).r * 2.0 - 1.0;
    float u = texture2D(u_prev_wave, vUv + vec2(0.0, texel.y)).r * 2.0 - 1.0;
    float d = texture2D(u_prev_wave, vUv - vec2(0.0, texel.y)).r * 2.0 - 1.0;

    float lap = (l + r + u + d) * 0.25 - c;
    float hNext = (2.0 * c - cPrev + lap * 0.42) * 0.968;

    if (u_impact_progress > 0.02) {
      float px = u_plunge_x + sin(u_time * 3.1) * 0.015;
      float py = 0.34 + cos(u_time * 2.5) * 0.012;
      vec2 dPlunge = (vUv - vec2(px, py)) * vec2(2.1, 1.0);
      float plungeDist = length(dPlunge);
      if (plungeDist < 0.065) {
        float falloff = 1.0 - plungeDist / 0.065;
        hNext += sin(u_time * 9.0 + plungeDist * 38.0) * falloff * (0.045 + u_stir * 0.06) * u_impact_progress;
      }
    }

    if (u_drop.w > 0.001) {
      vec2 dDrop = (vUv - u_drop.xy) * vec2(2.1, 1.0);
      float dropDist = length(dDrop);
      if (dropDist < u_drop.z) {
        float w = 0.5 - 0.5 * cos(3.14159 * (1.0 - dropDist / u_drop.z));
        hNext += w * u_drop.w;
      }
    }

    if (u_stir > 0.02) {
      vec2 dStir = (vUv - u_stir_pos) * vec2(2.1, 1.0);
      float sDist = length(dStir);
      if (sDist < 0.14) {
        float sw = 1.0 - sDist / 0.14;
        hNext += sin(sDist * 40.0 - u_time * 12.0) * sw * u_stir * 0.05;
      }
    }

    hNext = clamp(hNext, -0.95, 0.95);
    gl_FragColor = vec4(hNext * 0.5 + 0.5, c * 0.5 + 0.5, 0.0, 1.0);
  }
`;

// Pass C1: Deep Space Starfield + Ponytail ASCII CALIPSO 3D Sprite + Straight Scroll-Driven Ion Laser
export const UNIFIED_OCEAN_FRAGMENT_SHADER = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_dpr;
  uniform float u_scroll_y;
  uniform float u_viewport_h;
  uniform float u_doc_h;
  uniform float u_scroll_vel;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_mouse_vel;
  uniform float u_stir;
  uniform vec4 u_ripples[8];
  uniform float u_is_subpage;
  uniform sampler2D u_wave_tex;
  uniform sampler2D u_glyph_atlas;
  uniform sampler2D u_sat_tex;
  uniform float u_sat_ready;
  uniform float u_fire_charge;
  uniform float u_muzzle_burst;
  uniform float u_beam_tip_doc_y;
  uniform float u_footer_reveal;
  uniform float u_impact_progress;
  uniform float u_light_mode;
  uniform float u_sweep_mode;
  uniform vec2 u_sweep_sat_vp;
  uniform float u_sweep_cut;
  uniform float u_sweep_charge;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 2; i++) {
      v += a * vnoise(p);
      p = p * 2.03 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  float sampleVoidGlyph(float idx, vec2 cellUv) {
    vec2 safeUv = mix(vec2(0.08), vec2(0.92), cellUv);
    float u = (floor(clamp(idx, 0.0, 7.0)) + safeUv.x) / 8.0;
    return texture2D(u_glyph_atlas, vec2(u, safeUv.y)).a;
  }

  float bayer4(vec2 cell) {
    vec2 p = mod(floor(cell), 4.0);
    float x0 = mod(p.x, 2.0);
    float y0 = mod(p.y, 2.0);
    float x1 = floor(p.x * 0.5);
    float y1 = floor(p.y * 0.5);
    float bit0 = abs(x0 - y0);
    float bit1 = y0;
    float bit2 = abs(x1 - y1);
    float bit3 = y1;
    float idx = bit0 * 8.0 + bit1 * 4.0 + bit2 * 2.0 + bit3;
    return (idx + 0.5) / 16.0;
  }

  void main() {
    vec2 uv = vec2(gl_FragCoord.x / max(1.0, u_resolution.x), 1.0 - gl_FragCoord.y / max(1.0, u_resolution.y));
    float aspect = u_resolution.x / max(1.0, u_resolution.y);
    float dpr = max(1.0, u_dpr);
    float vpW = u_resolution.x / dpr;

    float pixelDocPx = u_scroll_y + uv.y * u_viewport_h;
    float distFromBottomPx = max(0.0, u_doc_h - pixelDocPx);

    float isDesktop = step(768.0, vpW);
    float subScale = mix(1.0, 0.68, u_is_subpage);

    vec3 colObsidian = mix(vec3(0.004, 0.004, 0.010), vec3(0.957, 0.961, 0.969), u_light_mode); // #010103 <-> #f4f5f7
    vec3 colIonCyan = mix(vec3(0.220, 0.741, 0.973), vec3(0.863, 0.149, 0.149), u_light_mode);  // #38bdf8 <-> #dc2626 (Laser Crimson Red)
    vec3 colIonCore = mix(vec3(0.955, 0.985, 1.000), vec3(0.600, 0.047, 0.047), u_light_mode);  // #f4faff <-> #991b1b (Ruby Core)
    vec3 colFireOrange = mix(vec3(0.976, 0.451, 0.086), vec3(0.760, 0.120, 0.080), u_light_mode); // #f97316 <-> #c21f14
    vec3 colFlashWhite = mix(vec3(1.000, 0.969, 0.929), vec3(0.059, 0.090, 0.165), u_light_mode);

    float headerGuard = smoothstep(14.0, 76.0, uv.y * u_viewport_h);

    // Document-anchored EMP shockwaves
    vec2 pWorld = vec2(uv.x * aspect, pixelDocPx / max(1.0, u_viewport_h));
    float rippleEnergy = 0.0;
    for (int i = 0; i < 8; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.001) {
        float age = max(0.0, u_time - rp.z);
        vec2 rpAspect = vec2(rp.x * aspect, rp.y / max(1.0, u_viewport_h));
        float d = distance(pWorld, rpAspect);
        float front = age * 0.92;
        float band = exp(-pow(d - front, 2.0) * 58.0);
        float decay = exp(-age * 1.2) * exp(-d * 1.05);
        rippleEnergy += band * decay * rp.w;
      }
    }

    vec2 mouseAspect = vec2(u_mouse.x * aspect, (u_scroll_y + u_mouse.y * u_viewport_h) / max(1.0, u_viewport_h));
    float dMouse = distance(pWorld, mouseAspect);
    float mouseWake = exp(-dMouse * 4.2) * u_hover;

    // 1. Deep Space Starfield + Ponytail ASCII Telemetry Field
    vec3 skyCol = colObsidian;
    float skyFade = smoothstep(420.0, 660.0, distFromBottomPx);

    vec2 topDownPx = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
    vec2 cellPx = vec2(11.0, 14.0) * dpr;
    vec2 gridId = floor(topDownPx / cellPx);
    vec2 cellUv = fract(topDownPx / cellPx);
    float cellSeed = hash21(gridId);
    float voidClock = floor(u_time * (3.2 + mouseWake * 4.0) + cellSeed * 18.0);
    float voidRand = hash21(gridId + vec2(voidClock * 0.13, voidClock * 0.29));
    float voidActive = step(0.64 - mouseWake * 0.28, cellSeed);
    float voidGlyphIdx = 1.0 + floor(voidRand * 5.0);
    float voidMask = sampleVoidGlyph(voidGlyphIdx, cellUv) * voidActive * skyFade;
    vec3 colVoidGlyph = mix(
      mix(vec3(0.075, 0.110, 0.165), colIonCyan * 0.65, mouseWake * 0.85),
      mix(vec3(0.450, 0.500, 0.580), colIonCyan * 0.80, mouseWake * 0.85),
      u_light_mode
    );
    skyCol = mix(skyCol, colVoidGlyph, voidMask * mix(0.34 + mouseWake * 0.42, 0.24 + mouseWake * 0.35, u_light_mode));

    // 2. CALIPSO 3D Orbital Satellite & Dead-Straight Vector Beam Trajectory
    float homeSatCenterX = mix(0.15, 0.175, isDesktop);
    float homeSatCenterDocY = 175.0;
    float satBoxPx = mix(160.0, 275.0, isDesktop);
    float satCenterX = mix(homeSatCenterX, u_sweep_sat_vp.x, u_sweep_mode);
    float satCenterDocY = mix(homeSatCenterDocY, u_scroll_y + u_sweep_sat_vp.y * u_viewport_h, u_sweep_mode);
    float activeSatBoxPx = mix(satBoxPx, mix(118.0, 152.0, isDesktop), u_sweep_mode);
    float apertureDocY = satCenterDocY + activeSatBoxPx * 0.10;
    float impactTargetY = max(apertureDocY + 200.0, u_doc_h - 165.0);

    float lineT = clamp((pixelDocPx - apertureDocY) / max(1.0, impactTargetY - apertureDocY), 0.0, 1.0);
    float beamX = mix(satCenterX, 0.50, lineT);
    float absDx = abs(uv.x - beamX);

    // 3. Bold, Dead-Straight Scroll-Driven Ion Laser Beam + Ponytail ASCII Plasma Sheath
    float beamStartMask = smoothstep(apertureDocY - 8.0, apertureDocY + 26.0, pixelDocPx);
    float tipMask = 1.0 - smoothstep(u_beam_tip_doc_y - 38.0, u_beam_tip_doc_y + 24.0, pixelDocPx);
    float beamActive = beamStartMask * tipMask * smoothstep(0.75, 1.0, u_fire_charge) * (1.0 - u_sweep_cut);

    float energyStriation = 0.78 + 0.22 * fbm2(vec2(absDx * 220.0, pixelDocPx * 0.018 - u_time * 16.0));
    float overcharge = 1.0 + u_stir * 0.55 + rippleEnergy * 0.35;

    float coreBeam = exp(-pow(absDx / (0.0052 * overcharge), 2.0));
    float sheathBeam = clamp((0.0135 * overcharge) / (absDx + 0.0105), 0.0, 1.0);
    float haloBeam = exp(-pow(absDx / (0.058 + u_stir * 0.024), 2.0));

    float distToTip = abs(pixelDocPx - u_beam_tip_doc_y);
    float tipFlash = exp(-pow(distToTip / 36.0, 2.0)) * exp(-pow(absDx / 0.028, 2.0)) * step(apertureDocY + 40.0, u_beam_tip_doc_y);
    float thermalShift = (1.0 - smoothstep(150.0, 420.0, distFromBottomPx)) * u_impact_progress;
    vec3 plasmaTint = mix(colIonCyan, colFireOrange, thermalShift * 0.55);

    // Ponytail ASCII Aura inside beam sheath
    vec2 auraCellPx = vec2(7.0, 9.0) * dpr;
    vec2 auraId = floor(topDownPx / auraCellPx);
    vec2 auraUv = fract(topDownPx / auraCellPx);
    float auraStrength = clamp(haloBeam + sheathBeam * 0.45, 0.0, 1.0);
    float auraGlyphIdx = clamp(floor(auraStrength * 6.5 + (hash21(auraId + floor(u_time * 8.0)) - 0.5) * 1.5), 0.0, 7.0);
    float auraAscii = sampleVoidGlyph(auraGlyphIdx, auraUv);

    vec3 beamGlow = vec3(0.0);
    beamGlow += plasmaTint * haloBeam * (0.24 + 0.58 * auraAscii) * energyStriation;
    beamGlow += mix(colIonCyan, colFlashWhite, thermalShift * 0.35) * pow(sheathBeam, 1.4) * 0.85 * energyStriation;
    beamGlow += colIonCore * coreBeam * (1.12 + u_stir * 0.35);
    beamGlow += colIonCore * tipFlash * 0.95;
    float beamStrength = clamp(beamActive * subScale * mix(0.35, 1.0, headerGuard), 0.0, 1.0);

    // Converging Charge Ring & Explosive Muzzle Burst at Aperture
    vec2 apAspect = vec2(satCenterX * aspect, apertureDocY / max(1.0, u_viewport_h));
    float dAp = distance(pWorld, apAspect);
    float effectiveCharge = max(u_fire_charge * (1.0 - u_sweep_cut), u_sweep_charge);
    float ringRadius = mix(0.11, 0.012, clamp(effectiveCharge, 0.0, 1.0));
    float chargeRing = exp(-pow(dAp - ringRadius, 2.0) * 2600.0) * effectiveCharge * (1.0 - smoothstep(0.84, 1.0, effectiveCharge));
    float chargeCore = exp(-dAp * (32.0 - effectiveCharge * 12.0)) * (0.28 + 0.92 * effectiveCharge) * (1.0 - u_sweep_cut * (1.0 - u_sweep_charge));
    float muzzleBurst = exp(-dAp * 10.5) * u_muzzle_burst * 1.65;
    float muzzleRing = exp(-pow(dAp - (1.0 - u_muzzle_burst) * 0.38, 2.0) * 180.0) * u_muzzle_burst * 1.1;

    float lightInkFactor = mix(1.0, -0.78, u_light_mode);
    if (u_light_mode < 0.5) {
      skyCol += colIonCyan * (chargeCore * 0.72 + chargeRing * 0.95 + muzzleRing * 0.7);
      skyCol += colIonCore * (exp(-dAp * 46.0) * effectiveCharge + muzzleBurst);
      skyCol += colIonCyan * rippleEnergy * (0.12 + 0.22 * auraAscii);
      skyCol += beamGlow * beamStrength;
    } else {
      float energyMask = clamp((haloBeam * 0.34 + sheathBeam * 0.78 + coreBeam * 1.18 + tipFlash * 0.72) * beamStrength, 0.0, 1.0);
      vec3 lightBeamCol = mix(colIonCyan, colIonCore, clamp(coreBeam * 0.9 + sheathBeam * 0.4, 0.0, 1.0));
      lightBeamCol = mix(lightBeamCol, vec3(1.0, 0.91, 0.91), pow(coreBeam, 3.0) * 0.55);
      skyCol = mix(skyCol, lightBeamCol, energyMask * 0.92);
      float chargeMask = clamp(chargeCore * 0.45 + chargeRing * 0.95 + muzzleBurst * 0.8 + rippleEnergy * (0.16 + 0.22 * auraAscii), 0.0, 1.0);
      skyCol = mix(skyCol, colIonCyan, chargeMask * 0.78);
    }

    // 4. Ponytail ASCII Rendered 3D CALIPSO Satellite Sprite (Continuous Glyph Motion)
    float fragDocX = uv.x * vpW;
    float satRelX = (fragDocX - satCenterX * vpW) / activeSatBoxPx + 0.5;
    float satRelY = (pixelDocPx - satCenterDocY) / activeSatBoxPx + 0.5;
    if (u_sat_ready > 0.5 && satRelX > 0.0 && satRelX < 1.0 && satRelY > 0.0 && satRelY < 1.0) {
      vec2 satCellCount = vec2(activeSatBoxPx / 6.0, activeSatBoxPx / 7.5);
      vec2 satGridId = floor(vec2(satRelX, satRelY) * satCellCount);
      vec2 satCellCenterUv = (satGridId + 0.5) / satCellCount;
      vec2 satCellUv = fract(vec2(satRelX, satRelY) * satCellCount);
      vec2 snappedSatUv = vec2(satCellCenterUv.x, 1.0 - satCellCenterUv.y);

      vec4 satSample = texture2D(u_sat_tex, clamp(snappedSatUv, 0.0, 1.0));
      if (satSample.a > 0.12) {
        float satLum = dot(satSample.rgb, vec3(0.299, 0.587, 0.114));
        float satDither = bayer4(satGridId) - 0.5;
        float satMotion = sin(u_time * 3.8 + satGridId.x * 0.45 + satGridId.y * 0.65) * 0.45;
        float glyphTier = clamp(floor(1.5 + satLum * 5.8 + satDither * 1.1 + satMotion), 1.0, 7.0);
        float glyphMask = sampleVoidGlyph(glyphTier, satCellUv);

        vec3 satTint = colIonCyan;
        vec3 satCellBg = colObsidian;
        if (u_light_mode < 0.5) {
          if (glyphTier >= 6.0) {
            satTint = colIonCore;
          } else if (glyphTier >= 4.0) {
            satTint = vec3(0.796, 0.835, 0.882);
          } else if (glyphTier <= 2.0) {
            satTint = vec3(0.18, 0.42, 0.62);
          }
        } else {
          // High-contrast sculpted dark-graphite hull plate on Light Paper (#f4f5f7)
          satCellBg = mix(vec3(0.068, 0.088, 0.128), vec3(0.155, 0.188, 0.245), clamp(satLum, 0.0, 1.0));
          if (glyphTier >= 6.0) {
            satTint = vec3(0.985, 0.990, 1.000);
          } else if (glyphTier >= 4.0) {
            satTint = vec3(0.830, 0.865, 0.915);
          } else {
            satTint = vec3(0.965, 0.290, 0.290);
          }
        }

        vec3 satCharCol = mix(satCellBg, satTint, glyphMask);
        skyCol = mix(skyCol, satCharCol, smoothstep(0.12, 0.36, satSample.a));
      }

      // Crisp Orbital Target Reticle Corners
      vec2 bDist = abs(vec2(satRelX, satRelY) - 0.5);
      float inBracket = step(0.42, max(bDist.x, bDist.y)) * step(max(bDist.x, bDist.y), 0.442)
                      * step(0.32, min(bDist.x, bDist.y));
      skyCol = mix(skyCol, colIonCyan * (0.45 + 0.75 * max(u_fire_charge, u_sweep_charge)), inBracket * mix(0.65, 0.82, u_light_mode));
    }

    // 5. Specimen Margin Elevation Ticks in Footer Band
    if (distFromBottomPx <= 520.0 && u_footer_reveal > 0.01 && (uv.x < 0.014 || uv.x > 0.986)) {
      float tickStep = 1.0 - smoothstep(0.05, 0.14, abs(fract(distFromBottomPx / 28.0) - 0.5));
      skyCol = mix(skyCol, mix(vec3(0.42), vec3(0.28), u_light_mode), tickStep * u_footer_reveal * 0.55);
    }

    // 6. Abyssal OLED Vignette (soft paper edge in Light mode)
    float vigDist = length((uv - 0.5) * vec2(1.15, 1.05));
    float abyssVignette = 1.0 - smoothstep(0.38, 0.95, vigDist) * 0.62;
    skyCol *= mix(abyssVignette, 0.94 + 0.06 * abyssVignette, u_light_mode + 0.0 * lightInkFactor);

    gl_FragColor = vec4(skyCol, 1.0);
  }
`;

// Pass C2: DesignCode-Grade 3D Stacked Horizon-Ribbon Alpine Mountains (76 Depth Rows + Occlusion Skirts + fwidth 1px Crests)
export function buildAlpineRibbonGeometry(rows = 76, cols = 220): THREE.BufferGeometry {
  const vertsPerRow = cols + 1;
  const totalVerts = rows * vertsPerRow * 2;
  const positions = new Float32Array(totalVerts * 3);
  const ribbonAttr = new Float32Array(totalVerts * 3); // (colNorm, rowNorm, ribbonV: 1=crest, 0=skirt)
  const indices: number[] = [];

  const width = 27.0;
  const zMin = -5.6;
  const zMax = 3.2;

  let vOffset = 0;
  for (let r = 0; r < rows; r++) {
    const rowNorm = r / (rows - 1);
    const z = zMin + rowNorm * (zMax - zMin);
    const rowStart = vOffset;

    for (let c = 0; c <= cols; c++) {
      const colNorm = c / cols;
      const x = (colNorm - 0.5) * width;

      // Top ridge crest vertex
      positions[vOffset * 3] = x;
      positions[vOffset * 3 + 1] = 0.0;
      positions[vOffset * 3 + 2] = z;
      ribbonAttr[vOffset * 3] = colNorm;
      ribbonAttr[vOffset * 3 + 1] = rowNorm;
      ribbonAttr[vOffset * 3 + 2] = 1.0;
      vOffset++;

      // Bottom occlusion skirt vertex (extends down to block behind-rows cleanly)
      positions[vOffset * 3] = x;
      positions[vOffset * 3 + 1] = -2.85;
      positions[vOffset * 3 + 2] = z;
      ribbonAttr[vOffset * 3] = colNorm;
      ribbonAttr[vOffset * 3 + 1] = rowNorm;
      ribbonAttr[vOffset * 3 + 2] = 0.0;
      vOffset++;
    }

    for (let c = 0; c < cols; c++) {
      const i0 = rowStart + c * 2;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      const i3 = i0 + 3;
      indices.push(i0, i1, i2, i2, i1, i3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aRibbon", new THREE.BufferAttribute(ribbonAttr, 3));
  geo.setIndex(indices);
  return geo;
}

export const ALPINE_RIBBON_VERTEX_SHADER = `
  attribute vec3 aRibbon;

  uniform float u_time;
  uniform float u_footer_reveal;
  uniform float u_impact_progress;
  uniform float u_stir;

  varying float vElev;
  varying float vRowNorm;
  varying float vColNorm;
  varying float vRibbonV;
  varying float vWaveCrest;
  varying float vPineTip;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float ridgedFbm(vec2 p) {
    float v = 0.0;
    float a = 0.56;
    float weight = 1.0;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
      n = pow(n, 1.85) * weight;
      weight = clamp(n * 1.4, 0.25, 1.0);
      v += n * a;
      p = p * 2.12 + vec2(4.7, -3.1);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    float colNorm = aRibbon.x;
    float rowNorm = aRibbon.y;
    float ribbonV = aRibbon.z;

    vec3 pos = position;

    // Asymmetric DesignCode-grade Alpine Massif Envelope (dramatic peaks rising cleanly below footer sitemap)
    float peakMain = exp(-pow((pos.x - 1.95) * 0.24, 2.0)) * 1.88;
    float peakCenterLeft = exp(-pow((pos.x + 1.35) * 0.28, 2.0)) * 1.28;
    float peakLeftFlank = exp(-pow((pos.x + 5.85) * 0.26, 2.0)) * 1.16;
    float peakFarLeft = exp(-pow((pos.x + 10.2) * 0.34, 2.0)) * 1.08;
    float peakRightFlank = exp(-pow((pos.x - 7.15) * 0.27, 2.0)) * 1.10;

    float alpineEnv = smoothstep(0.92, 0.14, rowNorm) * (0.28 + 0.72 * smoothstep(0.0, 0.22, rowNorm));
    float ridgeNoise = ridgedFbm(vec2(pos.x * 0.44 + 1.8, rowNorm * 3.4 + 0.7));
    float cragDetail = ridgedFbm(vec2(pos.x * 1.35 - 0.9, rowNorm * 6.2)) * 0.36;

    float massifHeight = (0.24 + peakMain + peakCenterLeft + peakLeftFlank + peakFarLeft + peakRightFlank)
                       * (0.45 + ridgeNoise * 0.92 + cragDetail * 0.50)
                       * alpineEnv;

    // Gentle midground valley dip + foreground undulating horizon lines
    float fgRoll = vnoise(vec2(pos.x * 0.38 + 3.2, rowNorm * 4.5)) * 0.24 * smoothstep(0.32, 0.95, rowNorm);

    // Deterministic Foreground Stylized Pine / Spire Clusters (echoing DesignCode 1/3 bottom band)
    float pineZone = smoothstep(0.56, 0.78, rowNorm) * (1.0 - smoothstep(0.95, 1.0, rowNorm));
    float clusterSeed = vnoise(vec2(pos.x * 0.55 + 9.4, floor(rowNorm * 26.0) * 0.35));
    float pineClusterMask = smoothstep(0.56, 0.74, clusterSeed) * pineZone;
    float spirePhase = fract(pos.x * 1.75 + hash21(vec2(floor(pos.x * 1.75), floor(rowNorm * 38.0))) * 0.35) - 0.5;
    float spireGate = step(0.58, hash21(vec2(floor(pos.x * 1.75), floor(rowNorm * 38.0))));
    float pineSpire = pow(max(0.0, 1.0 - abs(spirePhase) * 3.8), 2.3) * pineClusterMask * spireGate * 0.40;

    // Radial 3D Seismic Wavefront from laser caldera (x = 0, rowNorm = 0.36)
    float dCenter = length(vec2(pos.x * 0.18, (rowNorm - 0.36) * 2.6));
    float waveFront = u_impact_progress * 2.8;
    float crest = exp(-pow(dCenter - waveFront, 2.0) * 5.2) * exp(-u_impact_progress * 1.35) * step(0.01, u_impact_progress);
    float ripple = sin(dCenter * 9.0 - u_time * 6.2) * exp(-dCenter * 1.1) * (0.03 + u_stir * 0.11) * step(0.04, u_impact_progress);

    float totalLift = (massifHeight + fgRoll + pineSpire) * smoothstep(0.03, 0.95, u_footer_reveal)
                    + (crest * 0.22 + ripple) * smoothstep(0.05, 0.45, u_footer_reveal);

    // Apply totalLift to BOTH ridge crest and skirt bottom so occlusion stays airtight
    pos.y += totalLift;

    vElev = massifHeight + fgRoll + pineSpire;
    vRowNorm = rowNorm;
    vColNorm = colNorm;
    vRibbonV = ribbonV;
    vWaveCrest = crest;
    vPineTip = clamp(pineSpire * 2.4, 0.0, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const ALPINE_RIBBON_FRAGMENT_SHADER = `
  uniform float u_time;
  uniform float u_footer_reveal;
  uniform float u_impact_progress;
  uniform float u_stir;
  uniform float u_light_mode;

  varying float vElev;
  varying float vRowNorm;
  varying float vColNorm;
  varying float vRibbonV;
  varying float vWaveCrest;
  varying float vPineTip;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float alpha = smoothstep(0.02, 0.30, u_footer_reveal);
    if (alpha < 0.01) discard;

    // Razor-thin ~1px anti-aliased perpendicular crest stroke via fwidth(vRibbonV)
    float distFromCrestPx = (1.0 - vRibbonV) / max(0.0001, fwidth(vRibbonV));
    float lineMask = 1.0 - smoothstep(0.32, 1.28, distFromCrestPx);

    // Subtle elevation glow just under bright peaks
    float rimGlow = exp(-max(0.0, 1.0 - vRibbonV) * 26.0) * smoothstep(1.1, 2.8, vElev) * 0.14;

    // Monochrome Palette (Dark Obsidian vs Light Paper Blueprint)
    vec3 skirtCol = mix(vec3(0.004, 0.004, 0.010), vec3(0.957, 0.961, 0.969), u_light_mode);
    vec3 peakInk = mix(vec3(0.945, 0.960, 0.985), vec3(0.059, 0.090, 0.165), u_light_mode);
    vec3 midInk = mix(vec3(0.560, 0.595, 0.650), vec3(0.350, 0.410, 0.500), u_light_mode);
    vec3 lowInk = mix(vec3(0.240, 0.265, 0.310), vec3(0.680, 0.720, 0.780), u_light_mode);

    float elevFactor = smoothstep(0.25, 2.35, vElev);
    vec3 strokeCol = mix(lowInk, midInk, smoothstep(0.08, 0.55, elevFactor));
    strokeCol = mix(strokeCol, peakInk, smoothstep(0.55, 0.95, elevFactor) + vPineTip * 0.75);

    // Seismic wavefront brightening
    strokeCol = mix(strokeCol, peakInk, clamp(vWaveCrest * 0.85, 0.0, 1.0));

    // Surgical localized caldera burn at center impact (keeps ~88% of skyline pure B&W)
    float dCrater = length(vec2((vColNorm - 0.50) * 4.2, (vRowNorm - 0.36) * 2.5));
    float burnGrow = smoothstep(0.12, 1.0, u_impact_progress);
    float burnRadius = 0.22 + 0.34 * burnGrow + u_stir * 0.28;
    float calderaMask = exp(-pow(dCrater / max(0.06, burnRadius), 2.0)) * burnGrow;

    vec3 col = mix(skirtCol, strokeCol, clamp(lineMask + rimGlow, 0.0, 1.0));

    if (calderaMask > 0.02) {
      float vein = smoothstep(0.42, 0.86, vnoise(vec2(vColNorm * 32.0, vRowNorm * 24.0 - u_time * 0.6)));
      float heat = clamp(calderaMask * (0.55 + 0.65 * vein), 0.0, 1.0);
      vec3 ember = mix(vec3(0.58, 0.14, 0.08), vec3(0.976, 0.451, 0.086), smoothstep(0.15, 0.62, heat));
      ember = mix(ember, vec3(1.000, 0.969, 0.929), smoothstep(0.68, 0.96, heat));
      float burnWrite = clamp(lineMask * heat * 0.98 + calderaMask * 0.22 * exp(-max(0.0, 1.0 - vRibbonV) * 18.0), 0.0, 1.0);
      col = mix(col, ember, burnWrite);
    }

    // Smooth horizontal edge fade into void
    float sideFade = smoothstep(0.0, 0.04, vColNorm) * (1.0 - smoothstep(0.96, 1.0, vColNorm));
    col = mix(skirtCol, col, sideFade);

    gl_FragColor = vec4(col, alpha);
  }
`;
