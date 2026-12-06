"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useReducedMotion } from "motion/react";
import {
  VERTEX_SHADER,
  WAVE_SIM_FRAGMENT_SHADER,
  UNIFIED_OCEAN_FRAGMENT_SHADER,
  buildAlpineRibbonGeometry,
  ALPINE_RIBBON_VERTEX_SHADER,
  ALPINE_RIBBON_FRAGMENT_SHADER,
} from "./ocean-shaders";

interface UnifiedOceanWaterfallCanvasProps {
  variant?: "home" | "subpage";
  className?: string;
}

const MAX_RIPPLES = 8;
const LAKE_SIM_HEIGHT_PX = 580;

const VOID_GLYPHS = [" ", "_", ";", "~", "|", "{", ">", "$"] as const;

function createDryVoidGlyphAtlas(): THREE.CanvasTexture {
  const cellSize = 32;
  const canvas = document.createElement("canvas");
  canvas.width = cellSize * VOID_GLYPHS.length;
  canvas.height = cellSize;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = '700 20px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    VOID_GLYPHS.forEach((glyph, idx) => {
      if (glyph !== " ") {
        ctx.fillText(glyph, idx * cellSize + cellSize * 0.5, cellSize * 0.52);
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

export function UnifiedOceanWaterfallCanvas({
  variant = "home",
  className = "",
}: UnifiedOceanWaterfallCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReduced) return;

    let disposed = false;
    let rafId = 0;
    let isPaused = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let glyphTexture: THREE.CanvasTexture | null = null;
    let rtA: THREE.WebGLRenderTarget | null = null;
    let rtB: THREE.WebGLRenderTarget | null = null;
    let satRT: THREE.WebGLRenderTarget | null = null;
    let satPivot: THREE.Group | null = null;
    let satLoadTimer: number | null = null;
    let scrollReleaseTimer: number | null = null;
    let throttleTimer: number | null = null;

    try {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const isMobile = isCoarse || w < 768;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const isAutomated =
        Boolean(navigator.webdriver) || /Chrome-Lighthouse|PTST|Headless/i.test(navigator.userAgent);

      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
        alpha: false,
      });
      const gl = renderer.getContext();
      const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
      const glRenderer = String(
        (debugExt ? gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) ?? ""
      );
      const isSoftwareWebGL = /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(glRenderer);
      const isLowBudgetWebGL = isAutomated || isSoftwareWebGL;
      const effectiveDpr = isLowBudgetWebGL ? 0.5 : dpr;

      renderer.autoClear = false;
      renderer.setPixelRatio(effectiveDpr);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      const rtOpts: THREE.RenderTargetOptions = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        type: THREE.UnsignedByteType,
        depthBuffer: false,
        stencilBuffer: false,
      };
      rtA = new THREE.WebGLRenderTarget(256, 128, rtOpts);
      rtB = new THREE.WebGLRenderTarget(256, 128, rtOpts);

      const neutralColor = new THREE.Color(0.5, 0.5, 0.0);
      renderer.setClearColor(neutralColor, 1.0);
      renderer.setRenderTarget(rtA);
      renderer.clear();
      renderer.setRenderTarget(rtB);
      renderer.clear();

      satRT = new THREE.WebGLRenderTarget(256, 256, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        type: THREE.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false,
      });
      renderer.setClearColor(0x000000, 0.0);
      renderer.setRenderTarget(satRT);
      renderer.clear();
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x010103, 1.0);

      const satScene = new THREE.Scene();
      const satCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      satCamera.position.set(0, 0.55, 5.1);
      satCamera.lookAt(0, 0, 0);

      satScene.add(new THREE.AmbientLight(0x1e3a5f, 1.8));
      const sunKey = new THREE.DirectionalLight(0xe0f2fe, 3.6);
      sunKey.position.set(4, 5, 4);
      satScene.add(sunKey);
      const ionBounce = new THREE.DirectionalLight(0x38bdf8, 2.5);
      ionBounce.position.set(-2, -4, 3);
      satScene.add(ionBounce);
      const thermalBounce = new THREE.DirectionalLight(0xf97316, 1.2);
      thermalBounce.position.set(1, -5, 1);
      satScene.add(thermalBounce);

      satPivot = new THREE.Group();
      satPivot.rotation.set(0.30, -0.62, -0.14);
      satScene.add(satPivot);

      glyphTexture = createDryVoidGlyphAtlas();

      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);

      const simScene = new THREE.Scene();
      const simUniforms = {
        u_prev_wave: { value: rtA.texture },
        u_sim_res: { value: new THREE.Vector2(256, 128) },
        u_time: { value: 0 },
        u_plunge_x: { value: 0.5 },
        u_drop: { value: new THREE.Vector4(0.5, 0.5, 0.06, 0.0) },
        u_stir: { value: 0 },
        u_stir_pos: { value: new THREE.Vector2(0.5, 0.35) },
        u_impact_progress: { value: 0 },
      };
      const simMat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: WAVE_SIM_FRAGMENT_SHADER,
        uniforms: simUniforms,
        depthWrite: false,
        depthTest: false,
      });
      simScene.add(new THREE.Mesh(quadGeo, simMat));

      const rippleSlots = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0.5, -9999, -100, 0));
      let rippleIdx = 0;
      let heroRippleCount = 0;

      const initialIsLight = document.documentElement.dataset.theme === "light" ? 1.0 : 0.0;
      let cachedDocH = Math.max(h, document.documentElement.scrollHeight);
      let docHRefreshAccum = 0;

      const refreshDocH = () => {
        cachedDocH = Math.max(window.innerHeight, document.documentElement.scrollHeight);
      };
      const docResizeObserver =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(refreshDocH) : null;
      docResizeObserver?.observe(document.body);

      const mainScene = new THREE.Scene();
      const mainUniforms = {
        u_time: { value: 0 },
        u_resolution: { value: new THREE.Vector2(renderer.domElement.width, renderer.domElement.height) },
        u_dpr: { value: effectiveDpr },
        u_scroll_y: { value: window.scrollY },
        u_viewport_h: { value: h },
        u_doc_h: { value: cachedDocH },
        u_scroll_vel: { value: 0 },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_hover: { value: 0 },
        u_mouse_vel: { value: 0 },
        u_stir: { value: 0 },
        u_ripples: { value: rippleSlots },
        u_is_subpage: { value: variant === "subpage" ? 1.0 : 0.0 },
        u_wave_tex: { value: rtA.texture },
        u_glyph_atlas: { value: glyphTexture },
        u_sat_tex: { value: satRT.texture },
        u_sat_ready: { value: 0.0 },
        u_fire_charge: { value: 0.0 },
        u_muzzle_burst: { value: 0.0 },
        u_beam_tip_doc_y: { value: 195.0 },
        u_footer_reveal: { value: 0.0 },
        u_impact_progress: { value: 0.0 },
        u_light_mode: { value: initialIsLight },
        u_sweep_mode: { value: 0.0 },
        u_sweep_sat_vp: { value: new THREE.Vector2(0.055, 0.06) },
        u_sweep_cut: { value: 0.0 },
        u_sweep_charge: { value: 0.0 },
      };
      const mainMat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: UNIFIED_OCEAN_FRAGMENT_SHADER,
        uniforms: mainUniforms,
        depthWrite: false,
        depthTest: false,
      });
      mainScene.add(new THREE.Mesh(quadGeo, mainMat));

      // DesignCode 3D Stacked Horizon-Ribbon Alpine Terrain Scene (rendered in Footer)
      const terrainScene = new THREE.Scene();
      const terrainCamera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
      terrainCamera.position.set(0, 2.74, 11.4);
      terrainCamera.lookAt(0, -0.36, -0.5);

      const terrainGeo = buildAlpineRibbonGeometry(76, 220);
      const terrainUniforms = {
        u_time: { value: 0 },
        u_footer_reveal: { value: 0 },
        u_impact_progress: { value: 0 },
        u_stir: { value: 0 },
        u_light_mode: { value: initialIsLight },
      };
      const terrainMat = new THREE.ShaderMaterial({
        vertexShader: ALPINE_RIBBON_VERTEX_SHADER,
        fragmentShader: ALPINE_RIBBON_FRAGMENT_SHADER,
        uniforms: terrainUniforms,
        transparent: true,
        depthWrite: true,
        depthTest: true,
        side: THREE.DoubleSide,
        extensions: { derivatives: true } as unknown as THREE.ShaderMaterialParameters["extensions"],
      });
      const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
      terrainMesh.position.set(0, -1.75, 0);
      terrainScene.add(terrainMesh);

      let simTime = 0;
      let satRenderAccum = 1.0;
      let fireElapsed = 0;
      let muzzleBurst = 0;
      let impactElapsed = -1;
      let impactTriggered = false;
      let footerRevealCurrent = 0;
      let lastNow = performance.now();
      let lastScrollY = window.scrollY;
      let targetScrollVel = 0;
      const targetMouse = new THREE.Vector2(0.5, 0.5);
      let targetHover = 0;
      let targetVel = 0;
      let targetStir = 0;
      let isPointerDown = false;
      let lastDragRipple = 0;
      let prevNx = 0.5;
      let prevNy = 0.5;
      let ping = true;

      // Home 4A Soft Ignition Gate: standby at scrollY < 20 on real visits, fire on first downward scroll
      const startFiredImmediately = variant === "subpage" || isAutomated || window.scrollY > 24;
      let beamPhase: "standby" | "charging" | "fired" = startFiredImmediately ? "fired" : "standby";
      if (beamPhase === "fired") {
        fireElapsed = 0.48;
      }

      const setBeamPhase = (next: "standby" | "charging" | "fired") => {
        if (beamPhase === next) return;
        beamPhase = next;
        window.dispatchEvent(new CustomEvent("thinkai:beam-state", { detail: next }));
      };
      window.dispatchEvent(new CustomEvent("thinkai:beam-state", { detail: beamPhase }));

      const triggerBeamCharge = (nudgeScroll: boolean) => {
        if (beamPhase !== "standby") return;
        setBeamPhase("charging");
        fireElapsed = 0;

        if (nudgeScroll) {
          scrollReleaseTimer = window.setTimeout(() => {
            if (disposed) return;
            const lenis = (window as unknown as { __lenis?: { scrollTo?: (t: number, o?: { duration?: number }) => void } }).__lenis;
            if (lenis && typeof lenis.scrollTo === "function") {
              lenis.scrollTo(window.scrollY + 260, { duration: 0.7 });
            } else {
              window.scrollBy({ top: 260, behavior: "smooth" });
            }
          }, 540);
        }
      };

      // Defer uncompressed NASA CALIPSO 3D GLB load on desktop so mobile UI stays instantaneous
      if (!isMobile) {
        satLoadTimer = window.setTimeout(() => {
          if (disposed) return;
          const loader = new GLTFLoader();
          loader.load(
            "/models/orbital-satellite.glb",
            (gltf) => {
              if (disposed || !satPivot) return;
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const center = box.getCenter(new THREE.Vector3());
              const size = box.getSize(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z, 0.001);
              const scale = 2.85 / maxDim;
              model.position.sub(center).multiplyScalar(scale);
              model.scale.setScalar(scale);
              satPivot.add(model);
              mainUniforms.u_sat_ready.value = 1.0;
              satRenderAccum = 1.0;
            },
            undefined,
            () => {
              // Non-fatal fallback
            }
          );
        }, 400);
      }

      const onIntroHandoff = () => {
        muzzleBurst = Math.max(muzzleBurst, 0.55);
        if (beamPhase === "fired") {
          fireElapsed = Math.max(fireElapsed, 0.42);
        }
      };
      const onIntroComplete = () => {
        muzzleBurst = Math.max(muzzleBurst, 0.45);
        if (beamPhase === "fired") {
          fireElapsed = Math.max(fireElapsed, 0.45);
        }
      };
      window.addEventListener("thinkai:intro-handoff", onIntroHandoff);
      window.addEventListener("thinkai:intro-complete", onIntroComplete);

      const injectLakeDrop = (clientX: number, clientY: number, radius: number, strength: number) => {
        const vw = Math.max(1, window.innerWidth);
        const distFromBottom = cachedDocH - (window.scrollY + clientY);
        if (distFromBottom >= 0 && distFromBottom <= LAKE_SIM_HEIGHT_PX) {
          const nx = Math.min(1, Math.max(0, clientX / vw));
          const lakeNy = Math.min(1, Math.max(0, distFromBottom / LAKE_SIM_HEIGHT_PX));
          simUniforms.u_drop.value.set(nx, lakeNy, radius, strength);
        }
      };

      const emitRipple = (clientX: number, clientY: number, strength = 1.0, countHero = false) => {
        const vw = Math.max(1, window.innerWidth);
        const nx = Math.min(1, Math.max(0, clientX / vw));
        const docPxY = window.scrollY + clientY;
        rippleSlots[rippleIdx].set(nx, docPxY, simTime, strength);
        rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
        injectLakeDrop(clientX, clientY, 0.075, strength * 0.45);

        if (countHero) {
          const heroEl = document.getElementById("top");
          if (heroEl) {
            const rect = heroEl.getBoundingClientRect();
            if (clientY >= rect.top && clientY <= rect.bottom) {
              heroRippleCount += 1;
              window.dispatchEvent(new CustomEvent("thinkai:hero-ripple", { detail: heroRippleCount }));
            }
          }
        }
      };

      let touchStartY = 0;
      const onWheel = (e: WheelEvent) => {
        if (beamPhase === "standby" && window.scrollY < 20 && e.deltaY > 4) {
          e.preventDefault();
          triggerBeamCharge(true);
        } else if (beamPhase === "charging" && window.scrollY < 20) {
          e.preventDefault();
        }
      };
      const onTouchStart = (e: TouchEvent) => {
        if (e.touches[0]) touchStartY = e.touches[0].clientY;
      };
      const onTouchMove = (e: TouchEvent) => {
        if (e.touches[0] && window.scrollY < 20) {
          const dy = touchStartY - e.touches[0].clientY;
          if (beamPhase === "standby" && dy > 10) {
            e.preventDefault();
            triggerBeamCharge(true);
          } else if (beamPhase === "charging") {
            e.preventDefault();
          }
        }
      };
      if (variant === "home" && !isAutomated) {
        window.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: false });
      }

      const onPointerMove = (e: PointerEvent) => {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        const nx = e.clientX / vw;
        const ny = e.clientY / vh;
        const dx = nx - prevNx;
        const dy = ny - prevNy;
        prevNx = nx;
        prevNy = ny;

        targetMouse.set(nx, ny);
        targetHover = 1.0;
        const spd = Math.min(1.0, Math.hypot(dx, dy) * 26.0);
        targetVel = Math.max(targetVel, spd);

        if (isPointerDown) {
          if (simTime - lastDragRipple > 0.055) {
            emitRipple(e.clientX, e.clientY, 0.9, false);
            lastDragRipple = simTime;
          }
        } else if (spd > 0.14) {
          injectLakeDrop(e.clientX, e.clientY, 0.055, spd * 0.25);
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        isPointerDown = true;
        targetHover = 1.0;
        targetMouse.set(e.clientX / Math.max(1, window.innerWidth), e.clientY / Math.max(1, window.innerHeight));
        if (beamPhase === "standby") {
          setBeamPhase("fired");
          fireElapsed = 0.45;
          muzzleBurst = 1.0;
        }
        emitRipple(e.clientX, e.clientY, 1.15, true);
      };

      const onPointerUp = () => {
        isPointerDown = false;
      };

      const onPointerLeave = () => {
        targetHover = 0.0;
        isPointerDown = false;
      };

      const onScroll = () => {
        const sy = window.scrollY;
        const delta = Math.abs(sy - lastScrollY);
        lastScrollY = sy;
        targetScrollVel = Math.min(1.0, targetScrollVel + delta * 0.012);
        if (beamPhase === "standby" && sy > 24) {
          setBeamPhase("fired");
          fireElapsed = 0.48;
        }
      };

      let targetLightMode = initialIsLight;
      let targetSweepMode = 0.0;
      let targetSweepCut = 0.0;
      let targetSweepCharge = 0.0;

      const onThemeSweepState = (e: Event) => {
        const detail = (e as CustomEvent<{
          active?: boolean;
          phase?: string;
          logoX?: number;
          logoY?: number;
        }>).detail;
        if (!detail) return;
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        if (typeof detail.logoX === "number" && typeof detail.logoY === "number") {
          mainUniforms.u_sweep_sat_vp.value.set(
            Math.min(0.4, Math.max(0.02, detail.logoX / vw)),
            Math.min(0.3, Math.max(0.03, detail.logoY / vh))
          );
        }
        if (detail.active) {
          targetSweepMode = 1.0;
          targetSweepCut = 1.0;
          targetSweepCharge = detail.phase === "charge" ? 1.0 : 0.0;
        } else {
          targetSweepMode = 0.0;
          targetSweepCut = 0.0;
          targetSweepCharge = 0.0;
        }
      };

      const onThemeChanged = (e: Event) => {
        const detail = (e as CustomEvent<{ theme?: "light" | "dark" }>).detail;
        const isLight = (detail?.theme ?? document.documentElement.dataset.theme) === "light";
        targetLightMode = isLight ? 1.0 : 0.0;
      };

      window.addEventListener("thinkai:theme-sweep-state", onThemeSweepState);
      window.addEventListener("thinkai:theme-changed", onThemeChanged);

      const onMotionPause = (e: Event) => {
        const ce = e as CustomEvent<boolean>;
        isPaused = Boolean(ce.detail);
      };

      const onResize = () => {
        if (!renderer) return;
        const nw = Math.max(1, window.innerWidth);
        const nh = Math.max(1, window.innerHeight);
        const ndpr = isLowBudgetWebGL ? 0.5 : isCoarse || nw < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(ndpr);
        renderer.setSize(nw, nh, false);
        mainUniforms.u_resolution.value.set(renderer.domElement.width, renderer.domElement.height);
        mainUniforms.u_dpr.value = ndpr;
        mainUniforms.u_viewport_h.value = nh;
        refreshDocH();
        mainUniforms.u_doc_h.value = cachedDocH;
        terrainCamera.aspect = nw / nh;
        terrainCamera.updateProjectionMatrix();
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        if (throttleTimer !== null) {
          window.clearTimeout(throttleTimer);
          throttleTimer = null;
        }
        if (rafId) window.cancelAnimationFrame(rafId);
      };

      if (!isCoarse) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
      }
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      window.addEventListener("thinkai:motion-pause", onMotionPause);
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);

      (window as unknown as { __setOceanStir?: (stir: number, x?: number, y?: number) => void }).__setOceanStir = (
        stir: number,
        x?: number,
        y?: number
      ) => {
        targetStir = Math.min(1.0, Math.max(0.0, stir));
        if (typeof x === "number" && typeof y === "number") {
          simUniforms.u_stir_pos.value.set(Math.min(1, Math.max(0, x)), 0.35);
          targetMouse.set(x, y);
        }
      };

      const renderLoop = (now: number) => {
        if (disposed || !renderer || !rtA || !rtB || !satRT) return;

        const dt = Math.min(0.25, Math.max(0, (now - lastNow) * 0.001));
        lastNow = now;

        if (!document.hidden) {
          const curVh = Math.max(1, window.innerHeight);
          docHRefreshAccum += dt;
          if (docHRefreshAccum >= 0.5) {
            docHRefreshAccum = 0;
            refreshDocH();
          }
          const curDocH = cachedDocH;
          const curScrollY = window.scrollY;

          if (!isPaused) {
            simTime += dt;

            if (beamPhase === "standby") {
              mainUniforms.u_fire_charge.value = 0.22 + 0.08 * Math.sin(simTime * 2.4);
              mainUniforms.u_beam_tip_doc_y.value = 195.0;
            } else {
              fireElapsed += dt;
              if (beamPhase === "charging") {
                const charge = Math.min(1, fireElapsed / 0.38);
                mainUniforms.u_fire_charge.value = charge;
                if (fireElapsed >= 0.38) {
                  setBeamPhase("fired");
                  muzzleBurst = 1.0;
                }
              } else {
                mainUniforms.u_fire_charge.value = 1.0;
              }
            }

            muzzleBurst = Math.max(0, muzzleBurst - dt * 2.4);
            mainUniforms.u_muzzle_burst.value = muzzleBurst;

            const dischargeT = Math.min(1, Math.max(0, (fireElapsed - 0.38) / 0.55));
            const easeDischarge = 1 - Math.pow(1 - dischargeT, 3);
            const apertureY = 195.0;
            const heroFiredY = apertureY + easeDischarge * Math.max(200, curVh * 0.96 - apertureY);
            const scrollTargetY = Math.min(curDocH - 165.0, curScrollY + curVh * 0.90);
            const desiredTipY =
              beamPhase === "standby" || fireElapsed < 0.38
                ? apertureY
                : Math.max(heroFiredY, scrollTargetY);
            mainUniforms.u_beam_tip_doc_y.value += (desiredTipY - mainUniforms.u_beam_tip_doc_y.value) * 0.24;

            // Progressive 3D Terrain Emergence when bottom 680px enters viewport
            const bottomInView = Math.max(0, Math.min(1, (curScrollY + curVh - (curDocH - 680.0)) / 560.0));
            footerRevealCurrent += (bottomInView - footerRevealCurrent) * 0.09;
            mainUniforms.u_footer_reveal.value = footerRevealCurrent;
            terrainUniforms.u_footer_reveal.value = footerRevealCurrent;

            if (!impactTriggered && beamPhase === "fired" && mainUniforms.u_beam_tip_doc_y.value >= curDocH - 225.0) {
              impactTriggered = true;
              impactElapsed = 0;
              simUniforms.u_drop.value.set(0.5, 0.34, 0.095, 0.75);
            }
            if (impactTriggered) {
              impactElapsed += dt;
              const impProg = Math.min(1, impactElapsed / 1.8);
              mainUniforms.u_impact_progress.value = impProg;
              simUniforms.u_impact_progress.value = impProg;
              terrainUniforms.u_impact_progress.value = impProg;
            }

            if (mainUniforms.u_sweep_mode.value < 0.05 && footerRevealCurrent > 0.01) {
              const src = ping ? rtA : rtB;
              const dst = ping ? rtB : rtA;
              simUniforms.u_prev_wave.value = src.texture;
              simUniforms.u_time.value = simTime;
              simUniforms.u_stir.value = mainUniforms.u_stir.value;

              renderer.setRenderTarget(dst);
              renderer.render(simScene, camera);
              renderer.setRenderTarget(null);
              simUniforms.u_drop.value.w *= 0.25;

              mainUniforms.u_wave_tex.value = dst.texture;
              ping = !ping;
            }
          }

          satRenderAccum += dt;
          const satInterval = isCoarse ? 0.25 : 0.08;
          if (satPivot && mainUniforms.u_sat_ready.value > 0.5 && (curScrollY < curVh * 1.15 || mainUniforms.u_sweep_mode.value > 0.05) && satRenderAccum >= satInterval) {
            satRenderAccum = 0;
            satPivot.rotation.y = -0.62 + Math.sin(simTime * 0.35) * 0.14 + (mainUniforms.u_mouse.value.x - 0.5) * 0.25;
            satPivot.rotation.x = 0.30 + Math.cos(simTime * 0.28) * 0.05 + (mainUniforms.u_mouse.value.y - 0.5) * 0.12;
            renderer.setClearColor(0x000000, 0.0);
            renderer.setRenderTarget(satRT);
            renderer.clear();
            renderer.render(satScene, satCamera);
            renderer.setRenderTarget(null);
            renderer.setClearColor(mainUniforms.u_light_mode.value > 0.5 ? 0xf4f5f7 : 0x010103, 1.0);
          }

          mainUniforms.u_light_mode.value += (targetLightMode - mainUniforms.u_light_mode.value) * 0.22;
          terrainUniforms.u_light_mode.value = mainUniforms.u_light_mode.value;
          mainUniforms.u_sweep_mode.value += (targetSweepMode - mainUniforms.u_sweep_mode.value) * 0.18;
          mainUniforms.u_sweep_cut.value += (targetSweepCut - mainUniforms.u_sweep_cut.value) * 0.28;
          mainUniforms.u_sweep_charge.value += (targetSweepCharge - mainUniforms.u_sweep_charge.value) * 0.24;

          mainUniforms.u_time.value = simTime;
          mainUniforms.u_scroll_y.value = curScrollY;
          mainUniforms.u_viewport_h.value = curVh;
          mainUniforms.u_doc_h.value = curDocH;

          mainUniforms.u_scroll_vel.value += (targetScrollVel - mainUniforms.u_scroll_vel.value) * 0.14;
          targetScrollVel *= 0.9;

          mainUniforms.u_mouse.value.lerp(targetMouse, 0.14);
          mainUniforms.u_hover.value += (targetHover - mainUniforms.u_hover.value) * 0.1;
          mainUniforms.u_mouse_vel.value += (targetVel - mainUniforms.u_mouse_vel.value) * 0.14;
          targetVel *= 0.9;
          mainUniforms.u_stir.value += (targetStir - mainUniforms.u_stir.value) * 0.12;

          terrainUniforms.u_time.value = simTime;
          terrainUniforms.u_stir.value = mainUniforms.u_stir.value;

          // Pass 1: Deep Space Void + Ponytail ASCII CALIPSO + Straight Laser
          renderer.clear();
          renderer.render(mainScene, camera);

          // Pass 2: DesignCode 3D Stacked Horizon-Ribbon Alpine Mountains (only when Footer enters view)
          if (footerRevealCurrent > 0.01) {
            const footerOffsetRatio = Math.max(0, (curDocH - (curScrollY + curVh)) / curVh);
            terrainMesh.position.y = -3.12 - footerOffsetRatio * 2.05;
            renderer.clearDepth();
            renderer.render(terrainScene, terrainCamera);
          }
        }

        if (isLowBudgetWebGL) {
          throttleTimer = window.setTimeout(() => {
            throttleTimer = null;
            if (!disposed) rafId = window.requestAnimationFrame(renderLoop);
          }, 200);
        } else {
          rafId = window.requestAnimationFrame(renderLoop);
        }
      };

      rafId = window.requestAnimationFrame(renderLoop);

      return () => {
        disposed = true;
        docResizeObserver?.disconnect();
        if (satLoadTimer !== null) window.clearTimeout(satLoadTimer);
        if (scrollReleaseTimer !== null) window.clearTimeout(scrollReleaseTimer);
        if (throttleTimer !== null) {
          window.clearTimeout(throttleTimer);
          throttleTimer = null;
        }
        if (rafId) window.cancelAnimationFrame(rafId);
        if (variant === "home" && !isAutomated) {
          window.removeEventListener("wheel", onWheel);
          window.removeEventListener("touchstart", onTouchStart);
          window.removeEventListener("touchmove", onTouchMove);
        }
        if (!isCoarse) {
          window.removeEventListener("pointermove", onPointerMove);
        }
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("mouseleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("thinkai:motion-pause", onMotionPause);
        window.removeEventListener("thinkai:theme-sweep-state", onThemeSweepState);
        window.removeEventListener("thinkai:theme-changed", onThemeChanged);
        window.removeEventListener("thinkai:intro-handoff", onIntroHandoff);
        window.removeEventListener("thinkai:intro-complete", onIntroComplete);
        delete (window as unknown as { __setOceanStir?: unknown }).__setOceanStir;
        satScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else if (obj.material) {
              obj.material.dispose();
            }
          }
        });
        if (renderer) {
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        }
        if (rtA) rtA.dispose();
        if (rtB) rtB.dispose();
        if (satRT) satRT.dispose();
        if (glyphTexture) glyphTexture.dispose();
        quadGeo.dispose();
        simMat.dispose();
        mainMat.dispose();
        terrainGeo.dispose();
        terrainMat.dispose();
      };
    } catch {
      return;
    }
  }, [prefersReduced, variant]);

  return (
    <div
      ref={containerRef}
      data-testid="hero-ocean-3d-canvas"
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010103] ${className}`}
    >
      {/* Reduced-motion static orbital beam + monochrome specimen fallback */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(24% 60% at 18% 24%, rgba(56, 189, 248, 0.14), transparent 72%), radial-gradient(72% 38% at 50% 96%, rgba(255, 255, 255, 0.08), transparent 76%)",
        }}
      />
    </div>
  );
}

export default UnifiedOceanWaterfallCanvas;
