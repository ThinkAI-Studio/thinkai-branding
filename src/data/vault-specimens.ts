export type VaultSpecimenCategory = "backgrounds" | "templates" | "skills";

export interface VaultSpecimen {
  slug: string;
  code: string;
  category: VaultSpecimenCategory;
  titleEn: string;
  titleVi: string;
  summaryEn: string;
  summaryVi: string;
  stack: string[];
  previewPath: string;
  previewImages: {
    dark: string;
    light: string;
  };
  provenance: {
    sourceName: string;
    sourceUrl: string;
    author: string;
    license: "MIT";
    licenseUrl: string;
    revision: string;
  };
  reaEvidence: {
    domNodes: number;
    axNodes: number;
    scriptsAnalyzed: number;
    consoleErrors: number;
    externalOrigins: number;
    listenersSummary: string;
    reducedMotionSupported: boolean;
    auditStatus: "CLEAN · 0 UPSTREAM LEAKS";
  };
  masterPrompt: string;
}

export const VAULT_SPECIMENS: VaultSpecimen[] = [
  {
    slug: "thinkai-orbital-radar",
    code: "VLT-BG-01",
    category: "backgrounds",
    titleEn: "ThinkAI Orbital Radar",
    titleVi: "ThinkAI Orbital Radar",
    summaryEn:
      "WebGL2 OKLab polar radar shader with 6px quantized echoes, hairline bearing rings, and instant Obsidian/Light Paper switching.",
    summaryVi:
      "Shader WebGL2 hệ màu OKLab dạng radar cực với lưới echo 6px, vòng bearing mảnh và đổi cực Obsidian / Light Paper tức thì.",
    stack: ["WebGL2 GLSL", "OKLab", "React 19", "Zero Deps"],
    previewPath: "/vault/preview/thinkai-orbital-radar",
    previewImages: {
      dark: "/vault/thinkai-orbital-radar-dark.png",
      light: "/vault/thinkai-orbital-radar-light.png",
    },
    provenance: {
      sourceName: "PixilUI Radar",
      sourceUrl: "https://pixilui.com/backgrounds/radar",
      author: "Designpixil / Anant Jain",
      license: "MIT",
      licenseUrl: "https://pixilui.com/backgrounds/files/LICENSE.txt",
      revision: "pixilui-radar-2026",
    },
    reaEvidence: {
      domNodes: 153,
      axNodes: 67,
      scriptsAnalyzed: 22,
      consoleErrors: 0,
      externalOrigins: 0,
      listenersSummary: "canvas: webglcontextlost + ResizeObserver + IntersectionObserver",
      reducedMotionSupported: true,
      auditStatus: "CLEAN · 0 UPSTREAM LEAKS",
    },
    masterPrompt: `# Master Prompt: ThinkAI Orbital Radar (MIT + REA Verified)

## 1. Metadata & MIT Provenance
- Specimen ID: \`thinkai-orbital-radar\`
- Upstream Source: PixilUI Radar (MIT License) — https://pixilui.com/backgrounds/radar
- Upstream Attribution (REQUIRED in file header):
  \`Copyright (c) 2026 Designpixil. Shaders and OKLab engine by Anant Jain (MIT).\`
- Asset Policy: Zero external poster images; pure GPU shader + theme fallback surface.

## 2. Design Tokens & Dual-Theme OKLab Polarity
- Dark Obsidian stops (hex -> OKLab): \`["#010103", "#070c14", "#0e1b2a", "#1c4a6b", "#38bdf8", "#e8f6ff"]\`
- Light Paper stops (hex -> OKLab): \`["#f4f5f7", "#e2e8f0", "#cbd5e1", "#94a3b8", "#dc2626", "#0f172a"]\`
- Surface & Hairline borders:
  - Dark frame: \`bg-[#010103] border-white/[0.1] text-[#ededed]\`
  - Light frame: \`bg-[#f4f5f7] border-slate-900/15 text-slate-900\`
- Overlay HUD typography: Monospace \`11px\` uppercase \`tracking-[0.16em]\` + Display headline \`tracking-[-0.04em]\`.

## 3. Layout & Responsive Geometry
- Root container: \`relative w-full min-h-[460px] sm:min-h-[540px] rounded-2xl overflow-hidden border\`.
- Canvas layer: \`absolute inset-0 w-full h-full block pointer-events-none\` with WebGL2 DPR clamped \`Math.min(2, devicePixelRatio || 1)\`.
- Mobile breakpoint in GLSL (\`mob = step(S.x, 700.)\`): shifts radar pivot from bottom-right \`(0.9W, 0.98H)\` to \`(0.7W, 1.05H)\` so foreground copy stays readable.

## 4. Shader, Motion & REA Runtime Contract
- Observed via REA CDP (\`/vault/preview/thinkai-orbital-radar\`): \`153\` DOM nodes, \`0\` console errors, \`0\` external asset origins, native \`webglcontextlost\` listener attached cleanly on \`<canvas>\`.
- Reactive theme sync: subscribe to \`html[data-theme]\` via \`MutationObserver\` + custom theme events and re-upload \`uLab\` uniform live via \`player.set({ stops })\` without recreating the WebGL2 context.
- Battery & accessibility guardrails:
  - Render 1 static frame under \`prefers-reduced-motion: reduce\`.
  - Pause RAF loop when off-screen (\`IntersectionObserver\`) or tab hidden (\`document.hidden\`).
  - Release GL context cleanly on unmount via \`WEBGL_lose_context\`.

## 5. Anti-Slop Negative Guardrails
- NO \`any\`, NO \`@ts-ignore\`, NO \`eslint-disable\` around GL utilities.
- NO hotlinked external \`.webp\` posters or fonts.
- NO translucent blur slabs over the hero heading, NO 2-word gradient text, NO em-dash (\`—\`) spam in copy.

## 6. Verification Checklist
1. \`tsc --noEmit\` & \`eslint\` pass with 0 errors.
2. Theme toggle swaps Dark Obsidian (#38bdf8 sweep) <-> Light Paper (#dc2626 sweep) without page reload.
3. No horizontal overflow on 390px and 1440px viewports; \`console.error\` count stays 0.`,
  },
  {
    slug: "thinkai-topographic-contours",
    code: "VLT-BG-02",
    category: "backgrounds",
    titleEn: "ThinkAI Topographic Contours",
    titleVi: "ThinkAI Topographic Contours",
    summaryEn:
      "Five-octave simplex noise ridge shaded with fwidth() anti-aliased iso-lines, reactive OKLab polarity, and zero bitmap weight.",
    summaryVi:
      "Địa hình FBM 5 tầng vẽ đường đồng mức chống răng cưa bằng fwidth(), tự thích ứng Dark/Light và không tốn dung lượng ảnh.",
    stack: ["WebGL2 GLSL", "fwidth() ISO", "React 19", "OKLab"],
    previewPath: "/vault/preview/thinkai-topographic-contours",
    previewImages: {
      dark: "/vault/thinkai-topographic-contours-dark.png",
      light: "/vault/thinkai-topographic-contours-light.png",
    },
    provenance: {
      sourceName: "PixilUI Contours",
      sourceUrl: "https://pixilui.com/backgrounds/contours",
      author: "Designpixil / Anant Jain",
      license: "MIT",
      licenseUrl: "https://pixilui.com/backgrounds/files/LICENSE.txt",
      revision: "pixilui-contours-2026",
    },
    reaEvidence: {
      domNodes: 149,
      axNodes: 67,
      scriptsAnalyzed: 18,
      consoleErrors: 0,
      externalOrigins: 0,
      listenersSummary: "canvas: webglcontextlost + ResizeObserver + IntersectionObserver",
      reducedMotionSupported: true,
      auditStatus: "CLEAN · 0 UPSTREAM LEAKS",
    },
    masterPrompt: `# Master Prompt: ThinkAI Topographic Contours (MIT + REA Verified)

## 1. Metadata & MIT Provenance
- Specimen ID: \`thinkai-topographic-contours\`
- Upstream Source: PixilUI Contours (MIT License) — https://pixilui.com/backgrounds/contours
- Upstream Attribution (REQUIRED in file header):
  \`Copyright (c) 2026 Designpixil. Shaders and OKLab engine by Anant Jain (MIT).\`
- Asset Policy: Pure procedural WebGL2 fragment shader; zero bitmap textures.

## 2. Design Tokens & Dual-Theme OKLab Polarity
- Dark Obsidian stops: \`["#010103", "#0c1824", "#38bdf8", "#e8f6ff"]\`
- Light Paper stops: \`["#f4f5f7", "#cbd5e1", "#dc2626", "#0f172a"]\`
- Contour ink hierarchy:
  - Minor contour bands: \`iso(lv, 1.0)\` weighted at \`mix(0.16, 0.60, e)\`.
  - Major index contours every 5th band: \`iso(lv / 5.0, 1.6)\` highlighted toward \`stop(3)\`.
- Sub-pixel dithering grain clamped at \`0.025\` in device pixels to eliminate banding in deep Obsidian darks.

## 3. Layout & Responsive Geometry
- Container: \`rounded-2xl border min-h-[460px] sm:min-h-[540px]\` with asymmetric left-anchored editorial typography clearing the right-side Gaussian elevation ridge.
- Analytic derivative \`fwidth(f)\` guarantees consistent line stroke sharpness across 1x monitors and 2x Retina displays.

## 4. Shader, Motion & REA Runtime Contract
- Observed via REA CDP (\`/vault/preview/thinkai-topographic-contours\`): \`149\` DOM nodes, \`67\` accessibility nodes, \`0\` console errors, \`0\` external network origins.
- Motion speed drifts slowly via \`T * 0.006\`; automatically halts into a clean still snapshot under \`prefers-reduced-motion: reduce\` or off-screen scroll.

## 5. Anti-Slop Negative Guardrails
- NO glowing neon CSS shadows behind typography.
- NO external font/image CDN dependencies.
- Preserve strict left-aligned visual hierarchy without decorative floating pills covering contour lines.

## 6. Verification Checklist
1. Confirm \`data-failed\` never triggers in WebGL2-capable browsers; verify solid theme color fallback when WebGL2 is disabled.
2. Toggle Dark/Light theme and verify contour readability against left headline block.`,
  },
  {
    slug: "thinkai-bento-telemetry",
    code: "VLT-UI-03",
    category: "templates",
    titleEn: "ThinkAI Bento Telemetry",
    titleVi: "ThinkAI Bento Telemetry",
    summaryEn:
      "Asymmetric 2:1 infrastructure status grid replacing stock imagery and SaaS personas with concentric Obsidian/Light diagnostic cards.",
    summaryVi:
      "Lưới bento bất đối xứng 2:1 thay thế hoàn toàn ảnh stock bằng các card chẩn đoán đồng tâm chuẩn Obsidian / Light Paper.",
    stack: ["Next.js 16", "Tailwind v4", "Concentric UI", "WCAG AA"],
    previewPath: "/vault/preview/thinkai-bento-telemetry",
    previewImages: {
      dark: "/vault/thinkai-bento-telemetry-dark.png",
      light: "/vault/thinkai-bento-telemetry-light.png",
    },
    provenance: {
      sourceName: "Tailark Dusk Features Four",
      sourceUrl:
        "https://github.com/tailark/blocks/blob/main/registry/bases/base/dusk/blocks/features/four.tsx",
      author: "Tailark / Irung / Contributors",
      license: "MIT",
      licenseUrl: "https://github.com/tailark/blocks/blob/main/LICENCE.md",
      revision: "8139698115c1341bfd2e3e286c04bb4d8146f472",
    },
    reaEvidence: {
      domNodes: 224,
      axNodes: 128,
      scriptsAnalyzed: 22,
      consoleErrors: 0,
      externalOrigins: 0,
      listenersSummary: "theme-toggle button: native React click handler",
      reducedMotionSupported: true,
      auditStatus: "CLEAN · 0 UPSTREAM LEAKS",
    },
    masterPrompt: `# Master Prompt: ThinkAI Bento Telemetry (MIT + REA Verified)

## 1. Metadata & MIT Provenance
- Specimen ID: \`thinkai-bento-telemetry\`
- Upstream Source: Tailark \`dusk/blocks/features/four.tsx\` (MIT License, commit \`8139698\`)
- Upstream Attribution: Keep MIT notice pointing to https://github.com/tailark/blocks/blob/main/LICENCE.md.
- Originality Refactored: 100% removed external Unsplash photos and placeholder persona cards; replaced with systems/cluster observability telemetry.

## 2. Design Tokens & Dual-Theme Surface Ladder
- Outer shell: \`rounded-2xl tai-micro-bevel border\` (\`#090b10\` dark / \`#ffffff\` light)
- Inner panels: \`rounded-xl border\` (\`#050609\` dark / \`bg-slate-50\` light)
- Concentric micro-cards & telemetry tiles: \`rounded-lg border\` (\`#090b10\` dark / \`#ffffff\` light)
- Tabular numeric metrics: enforce \`.tai-tabular\` (\`font-variant-numeric: tabular-nums\`) for latencies, RSS memory, and uptime percentages.

## 3. Layout & Concentric Geometry
- Asymmetric CSS Grid: \`grid-cols-1 lg:grid-cols-3 gap-5\` with primary telemetry panel \`lg:col-span-2\` and compact drift guard panel \`1\` col.
- Nested cards strictly preserve stepping radius proportions (\`16px -> 12px -> 8px\`) to obey the Concentric Curvature Law.

## 4. Accessibility & REA Runtime Contract
- Observed via REA CDP (\`/vault/preview/thinkai-bento-telemetry\`): \`224\` DOM nodes, \`128\` accessibility nodes, \`0\` console errors, \`0\` third-party network requests.
- Theme state reads synchronously via \`useSyncExternalStore\` + \`MutationObserver\` so Light Paper and Obsidian Dark swap cleanly with zero layout shift.

## 5. Anti-Slop Negative Guardrails
- NO symmetric 3-equal SaaS icon cards.
- NO \`backdrop-blur-xl\` glassmorphism boxes or floating \`blur-xl contrast-200\` portrait glow halos.
- NO Unsplash/external CDN dependencies, NO 2-word gradient headlines, NO em-dashes (\`—\`).

## 6. Verification Checklist
1. Grep component source: 0 occurrences of \`unsplash.com\` or upstream persona text.
2. Verify \`scrollWidth <= innerWidth\` at both 390px mobile and 1280px desktop.
3. Verify WCAG text contrast >= 4.5:1 on both Dark Obsidian and Light Paper surfaces.`,
  },
];
