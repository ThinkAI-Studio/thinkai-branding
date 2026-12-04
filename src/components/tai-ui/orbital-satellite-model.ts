import * as THREE from "three";

export interface OrbitalSatelliteRig {
  group: THREE.Group;
  update: (simTime: number, fireCharge: number, stir: number, lightMode: number) => void;
  dispose: () => void;
}

function createSolarCellTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, "#061530");
    grad.addColorStop(0.5, "#0d2b5c");
    grad.addColorStop(1, "#071a3c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 256);

    const cols = 8;
    const rows = 4;
    const cw = 512 / cols;
    const ch = 256 / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * ch;

        // Subtle silicon wafer tint variation per cell
        ctx.fillStyle = (r + c) % 2 === 0 ? "rgba(56, 189, 248, 0.05)" : "rgba(15, 23, 42, 0.14)";
        ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);

        // Micro busbars inside cell
        ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
        ctx.lineWidth = 1;
        for (let b = 1; b <= 3; b++) {
          const bx = x + (cw * b) / 4;
          ctx.beginPath();
          ctx.moveTo(bx, y + 3);
          ctx.lineTo(bx, y + ch - 3);
          ctx.stroke();
        }

        // Silver inter-cell grid seams
        ctx.strokeStyle = "rgba(226, 232, 240, 0.52)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);

        bCtx.strokeStyle = "#202020";
        bCtx.lineWidth = 3;
        bCtx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;

  return { map, bump };
}

function createKaptonFoilTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#b87c19");
    grad.addColorStop(0.45, "#e5b54b");
    grad.addColorStop(0.75, "#f5d47a");
    grad.addColorStop(1, "#a66d14");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, 256, 256);

    // Deterministic thermal MLI foil diamond crinkles
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        const s = Math.sin(x * 0.27 + y * 0.43) * 0.5 + 0.5;
        ctx.strokeStyle = s > 0.5 ? "rgba(255, 245, 204, 0.26)" : "rgba(92, 52, 6, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y + 8);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x + 16, y + 8);
        ctx.lineTo(x + 8, y + 16);
        ctx.closePath();
        ctx.stroke();

        const gVal = Math.round(95 + s * 115);
        bCtx.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
        bCtx.fillRect(x + 2, y + 2, 12, 12);
      }
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;

  return { map, bump };
}

function createTitaniumBusTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2b3444";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();

      ctx.strokeStyle = "rgba(226, 232, 240, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + 2);
      ctx.lineTo(256, y + 2);
      ctx.stroke();
    }
    // Radiator louver pattern
    for (let x = 24; x < 232; x += 26) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.fillRect(x, 40, 12, 176);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildRealisticOrbitalSatellite(): OrbitalSatelliteRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const solarTex = createSolarCellTexture();
  const kaptonTex = createKaptonFoilTexture();
  const titaniumTex = createTitaniumBusTexture();
  textures.push(solarTex.map, solarTex.bump, kaptonTex.map, kaptonTex.bump, titaniumTex);

  const kaptonMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: kaptonTex.map,
      bumpMap: kaptonTex.bump,
      bumpScale: 0.03,
      metalness: 0.86,
      roughness: 0.30,
    })
  );

  const titaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: titaniumTex,
      color: 0xd5dee8,
      metalness: 0.84,
      roughness: 0.28,
    })
  );

  const carbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2633,
      metalness: 0.62,
      roughness: 0.42,
    })
  );

  const dishWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe9eef5,
      metalness: 0.25,
      roughness: 0.36,
      side: THREE.DoubleSide,
    })
  );

  const solarMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: solarTex.map,
      bumpMap: solarTex.bump,
      bumpScale: 0.015,
      metalness: 0.72,
      roughness: 0.20,
      emissive: new THREE.Color(0x091d3d),
      emissiveIntensity: 0.28,
    })
  );

  const emitterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 2.2,
      metalness: 0.2,
      roughness: 0.1,
    })
  );

  const capacitorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 1.4,
      metalness: 0.5,
      roughness: 0.2,
    })
  );

  const strobeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );

  // 1. Main Octagonal Spacecraft Bus (gold Kapton MLI + titanium end rings)
  const busMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.39, 0.68, 8)),
    kaptonMat
  );
  group.add(busMesh);

  const topCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 8)),
    titaniumMat
  );
  topCollar.position.y = 0.35;
  group.add(topCollar);

  const bottomCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.41, 0.40, 0.08, 8)),
    titaniumMat
  );
  bottomCollar.position.y = -0.34;
  group.add(bottomCollar);

  // Carbon-fiber vertical ribs & side radiator panels
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.72, 0.045));
  for (let i = 0; i < 4; i++) {
    const angle = (Math.PI / 4) + (i * Math.PI) / 2;
    const rib = new THREE.Mesh(ribGeo, carbonMat);
    rib.position.set(Math.cos(angle) * 0.36, 0, Math.sin(angle) * 0.36);
    rib.rotation.y = -angle;
    group.add(rib);
  }

  const radiatorGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.44, 0.04));
  const frontRadiator = new THREE.Mesh(radiatorGeo, titaniumMat);
  frontRadiator.position.set(0, 0.02, 0.365);
  group.add(frontRadiator);

  const backRadiator = new THREE.Mesh(radiatorGeo, titaniumMat);
  backRadiator.position.set(0, 0.02, -0.365);
  group.add(backRadiator);

  // 2. Dual Wide Articulated Solar Wings (3 segments each side, total span ~2.52 units)
  const wingsPivot = new THREE.Group();
  wingsPivot.position.y = 0.04;
  group.add(wingsPivot);

  const mastGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.86, 12));
  mastGeo.rotateZ(Math.PI / 2);

  const segFrameGeo = trackGeo(new THREE.BoxGeometry(0.29, 0.022, 0.58));
  const segCellsGeo = trackGeo(new THREE.BoxGeometry(0.265, 0.028, 0.54));
  const hingeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 10));
  hingeGeo.rotateX(Math.PI / 2);

  for (const side of [-1, 1] as const) {
    const wing = new THREE.Group();
    wing.rotation.x = 0.24; // tilt arrays gently toward viewer light

    const yoke = new THREE.Mesh(mastGeo, titaniumMat);
    yoke.position.set(side * 0.76, 0, 0);
    wing.add(yoke);

    for (let s = 0; s < 3; s++) {
      const centerX = side * (0.48 + s * 0.305);
      const frame = new THREE.Mesh(segFrameGeo, carbonMat);
      frame.position.set(centerX, 0, 0);
      wing.add(frame);

      const cells = new THREE.Mesh(segCellsGeo, solarMat);
      cells.position.set(centerX, 0.002, 0);
      wing.add(cells);

      if (s > 0) {
        for (const hz of [-0.21, 0.21]) {
          const hinge = new THREE.Mesh(hingeGeo, titaniumMat);
          hinge.position.set(centerX - side * 0.152, 0, hz);
          wing.add(hinge);
        }
      }
    }

    // Wing-tip aerospace strobe LED
    const strobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 10, 10)), strobeMat);
    strobe.position.set(side * 1.25, 0.02, 0);
    wing.add(strobe);

    wingsPivot.add(wing);
  }

  // 3. Upper Parabolic High-Gain Dish & Optical Star Tracker Deck (+Y)
  const dishAssembly = new THREE.Group();
  dishAssembly.position.set(-0.08, 0.44, 0.06);
  dishAssembly.rotation.set(0.32, 0.25, 0.18);
  group.add(dishAssembly);

  const dishProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = t * 0.34;
    const y = t * t * 0.14;
    dishProfile.push(new THREE.Vector2(r, y));
  }
  const dishMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(dishProfile, 28)), dishWhiteMat);
  dishAssembly.add(dishMesh);

  const feedMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.018, 0.22, 10)), titaniumMat);
  feedMast.position.y = 0.11;
  dishAssembly.add(feedMast);

  const feedCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.024, 0.04, 12)), kaptonMat);
  feedCap.position.y = 0.22;
  dishAssembly.add(feedCap);

  // Star tracker optical hood
  const starTracker = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.14, 14)), carbonMat);
  starTracker.position.set(0.21, 0.43, 0.14);
  starTracker.rotation.set(0.45, 0, -0.35);
  group.add(starTracker);

  // 4. Nadir Laser Collimator Turret (-Y -> downward vertical beam aperture at y = -0.66)
  const collimator = new THREE.Group();
  collimator.position.y = -0.38;
  group.add(collimator);

  const turretHousing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.14, 16)),
    carbonMat
  );
  turretHousing.position.y = -0.05;
  collimator.add(turretHousing);

  const barrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.13, 0.095, 0.18, 16)),
    titaniumMat
  );
  barrel.position.y = -0.17;
  collimator.add(barrel);

  // 3 Concentric Emissive Plasma Capacitor Rings around the collimator barrel
  const capRadii = [0.145, 0.128, 0.112];
  const capYs = [-0.11, -0.17, -0.23];
  for (let i = 0; i < capRadii.length; i++) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(capRadii[i], 0.014, 10, 28)),
      capacitorMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = capYs[i];
    collimator.add(ring);
  }

  // Recessed Optical Laser Lens at exact nadir tip (world y = -0.655)
  const lensMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.088, 20, 14)),
    emitterMat
  );
  lensMesh.scale.set(1, 0.45, 1);
  lensMesh.position.y = -0.27;
  collimator.add(lensMesh);

  // 4 Corner RCS Attitude Thruster Cones
  const thrusterGeo = trackGeo(new THREE.ConeGeometry(0.028, 0.065, 10));
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const nozzle = new THREE.Mesh(thrusterGeo, titaniumMat);
      nozzle.position.set(sx * 0.34, -0.30, sz * 0.34);
      nozzle.rotation.z = sx * -0.45;
      nozzle.rotation.x = sz * 0.45;
      group.add(nozzle);
    }
  }

  const cyanColor = new THREE.Color(0x38bdf8);
  const crimsonColor = new THREE.Color(0xdc2626);
  const magmaColor = new THREE.Color(0xf97316);
  const activeCol = new THREE.Color();

  return {
    group,
    update(simTime: number, fireCharge: number, stir: number, lightMode: number) {
      activeCol.copy(cyanColor).lerp(crimsonColor, lightMode);
      if (stir > 0.05) {
        activeCol.lerp(magmaColor, Math.min(1, stir * 0.85));
      }

      emitterMat.emissive.copy(activeCol);
      emitterMat.emissiveIntensity = 1.6 + fireCharge * 1.9 + stir * 1.6 + Math.sin(simTime * 5.0) * 0.25;

      capacitorMat.emissive.copy(activeCol);
      capacitorMat.emissiveIntensity = 0.9 + fireCharge * 1.2 + stir * 1.1;

      strobeMat.emissive.copy(activeCol);
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(simTime * 4.2), 6.0);
      strobeMat.emissiveIntensity = 0.45 + pulse * 2.4;

      wingsPivot.rotation.x = Math.sin(simTime * 0.45) * 0.05;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
