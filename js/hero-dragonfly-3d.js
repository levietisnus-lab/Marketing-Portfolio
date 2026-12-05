/**
 * Ultra-Detailed Anatomically Sculpted 3D Dragonfly (Anisoptera / Emperor Dragonfly)
 * Light-Mode WASP Studio Hero Edition — Cinema4D / Spline Studio PBR Quality:
 * - High-contrast Studio Softbox + Negative-Fill PMREM HDRI + PCFSoftShadowMap self-shadowing
 * - Procedural 1K Chitin Armor Albedo/Bump/Roughness Maps (thoracic pleural seams, dorsal carina,
 *   S1-S10 abdominal segment chevron markings & micro-chitin grain)
 * - Wrap-around Deep Obsidian Compound Eyes with hexagonal ommatidia bump + 3 glossy ocelli jewels
 * - Sculpted Frons, Postclypeus, Mandibles, Prothorax Collar & 4 Axillary Wing Sockets
 * - 4 Corrugated 2K Veined Glass Wings reinforced with real 3D physical Costal & Radial Spar tubes
 * - 6 Armored Raptorial Legs (Coxa, Trochanter, Spiny Femur, Spiny Tibia, 3-segment Tarsus + Claws)
 * - Auto-pauses completely in Dark Mode (0% GPU cost when Dark Mode classic Hero is active)
 */
(function () {
  'use strict';

  if (typeof window.THREE === 'undefined') return;
  const THREE = window.THREE;

  const mount = document.getElementById('hero-dragonfly-stage');
  if (!mount) return;

  // ============================================================================
  // 1. HIGH-CONTRAST STUDIO SOFTBOX + NEGATIVE-FILL HDRI (CREATES DEEP 3D FORM)
  // ============================================================================
  function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    // Mid-cool studio backdrop (NOT bright white — essential so metallic/ceramic bevels show rich dark-to-bright gradients!)
    envScene.background = new THREE.Color(0x8c95a0);

    // Overhead crisp rectangular key softbox
    const topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 9),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    topBox.position.set(1, 9.5, 3);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    // Left vertical specular rim strip (traces crisp white specular highlight along eyes & thorax!)
    const leftStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 13),
      new THREE.MeshBasicMaterial({ color: 0xf8fbff, side: THREE.DoubleSide })
    );
    leftStrip.position.set(-10, 3.5, 5.5);
    leftStrip.lookAt(0, 0, 0);
    envScene.add(leftStrip);

    // Back-right rim accent strip
    const backRim = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 10),
      new THREE.MeshBasicMaterial({ color: 0xdfe7f0, side: THREE.DoubleSide })
    );
    backRim.position.set(9.5, 4.5, -5.5);
    backRim.lookAt(0, 0, 0);
    envScene.add(backRim);

    // Strong dark negative-fill panels on underside & sides (gives Spline/Octane sculptural shadows!)
    const negFrontLow = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshBasicMaterial({ color: 0x161a20, side: THREE.DoubleSide })
    );
    negFrontLow.position.set(-5, -6.5, 6);
    negFrontLow.lookAt(0, 0, 0);
    envScene.add(negFrontLow);

    const negBack = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshBasicMaterial({ color: 0x101318, side: THREE.DoubleSide })
    );
    negBack.position.set(0, -3, -11);
    negBack.lookAt(0, 0, 0);
    envScene.add(negBack);

    const negFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.MeshBasicMaterial({ color: 0x252b33, side: THREE.DoubleSide })
    );
    negFloor.position.set(0, -8, 0);
    negFloor.rotation.x = -Math.PI / 2;
    envScene.add(negFloor);

    const envRT = pmrem.fromScene(envScene, 0.03);
    pmrem.dispose();
    return envRT.texture;
  }

  // ============================================================================
  // 2. PROCEDURAL CHITIN ARMOR MAPS (THORAX & ABDOMEN SEAMS, CHEVRONS, GRAIN)
  // ============================================================================
  function createThoraxChitinTextures() {
    const w = 1024;
    const h = 1024;
    const colC = document.createElement('canvas');
    colC.width = w; colC.height = h;
    const ctx = colC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = w; bumpC.height = h;
    const bctx = bumpC.getContext('2d');

    // Base silver-titanium metallic ceramic gradient
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#bfc7d1');
    g.addColorStop(0.35, '#d5dce4');
    g.addColorStop(0.7, '#c2cad4');
    g.addColorStop(1, '#9ca5b1');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Subtle chitin micro-grain pores
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 0.8 + Math.random() * 1.8;
      const v = 110 + Math.floor(Math.random() * 35);
      bctx.fillStyle = `rgb(${v},${v},${v})`;
      bctx.fillRect(x, y, r, r);
    }

    // Authentic oblique thoracic pleural armor plates & recessed seam sutures!
    const sutures = [220, 440, 680, 860];
    sutures.forEach((sx, idx) => {
      // Dark sculpted pleural stripe beside seam (authentic Anisoptera thoracic markings)
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(42, 48, 56, 0.34)' : 'rgba(58, 66, 76, 0.24)';
      ctx.lineWidth = idx % 2 === 0 ? 34 : 22;
      ctx.beginPath();
      ctx.moveTo(sx - 60, 0);
      ctx.bezierCurveTo(sx + 20, h * 0.35, sx - 25, h * 0.7, sx + 55, h);
      ctx.stroke();

      // Crisp recessed armor seam line
      ctx.strokeStyle = 'rgba(20, 24, 30, 0.65)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Bump recess along seam
      bctx.strokeStyle = '#202020';
      bctx.lineWidth = 7;
      bctx.beginPath();
      bctx.moveTo(sx - 60, 0);
      bctx.bezierCurveTo(sx + 20, h * 0.35, sx - 25, h * 0.7, sx + 55, h);
      bctx.stroke();

      // Highlight bevel edge next to seam
      bctx.strokeStyle = '#d4d4d4';
      bctx.lineWidth = 3;
      bctx.beginPath();
      bctx.moveTo(sx - 54, 0);
      bctx.bezierCurveTo(sx + 26, h * 0.35, sx - 19, h * 0.7, sx + 61, h);
      bctx.stroke();
    });

    // Dorsal carina dark spine line (around v=0.25)
    ctx.fillStyle = 'rgba(28, 33, 40, 0.42)';
    ctx.fillRect(0, h * 0.23, w, h * 0.04);
    bctx.fillStyle = '#e8e8e8';
    bctx.fillRect(0, h * 0.24, w, h * 0.02);

    const map = new THREE.CanvasTexture(colC);
    map.anisotropy = 8;
    const bump = new THREE.CanvasTexture(bumpC);
    bump.anisotropy = 8;
    return { map, bump };
  }

  function createAbdomenSegmentTextures() {
    const w = 512;
    const h = 512;
    const colC = document.createElement('canvas');
    colC.width = w; colC.height = h;
    const ctx = colC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = w; bumpC.height = h;
    const bctx = bumpC.getContext('2d');

    // Silver-titanium tergite gradient (darker at posterior articulation lip)
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#6a737f');
    g.addColorStop(0.12, '#cfd6df');
    g.addColorStop(0.55, '#dde3ea');
    g.addColorStop(0.86, '#aeb7c2');
    g.addColorStop(1, '#4b535e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Recessed transverse carina ring across each segment (authentic dragonfly armor detail!)
    ctx.fillStyle = 'rgba(26, 31, 38, 0.55)';
    ctx.fillRect(w * 0.28, 0, 7, h);
    bctx.fillStyle = '#242424';
    bctx.fillRect(w * 0.28, 0, 8, h);

    // Dorsal & lateral graphite armor bands (makes each S1-S10 segment unmistakably detailed!)
    ctx.fillStyle = 'rgba(34, 40, 48, 0.48)';
    ctx.fillRect(0, h * 0.21, w, h * 0.08); // Dorsal keel band
    ctx.fillStyle = 'rgba(42, 48, 56, 0.30)';
    ctx.fillRect(w * 0.45, h * 0.46, w * 0.45, h * 0.08); // Lateral spot R
    ctx.fillRect(w * 0.45, h * 0.94, w * 0.45, h * 0.06); // Lateral spot L

    // Ventral sternite seam
    ctx.fillStyle = 'rgba(24, 28, 34, 0.46)';
    ctx.fillRect(0, h * 0.72, w, h * 0.06);

    // Fine micro-ridges on bump map
    bctx.fillStyle = '#d8d8d8';
    bctx.fillRect(0, h * 0.24, w, 8);
    bctx.fillStyle = '#2c2c2c';
    bctx.fillRect(w * 0.94, 0, w * 0.06, h);

    const map = new THREE.CanvasTexture(colC);
    map.anisotropy = 8;
    const bump = new THREE.CanvasTexture(bumpC);
    bump.anisotropy = 8;
    return { map, bump };
  }

  // ============================================================================
  // 3. MACRO HEXAGONAL OMMATIDIA COMPOUND EYE PBR SUITE (ALBEDO + BUMP + ROUGHNESS)
  //    Authentic Anisoptera dual-zone facets (larger dorsal sky-hunting lenses +
  //    finer ventral facets), dark inter-facet chitin grooves & glassy domes!
  // ============================================================================
  function createCompoundEyeMaps() {
    const size = 1024;
    const colC = document.createElement('canvas');
    colC.width = size; colC.height = size;
    const ctx = colC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = size; bumpC.height = size;
    const bctx = bumpC.getContext('2d');

    const roughC = document.createElement('canvas');
    roughC.width = size; roughC.height = size;
    const rctx = roughC.getContext('2d');

    // Deep glossy obsidian base with subtle equatorial graphite-titanium sheen
    const bgGrad = ctx.createLinearGradient(0, 0, 0, size);
    bgGrad.addColorStop(0.00, '#05070a');
    bgGrad.addColorStop(0.28, '#0c1017');
    bgGrad.addColorStop(0.48, '#161d28'); // Subtle dorsal-equatorial metallic sheen
    bgGrad.addColorStop(0.54, '#090d13'); // Equatorial horizon band
    bgGrad.addColorStop(0.78, '#0e131c');
    bgGrad.addColorStop(1.00, '#040508');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Inter-facet groove defaults: recessed dark in bump, matte in roughness
    bctx.fillStyle = '#080808';
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#d8d8d8';
    rctx.fillRect(0, 0, size, size);

    // Draw crisp true hexagonal honeycomb ommatidia (larger in dorsal half, finer in ventral half!)
    function drawHexFacet(cx, cy, r, dorsalBoost) {
      const drawHex = (c2d, rad) => {
        c2d.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + Math.cos(a) * rad;
          const py = cy + Math.sin(a) * rad;
          if (k === 0) c2d.moveTo(px, py);
          else c2d.lineTo(px, py);
        }
        c2d.closePath();
      };

      // 1. Albedo: deep rich obsidian rim + sleek slate-graphite jewel lens dome + crisp glint
      const jitter = ((Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1 + 1) % 1;
      const hi = Math.round(34 + dorsalBoost * 24 + jitter * 14);
      const mid = Math.round(13 + dorsalBoost * 9 + jitter * 6);

      const cg = ctx.createRadialGradient(cx - r * 0.22, cy - r * 0.24, r * 0.06, cx, cy, r * 0.94);
      cg.addColorStop(0.00, `rgb(${hi + 28}, ${hi + 36}, ${hi + 48})`);
      cg.addColorStop(0.30, `rgb(${hi}, ${hi + 6}, ${hi + 14})`);
      cg.addColorStop(0.72, `rgb(${mid}, ${mid + 3}, ${mid + 8})`);
      cg.addColorStop(0.94, '#05070b');
      cg.addColorStop(1.00, '#020305');
      ctx.fillStyle = cg;
      drawHex(ctx, r * 0.94);
      ctx.fill();

      // Crisp dark chitin lattice border between neighboring facets
      ctx.strokeStyle = 'rgba(2, 3, 6, 0.94)';
      ctx.lineWidth = Math.max(1.1, r * 0.13);
      ctx.stroke();

      // 2. Bump: bold spherical dome inside each hexagon so HDRI breaks into sparkling jewel facets!
      const bg = bctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r * 0.92);
      bg.addColorStop(0.00, '#ffffff');
      bg.addColorStop(0.55, '#bcbcbc');
      bg.addColorStop(0.84, '#424242');
      bg.addColorStop(1.00, '#050505');
      bctx.fillStyle = bg;
      drawHex(bctx, r * 0.92);
      bctx.fill();

      // 3. Roughness: mirror-glossy lens center (#0c0c0c) vs matte groove edge (#dcdcdc)
      const rg = rctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r * 0.92);
      rg.addColorStop(0.00, '#0a0a0a');
      rg.addColorStop(0.70, '#202020');
      rg.addColorStop(0.90, '#9a9a9a');
      rg.addColorStop(1.00, '#dcdcdc');
      rctx.fillStyle = rg;
      drawHex(rctx, r * 0.92);
      rctx.fill();
    }

    // Upper dorsal zone (y: 0 -> 540): refined sky-spotting hexagonal ommatidia
    const rTop = 11.8;
    const dxTop = rTop * 1.732;
    const dyTop = rTop * 1.5;
    for (let row = -1; row * dyTop <= 545; row++) {
      const cy = row * dyTop;
      const dorsalBoost = 0.55 + 0.45 * Math.sin(Math.min(1, Math.max(0, cy / 540)) * Math.PI);
      for (let col = -1; col * dxTop <= size + dxTop; col++) {
        const cx = col * dxTop + (row % 2 === 0 ? 0 : dxTop * 0.5);
        drawHexFacet(cx, cy, rTop, dorsalBoost);
      }
    }

    // Lower ventral zone (y: 545 -> 1024): finer tightly-packed ommatidia (real Anisoptera anatomy!)
    const rBot = 8.8;
    const dxBot = rBot * 1.732;
    const dyBot = rBot * 1.5;
    for (let row = 0; 545 + row * dyBot <= size + dyBot; row++) {
      const cy = 545 + row * dyBot;
      const ventralBoost = 0.25 + 0.25 * (1 - (cy - 545) / (size - 545));
      for (let col = -1; col * dxBot <= size + dxBot; col++) {
        const cx = col * dxBot + (row % 2 === 0 ? 0 : dxBot * 0.5);
        drawHexFacet(cx, cy, rBot, ventralBoost);
      }
    }

    // Subtle anatomical dark equatorial seam & deep optical pseudopupil shading vignette
    const eqGrad = ctx.createLinearGradient(0, 526, 0, 566);
    eqGrad.addColorStop(0, 'rgba(4, 6, 10, 0)');
    eqGrad.addColorStop(0.5, 'rgba(3, 5, 8, 0.58)');
    eqGrad.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx.fillStyle = eqGrad;
    ctx.fillRect(0, 526, size, 40);

    // Subtle dark optical depth core (pseudopupil impression in forward-lateral zone)
    const pupilGrad = ctx.createRadialGradient(size * 0.52, size * 0.44, 18, size * 0.52, size * 0.44, size * 0.24);
    pupilGrad.addColorStop(0, 'rgba(1, 2, 4, 0.68)');
    pupilGrad.addColorStop(0.55, 'rgba(3, 5, 9, 0.28)');
    pupilGrad.addColorStop(1, 'rgba(3, 5, 9, 0)');
    ctx.fillStyle = pupilGrad;
    ctx.fillRect(0, 0, size, size);

    const configureTex = (canvas, isColor) => {
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.repeat.set(2.2, 1.0);
      t.anisotropy = 8;
      if (isColor) t.encoding = THREE.sRGBEncoding;
      return t;
    };

    return {
      map: configureTex(colC, true),
      bumpMap: configureTex(bumpC, false),
      roughnessMap: configureTex(roughC, false)
    };
  }

  // ============================================================================
  // 4. PHOTOREALISTIC ENTOMOLOGICAL DRAGONFLY WING GENERATOR (2K COLOR + BUMP + ROUGHNESS)
  //    True Sutherland-Hodgman Voronoi polygonal stained-glass cells + real Anisoptera
  //    anatomy: Costa, Subcosta, Radius, Nodus, Antenodal/Postnodal ladder, Arculus,
  //    Discoidal Triangle, Anal Loop, Pterostigma + Brace Vein & subtle iridescent sheen!
  // ============================================================================
  function clipPolyHalfPlane(poly, px, py, nx, ny, d) {
    // Keep points where (x - px)*nx + (y - py)*ny <= d
    const out = [];
    const n = poly.length;
    if (n === 0) return out;
    for (let i = 0; i < n; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % n];
      const da = (a[0] - px) * nx + (a[1] - py) * ny - d;
      const db = (b[0] - px) * nx + (b[1] - py) * ny - d;
      if (da <= 0) {
        out.push(a);
        if (db > 0) {
          const t = da / (da - db);
          out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        }
      } else if (db <= 0) {
        const t = da / (da - db);
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
      }
    }
    return out;
  }

  function createRealisticDragonflyWingMaps(isHind) {
    const w = 1536;
    const h = 768;

    const colC = document.createElement('canvas');
    colC.width = w; colC.height = h;
    const ctx = colC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = w; bumpC.height = h;
    const bctx = bumpC.getContext('2d');

    const roughC = document.createElement('canvas');
    roughC.width = w; roughC.height = h;
    const rctx = roughC.getContext('2d');

    ctx.clearRect(0, 0, w, h);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, 0, w, h);
    rctx.fillStyle = '#181818'; // Ultra-glossy glassy wing cells by default
    rctx.fillRect(0, 0, w, h);

    // Real Anisoptera outline helper (root left x=24, tip right x=1488)
    // Upper costal boundary curve yTop(x) and lower trailing boundary yBot(x)
    const nodusX = isHind ? 730 : 780;
    const nodusY = isHind ? 108 : 112;

    function traceWing(c2d) {
      c2d.beginPath();
      if (!isHind) {
        // Forewing: long slender aerodynamic blade with distinct Nodus indentation
        c2d.moveTo(24, 248);
        c2d.bezierCurveTo(220, 168, 510, 122, nodusX - 10, nodusY - 4);
        c2d.lineTo(nodusX + 12, nodusY + 8); // Real Nodus kink
        c2d.bezierCurveTo(1010, 96, 1300, 102, 1472, 148);
        c2d.bezierCurveTo(1518, 166, 1518, 224, 1464, 276); // Rounded apex
        c2d.bezierCurveTo(1285, 404, 920, 488, 540, 470); // Graceful trailing edge
        c2d.bezierCurveTo(285, 456, 128, 376, 24, 294); // Narrow base
      } else {
        // Hindwing: broader swept anal lobe near thorax
        c2d.moveTo(24, 236);
        c2d.bezierCurveTo(235, 158, 495, 114, nodusX - 10, nodusY - 4);
        c2d.lineTo(nodusX + 12, nodusY + 7);
        c2d.bezierCurveTo(980, 92, 1272, 102, 1446, 156);
        c2d.bezierCurveTo(1498, 178, 1492, 248, 1428, 314);
        c2d.bezierCurveTo(1235, 476, 860, 628, 452, 650); // Wide hindwing anal curve
        c2d.bezierCurveTo(230, 660, 92, 526, 24, 326); // Broad membranule base
      }
      c2d.closePath();
    }

    // Clip all 3 maps to exact dragonfly wing silhouette
    [ctx, bctx, rctx].forEach((c2d) => {
      c2d.save();
      traceWing(c2d);
      c2d.clip();
    });

    // 1. Subtle natural glassy-pearl translucent membrane with slight warm-smoked basal tint
    const memGrad = ctx.createLinearGradient(0, 90, w, isHind ? 640 : 470);
    memGrad.addColorStop(0, 'rgba(138, 146, 156, 0.34)');
    memGrad.addColorStop(0.24, 'rgba(196, 206, 218, 0.22)');
    memGrad.addColorStop(0.55, 'rgba(218, 228, 238, 0.16)');
    memGrad.addColorStop(0.84, 'rgba(192, 204, 218, 0.22)');
    memGrad.addColorStop(1, 'rgba(148, 158, 170, 0.30)');
    ctx.fillStyle = memGrad;
    ctx.fillRect(0, 0, w, h);

    // Authentic subtle smoky-amber basal membranule & hinge tint (real Anisoptera wing root!)
    const baseSpot = ctx.createRadialGradient(42, 286, 10, 128, isHind ? 348 : 300, isHind ? 290 : 195);
    baseSpot.addColorStop(0, 'rgba(38, 42, 48, 0.52)');
    baseSpot.addColorStop(0.45, 'rgba(68, 74, 82, 0.22)');
    baseSpot.addColorStop(1, 'rgba(68, 74, 82, 0)');
    ctx.fillStyle = baseSpot;
    ctx.fillRect(0, 100, 460, 560);

    // 2. TRUE ORGANIC VORONOI STAINED-GLASS CELL TESSELLATION (larger near veins, denser at trailing edge & apex!)
    // Deterministic PRNG so wing pattern is crisp & consistent
    let seed = isHind ? 7919 : 4217;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const seeds = [];
    // Multi-zone anatomical seed distribution:
    // Zone A: Larger structural cells in mid-wing core
    // Zone B: Progressively denser fine mosaic cells toward trailing margin & rounded wingtip
    const yMax = isHind ? 655 : 478;
    for (let y = 148; y < yMax; y += 26) {
      const yNorm = (y - 148) / (yMax - 148);
      // Denser spacing near trailing margin (yNorm > 0.55)
      const stepX = yNorm > 0.62 ? 22 : (yNorm > 0.35 ? 28 : 34);
      for (let x = 52; x < 1495; x += stepX) {
        const xNorm = x / 1500;
        // Skip very top costal ladder band (we draw authentic rectangular antenodal/postnodal ladder there!)
        const costalY = 142 + Math.max(0, (nodusX - x) * 0.145) + (x > nodusX ? (x - nodusX) * 0.04 : 0);
        if (y < costalY + 14) continue;
        // Extra density near wingtip & trailing edge
        const jx = (rand() - 0.5) * stepX * 0.72;
        const jy = (rand() - 0.5) * 20;
        seeds.push([x + jx, y + jy, xNorm, yNorm]);
        if ((xNorm > 0.72 || yNorm > 0.68) && rand() < 0.45) {
          seeds.push([x + jx + stepX * 0.45, y + jy + 11, xNorm, yNorm]);
        }
      }
    }

    // Spatial hash grid for instant O(1) neighbor lookup
    const cellSz = 64;
    const grid = new Map();
    seeds.forEach((s, idx) => {
      const gx = Math.floor(s[0] / cellSz);
      const gy = Math.floor(s[1] / cellSz);
      const key = gx + ',' + gy;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(idx);
    });

    // Subtle iridescent stained-glass micro-tint palette (clearly readable translucent glass depth against #eceef0!)
    const sheenTints = [
      'rgba(145, 162, 182, 0.22)',
      'rgba(168, 182, 198, 0.18)',
      'rgba(182, 174, 196, 0.16)',
      'rgba(138, 156, 174, 0.20)',
      'rgba(205, 216, 228, 0.22)'
    ];

    for (let i = 0; i < seeds.length; i++) {
      const [sx, sy, xN, yN] = seeds[i];
      const gx = Math.floor(sx / cellSz);
      const gy = Math.floor(sy / cellSz);

      // Start with an 8-sided bounding polygon around seed
      const R = 48;
      let poly = [];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        poly.push([sx + Math.cos(a) * R, sy + Math.sin(a) * R]);
      }

      // Clip against all nearby seeds in 3x3 hash neighborhood
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const bucket = grid.get((gx + ox) + ',' + (gy + oy));
          if (!bucket) continue;
          for (let bi = 0; bi < bucket.length; bi++) {
            const j = bucket[bi];
            if (j === i) continue;
            const [tx, ty] = seeds[j];
            const dx = tx - sx;
            const dy = ty - sy;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.001 || dist > R * 2) continue;
            // Perpendicular bisector between S and T
            const mx = (sx + tx) * 0.5;
            const my = (sy + ty) * 0.5;
            poly = clipPolyHalfPlane(poly, mx, my, dx / dist, dy / dist, 0);
            if (poly.length < 3) break;
          }
          if (poly.length < 3) break;
        }
        if (poly.length < 3) break;
      }

      if (poly.length < 3) continue;

      // Shrink vertices slightly toward centroid for organic rounded chitin cell junctions
      let cx = 0, cy = 0;
      for (let k = 0; k < poly.length; k++) { cx += poly[k][0]; cy += poly[k][1]; }
      cx /= poly.length; cy /= poly.length;

      // Draw subtle stained-glass cell membrane sheen + micro-pillow dome on bump map
      ctx.beginPath();
      bctx.beginPath();
      for (let k = 0; k < poly.length; k++) {
        const vx = cx + (poly[k][0] - cx) * 0.96;
        const vy = cy + (poly[k][1] - cy) * 0.96;
        if (k === 0) { ctx.moveTo(vx, vy); bctx.moveTo(vx, vy); }
        else { ctx.lineTo(vx, vy); bctx.lineTo(vx, vy); }
      }
      ctx.closePath();
      bctx.closePath();

      // Subtle iridescent cell fill variation
      ctx.fillStyle = sheenTints[i % sheenTints.length];
      ctx.fill();

      // Slightly recessed glassy center on bump map (so vein walls pop in 3D relief!)
      bctx.fillStyle = '#484848';
      bctx.fill();

      // Crisp dark chitin Voronoi cell walls (calibrated for 1536px -> screen mipmap legibility!)
      const wallWidth = Math.max(2.1, 3.8 - xN * 1.0 - yN * 0.8);
      const wallAlpha = Math.max(0.62, 0.90 - xN * 0.14 - yN * 0.12);
      ctx.strokeStyle = `rgba(14, 18, 24, ${wallAlpha.toFixed(2)})`;
      ctx.lineWidth = wallWidth;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Raised vein ridge on bump map + satin roughness on chitin veins
      bctx.strokeStyle = '#dcdcdc';
      bctx.lineWidth = wallWidth + 1.0;
      bctx.stroke();

      rctx.beginPath();
      for (let k = 0; k < poly.length; k++) {
        if (k === 0) rctx.moveTo(poly[k][0], poly[k][1]);
        else rctx.lineTo(poly[k][0], poly[k][1]);
      }
      rctx.closePath();
      rctx.strokeStyle = '#686868';
      rctx.lineWidth = wallWidth + 0.4;
      rctx.stroke();
    }

    // Helper to stroke major anatomical veins onto all 3 maps simultaneously
    function strokeMajorVein(pts, lw, alpha) {
      [
        { c: ctx, style: `rgba(12, 16, 22, ${alpha})`, w: lw },
        { c: bctx, style: '#ffffff', w: lw + 1.2 },
        { c: rctx, style: '#7c7c7c', w: lw + 0.8 }
      ].forEach(({ c, style, w: lineW }) => {
        c.strokeStyle = style;
        c.lineWidth = lineW;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        if (pts.length === 4) {
          c.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
        } else {
          for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        }
        c.stroke();
      });
    }

    // 3. AUTHENTIC ANTENODAL & POSTNODAL COSTAL LADDER CROSS-VEINS (leading top strip!)
    const yCosta = (x) => {
      if (x < nodusX) {
        const t = x / nodusX;
        return 244 - Math.sin(t * Math.PI * 0.5) * (244 - nodusY);
      }
      const t = (x - nodusX) / (1470 - nodusX);
      return nodusY + 6 + t * t * 44;
    };

    // Draw crisp Antenodal (base -> Nodus) & Postnodal (Nodus -> Pterostigma) rectangular rungs!
    for (let x = 68; x < 1190; x += (x < nodusX ? 34 : 38)) {
      const yt = yCosta(x);
      const isAnte = x < nodusX;
      const rungH = isAnte ? 44 : 36;
      strokeMajorVein([[x, yt - 2], [x - (isAnte ? 6 : 10), yt + rungH]], isAnte ? 3.4 : 2.9, 0.92);
      // Subcostal mid-bar in antenodal zone
      if (isAnte) {
        strokeMajorVein([[x - 3, yt + 20], [x - 37, yCosta(x - 34) + 20]], 2.2, 0.80);
      }
    }

    // 4. AUTHENTIC ANISOPTERA MAIN LONGITUDINAL VEINS (Costa, Sc, R1, R2, IR2, R3, R4+5, MA, CuP, A1)
    const mainVeins = [
      // Costa (thickest leading edge spar)
      { lw: 7.2, a: 0.96, p: [[22, 242], [350, 146], [nodusX, nodusY], [1474, 150]] },
      // Subcosta (terminates cleanly at Nodus!)
      { lw: 4.2, a: 0.92, p: [[24, 250], [280, 174], [520, 138], [nodusX + 6, nodusY + 6]] },
      // Radius R1 (runs full length beneath Costa & forms lower border of Pterostigma)
      { lw: 5.0, a: 0.94, p: [[24, 256], [365, 180], [nodusX + 12, nodusY + 34], [1484, 184]] },
      // R2 (branches from subnodus sweeping smoothly to apex)
      { lw: 3.4, a: 0.86, p: [[nodusX - 18, nodusY + 38], [980, 152], [1260, 172], [1472, 214]] },
      // IR2 (intercalary radial vein)
      { lw: 2.6, a: 0.78, p: [[860, 184], [1080, 198], [1290, 216], [1448, 252]] },
      // R3 (sweeps gracefully downward toward outer trailing margin)
      { lw: 3.1, a: 0.84, p: [[310, 224], [690, 206], [1060, 232], [1372, 304]] },
      // R4+5 (parallel sector curving to trailing margin)
      { lw: 2.8, a: 0.80, p: [[280, 244], [640, 254], [990, 286], [1246, 376]] },
      // Media Anterior (MA — emerges from Arculus & Discoidal Triangle)
      { lw: 3.2, a: 0.84, p: [[260, 268], [580, 294], [890, 344], [1110, 428]] },
      // Cubitus Posterior (CuP — arches strongly from Triangle toward mid-trailing margin)
      { lw: 3.4, a: 0.86, p: [[24, 272], [295, 296], [560, isHind ? 450 : 386], [820, isHind ? 548 : 458]] },
      // Anal Vein A1 & Hindwing Anal Loop boot structure
      { lw: 3.0, a: 0.84, p: [[24, 284], [240, isHind ? 428 : 346], [420, isHind ? 540 : 418], [585, isHind ? 616 : 462]] }
    ];
    mainVeins.forEach((v) => strokeMajorVein(v.p, v.lw, v.a));

    // 5. ICONIC ENTOMOLOGICAL LANDMARKS: ARCULUS + DISCOIDAL TRIANGLE + SUPRATRIANGLE!
    // Arculus vertical strut connecting Radius to Cubitus near x=265
    strokeMajorVein([[262, 200], [268, 272]], 3.6, 0.92);
    // Discoidal Triangle (taller/angled in forewing, elongated horizontally in hindwing!)
    if (!isHind) {
      strokeMajorVein([[310, 274], [418, 278], [356, 362], [310, 274]], 3.2, 0.90);
      strokeMajorVein([[310, 274], [380, 316]], 1.8, 0.78); // Cross-vein inside triangle
    } else {
      strokeMajorVein([[282, 276], [452, 304], [326, 378], [282, 276]], 3.2, 0.90);
      strokeMajorVein([[344, 290], [318, 342]], 1.8, 0.78);
      // Boot-shaped Anal Loop distinctive to Anisoptera hindwings!
      strokeMajorVein([[245, 360], [332, 392], [395, 518], [316, 565], [220, 495], [245, 360]], 2.6, 0.82);
    }

    // 6. REINFORCED NODUS & SUBNODUS JOINT (real shock-absorbing flex joint at mid-leading edge!)
    strokeMajorVein([[nodusX + 6, nodusY + 4], [nodusX - 16, nodusY + 38]], 4.0, 0.94);
    ctx.fillStyle = 'rgba(12, 16, 22, 0.96)';
    ctx.beginPath();
    ctx.arc(nodusX + 5, nodusY + 5, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // 7. SIGNATURE PTEROSTIGMA (translucent dark chitin balance cell + Brace Vein beneath!)
    const ptPts = [[1168, 114], [1338, 128], [1328, 164], [1160, 148]];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ptPts[0][0], ptPts[0][1]);
    ctx.lineTo(ptPts[1][0], ptPts[1][1]);
    ctx.lineTo(ptPts[2][0], ptPts[2][1]);
    ctx.lineTo(ptPts[3][0], ptPts[3][1]);
    ctx.closePath();
    const ptGrad = ctx.createLinearGradient(1160, 114, 1338, 164);
    ptGrad.addColorStop(0, 'rgba(18, 22, 28, 0.92)');
    ptGrad.addColorStop(0.5, 'rgba(34, 40, 48, 0.86)');
    ptGrad.addColorStop(1, 'rgba(14, 18, 24, 0.94)');
    ctx.fillStyle = ptGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(10, 12, 16, 0.98)';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.restore();
    // Authentic oblique Brace Vein directly under inner edge of Pterostigma!
    strokeMajorVein([[1160, 148], [1124, 178]], 2.6, 0.88);

    // 8. MICRO-SERRATIONS (Costal Spinules) along the leading edge!
    ctx.fillStyle = 'rgba(16, 20, 26, 0.82)';
    for (let x = 90; x < 1420; x += 22) {
      const yt = yCosta(x);
      ctx.beginPath();
      ctx.moveTo(x, yt);
      ctx.lineTo(x + 8, yt - 5);
      ctx.lineTo(x + 5, yt + 2);
      ctx.closePath();
      ctx.fill();
    }

    // Restore clip & draw crisp outer perimeter margin vein
    [ctx, bctx, rctx].forEach((c2d) => c2d.restore());

    traceWing(ctx);
    ctx.strokeStyle = 'rgba(14, 18, 24, 0.92)';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    traceWing(bctx);
    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = 5.0;
    bctx.stroke();

    const map = new THREE.CanvasTexture(colC);
    map.anisotropy = 16;
    map.needsUpdate = true;

    const bumpMap = new THREE.CanvasTexture(bumpC);
    bumpMap.anisotropy = 8;
    bumpMap.needsUpdate = true;

    const roughnessMap = new THREE.CanvasTexture(roughC);
    roughnessMap.anisotropy = 8;
    roughnessMap.needsUpdate = true;

    return { map, bumpMap, roughnessMap };
  }

  // ============================================================================
  // 5. PARAMETRIC ORGANIC LOFT SCULPTOR
  // ============================================================================
  function createLoftedGeometry(uSegs, vSegs, samplePointFn) {
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        const p = samplePointFn(u, v);
        positions.push(p.x, p.y, p.z);
        uvs.push(u, v);
      }
    }

    const row = vSegs + 1;
    for (let iu = 0; iu < uSegs; iu++) {
      for (let iv = 0; iv < vSegs; iv++) {
        const a = iu * row + iv;
        const b = (iu + 1) * row + iv;
        const c = (iu + 1) * row + (iv + 1);
        const d = iu * row + (iv + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // ============================================================================
  // 6. SCENE, CAMERA, RENDERER & STUDIO SHADOWS
  // ============================================================================
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
  // Look straight along -Z so screen-to-world card-corner projection is pixel-exact across the viewport!
  camera.position.set(0, 0, 14.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  // Cap DPR at 1.5 for rock-solid 60fps during simultaneous CSS parallax-tab transitions
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Manual shadow-map updates: skips redundant 512x512 shadow passes during tab slide & mid-flight!
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.setClearColor(0x000000, 0);
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const studioEnvMap = createStudioEnvironment(renderer);
  scene.environment = studioEnvMap;

  const hemiLight = new THREE.HemisphereLight(0xf6f9fc, 0x3b434e, 0.52);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(5.5, 10.5, 6.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 512;
  keyLight.shadow.mapSize.height = 512;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 26;
  const d = 8.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdce8f8, 0.85);
  rimLight.position.set(-6.5, 4.5, -5.5);
  scene.add(rimLight);

  // ============================================================================
  // 7. HIGH-DETAIL STUDIO PBR MATERIALS (TITANIUM CERAMIC + GUNMETAL + OBSIDIAN)
  // ============================================================================
  const thoraxTex = createThoraxChitinTextures();
  const abdTex = createAbdomenSegmentTextures();
  const eyeMaps = createCompoundEyeMaps();

  const thoraxMat = new THREE.MeshPhysicalMaterial({
    map: thoraxTex.map,
    bumpMap: thoraxTex.bump,
    bumpScale: 0.022,
    metalness: 0.26,
    roughness: 0.25,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.35
  });

  const abdomenMat = new THREE.MeshPhysicalMaterial({
    map: abdTex.map,
    bumpMap: abdTex.bump,
    bumpScale: 0.018,
    metalness: 0.28,
    roughness: 0.24,
    clearcoat: 0.94,
    clearcoatRoughness: 0.09,
    envMapIntensity: 1.38
  });

  // Sculpted matte-ceramic silver-gray for face shield & femur plates
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2cad3,
    metalness: 0.28,
    roughness: 0.26,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.32
  });

  // Dark brushed gunmetal titanium for joints, spines, wing spars, keel & claws (crisp contrast!)
  const gunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b424c,
    metalness: 0.62,
    roughness: 0.26,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.45
  });

  // Macro-detailed Deep Obsidian Faceted Compound Eye Core (crisp jewel-like honeycomb!)
  const eyeMat = new THREE.MeshPhysicalMaterial({
    map: eyeMaps.map,
    bumpMap: eyeMaps.bumpMap,
    bumpScale: 0.032,
    roughnessMap: eyeMaps.roughnessMap,
    roughness: 0.20,
    metalness: 0.32,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.65
  });

  // Ultra-thin Transparent Outer Corneal Glass Shell (subtle studio rim reflections over dark obsidian facets!)
  const eyeCorneaMat = new THREE.MeshPhysicalMaterial({
    color: 0xaab8c8,
    metalness: 0.06,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.15,
    transparent: true,
    opacity: 0.10,
    depthWrite: false
  });

  // 3 tiny glossy obsidian-crystal vertex ocelli jewels
  const ocellusMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e131b,
    metalness: 0.35,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.2
  });

  const foreWingMaps = createRealisticDragonflyWingMaps(false);
  const hindWingMaps = createRealisticDragonflyWingMaps(true);

  const foreWingMat = new THREE.MeshPhysicalMaterial({
    map: foreWingMaps.map,
    bumpMap: foreWingMaps.bumpMap,
    bumpScale: 0.028,
    roughnessMap: foreWingMaps.roughnessMap,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.65,
    transparent: true,
    opacity: 0.98,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const hindWingMat = new THREE.MeshPhysicalMaterial({
    map: hindWingMaps.map,
    bumpMap: hindWingMaps.bumpMap,
    bumpScale: 0.028,
    roughnessMap: hindWingMaps.roughnessMap,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.65,
    transparent: true,
    opacity: 0.98,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  function enableShadows(mesh) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // ============================================================================
  // 8. ANATOMICALLY DETAILED ANISOPTERA DRAGONFLY SCULPTURE
  // ============================================================================
  const dragonflyRoot = new THREE.Group();
  // Aerospace YXZ Euler order (Yaw -> Pitch -> Bank) eliminates gimbal flipping on 360° turns!
  dragonflyRoot.rotation.order = 'YXZ';
  scene.add(dragonflyRoot);

  // Shift body forward (+1.38 along Z) so dragonflyRoot's origin sits at the TRUE geometric center
  // of the full head-to-tail bounding sphere — 360° rotation orbits smoothly without tail swinging out!
  const dragonflyBody = new THREE.Group();
  dragonflyBody.position.set(0, 0, 1.38);
  dragonflyRoot.add(dragonflyBody);

  // --- A. DETAILED HEAD (Wrap-Around Faceted Eyes + Vertex Ocelli + Frons/Clypeus + Mandibles + Antennae) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.36, 1.50);
  dragonflyBody.add(headGroup);

  // Sculpted Frons & Postclypeus armored face shield
  const faceGeom = createLoftedGeometry(24, 24, (u, v) => {
    const theta = v * Math.PI * 2;
    const y = 0.34 - u * 0.72;
    const width = Math.sin(u * Math.PI) * (0.27 - u * 0.04);
    const depth = Math.sin(u * Math.PI) * (0.27 + Math.sin(u * Math.PI * 2) * 0.045);
    const zShift = Math.sin(u * Math.PI) * 0.15 - u * 0.05;
    return new THREE.Vector3(Math.cos(theta) * width, y, Math.sin(theta) * depth + zShift);
  });
  headGroup.add(enableShadows(new THREE.Mesh(faceGeom, shellMat)));

  // Transverse dark visor seam between Frons and Postclypeus
  const visorSeam = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 22, Math.PI), gunmetalMat);
  visorSeam.position.set(0, -0.05, 0.25);
  visorSeam.rotation.set(0.35, 0, Math.PI);
  headGroup.add(visorSeam);

  // Wrap-Around Helmet Compound Eyes (2-Layer Optical Depth: Faceted Ommatidia Core + Glassy Cornea Shell!)
  [-1, 1].forEach((side) => {
    const eyeGeom = createLoftedGeometry(34, 38, (u, v) => {
      const phi = u * Math.PI;
      const theta = v * Math.PI * 2;
      let x = Math.sin(phi) * Math.cos(theta) * 0.315;
      let y = Math.cos(phi) * 0.375;
      let z = Math.sin(phi) * Math.sin(theta) * 0.305;
      // Flatten inner dorsal seam so left & right compound eyes hug cleanly like real Anisoptera
      if (x * side < -0.055) {
        x = -0.055 * side + (x + 0.055 * side) * 0.30;
      }
      const cheekTaper = 1.0 - Math.max(0, -y) * 0.44;
      x *= cheekTaper;
      z = z * (1.0 - Math.max(0, -y) * 0.22) - y * 0.14;
      return new THREE.Vector3(x + side * 0.185, y + 0.04, z + 0.02);
    });
    const eyeCore = enableShadows(new THREE.Mesh(eyeGeom, eyeMat));
    headGroup.add(eyeCore);

    // Outer optical corneal dome shell floating 1.8% outside the honeycomb lattice for authentic macro glass depth!
    const corneaGeom = createLoftedGeometry(26, 28, (u, v) => {
      const phi = u * Math.PI;
      const theta = v * Math.PI * 2;
      let x = Math.sin(phi) * Math.cos(theta) * 0.322;
      let y = Math.cos(phi) * 0.382;
      let z = Math.sin(phi) * Math.sin(theta) * 0.312;
      if (x * side < -0.054) {
        x = -0.054 * side + (x + 0.054 * side) * 0.30;
      }
      const cheekTaper = 1.0 - Math.max(0, -y) * 0.44;
      x *= cheekTaper;
      z = z * (1.0 - Math.max(0, -y) * 0.22) - y * 0.14;
      return new THREE.Vector3(x + side * 0.185, y + 0.04, z + 0.02);
    });
    headGroup.add(new THREE.Mesh(corneaGeom, eyeCorneaMat));

    // Clean rear temporal orbital rim hugging the back edge of each eye (never cuts across the eye face!)
    const rimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.05, 0.35, -0.09),
      new THREE.Vector3(side * 0.25, 0.27, -0.19),
      new THREE.Vector3(side * 0.39, 0.04, -0.17),
      new THREE.Vector3(side * 0.28, -0.19, -0.08)
    ]);
    headGroup.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 20, 0.015, 8, false), gunmetalMat)));
  });

  // Crisp dorsal inter-ocular eye seam ridge + sculpted occipital triangle between the two giant eyes
  const eyeSeamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.31, 0.16),
    new THREE.Vector3(0, 0.39, 0.03),
    new THREE.Vector3(0, 0.37, -0.12)
  ]);
  headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(eyeSeamCurve, 12, 0.012, 6, false), gunmetalMat));

  const occiput = enableShadows(new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.14, 3), shellMat));
  occiput.position.set(0, 0.33, -0.16);
  occiput.rotation.set(-1.15, Math.PI, 0);
  headGroup.add(occiput);

  // Sculpted Vertex Triangle + 3 Bezel-Mounted Glossy Ocelli (simple dorsal eyes)
  const vertexPlate = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), gunmetalMat);
  vertexPlate.position.set(0, 0.24, 0.18);
  vertexPlate.scale.set(1.18, 0.56, 0.94);
  headGroup.add(vertexPlate);

  [
    { pos: [0, 0.235, 0.258], r: 0.028 },       // Central median ocellus (slightly larger!)
    { pos: [-0.068, 0.272, 0.205], r: 0.023 },  // Left lateral ocellus
    { pos: [0.068, 0.272, 0.205], r: 0.023 }    // Right lateral ocellus
  ].forEach(({ pos, r }) => {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, 0.006, 8, 16), shellMat);
    bezel.position.set(pos[0], pos[1], pos[2] - 0.004);
    bezel.lookAt(pos[0] * 2.5, pos[1] + 0.3, pos[2] + 0.6);
    headGroup.add(bezel);

    const oc = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), ocellusMat);
    oc.position.set(pos[0], pos[1], pos[2]);
    headGroup.add(oc);
  });

  // Sculpted Labrum & Twin Mandibles / Palps
  const labrum = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), gunmetalMat));
  labrum.position.set(0, -0.25, 0.20);
  labrum.scale.set(1.06, 0.70, 0.85);
  headGroup.add(labrum);

  [-1, 1].forEach((side) => {
    const mandible = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 8), gunmetalMat);
    mandible.position.set(side * 0.075, -0.34, 0.22);
    mandible.rotation.set(0.35, 0, side * 0.42);
    headGroup.add(mandible);
  });

  // 3-Segment Tapered Bristle Antennae (Scape -> Pedicel -> Flagellum)
  [-1, 1].forEach((side) => {
    const scape = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.08, 8), gunmetalMat);
    scape.position.set(side * 0.075, 0.14, 0.28);
    scape.rotation.set(0.95, 0, -side * 0.35);
    headGroup.add(scape);

    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.085, 0.16, 0.31),
      new THREE.Vector3(side * 0.17, 0.26, 0.46),
      new THREE.Vector3(side * 0.26, 0.30, 0.59)
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve, 14, 0.010, 6, false), gunmetalMat));
  });

  // --- B. SCULPTED PROTHORAX COLLAR & ARMORED SLANTED SYNTHORAX ---
  // Seamless watertight neck bridge spanning deeply from rear head occiput (z=1.42) into front thorax (z=0.72)
  const collarGeom = createLoftedGeometry(18, 24, (u, v) => {
    const th = v * Math.PI * 2;
    const z = 1.42 - u * 0.70;
    const rad = 0.21 + Math.sin(u * Math.PI) * 0.075 + u * 0.04;
    const y = THREE.MathUtils.lerp(0.33, 0.16, u) + Math.sin(th) * rad * 0.86;
    const x = Math.cos(th) * rad * 1.04;
    return new THREE.Vector3(x, y, z);
  });
  dragonflyBody.add(enableShadows(new THREE.Mesh(collarGeom, gunmetalMat)));

  const thoraxGeom = createLoftedGeometry(38, 40, (u, v) => {
    const th = v * Math.PI * 2;
    const z = 0.96 - u * 1.64;
    const env = Math.sin(Math.pow(u, 0.78) * Math.PI);
    const yCenter = 0.14 + Math.sin(u * Math.PI) * 0.12 - (0.5 - u) * 0.19;

    const rx = 0.14 + env * 0.44;
    const ry = 0.15 + env * 0.53;

    let x = Math.cos(th) * rx;
    let y = Math.sin(th) * ry;

    // Prominent aerodynamic Dorsal Carina keel
    const topFactor = Math.max(0, Math.sin(th));
    y += Math.pow(topFactor, 5.0) * 0.105 * env;

    // Sculpted thoracic pleural ridges
    const pleura = Math.sin(u * Math.PI * 4.0) * 0.022 * env;
    x *= (1.0 + pleura);

    if (Math.sin(th) < -0.5) y *= 0.85;
    return new THREE.Vector3(x, y + yCenter, z);
  });
  dragonflyBody.add(enableShadows(new THREE.Mesh(thoraxGeom, thoraxMat)));

  // Crisp metallic Dorsal Carina Crest spine running along top of thorax
  const keelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.48, 0.82),
    new THREE.Vector3(0, 0.74, 0.30),
    new THREE.Vector3(0, 0.66, -0.28),
    new THREE.Vector3(0, 0.34, -0.58)
  ]);
  dragonflyBody.add(new THREE.Mesh(new THREE.TubeGeometry(keelCurve, 22, 0.026, 8, false), gunmetalMat));

  // 4 Sculpted Axillary Wing-Hinge Sclerites (mechanical-organic mounts where wings attach!)
  [
    [0.24, 0.55, 0.34], [-0.24, 0.55, 0.34],
    [0.22, 0.50, -0.10], [-0.22, 0.50, -0.10]
  ].forEach(([sx, sy, sz]) => {
    const sock = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), gunmetalMat));
    sock.position.set(sx, sy, sz);
    sock.scale.set(0.85, 0.62, 1.45);
    dragonflyBody.add(sock);
  });

  // --- C. SLEEK 10-SEGMENT HIERARCHICAL ARMORED ABDOMEN (100% WATERTIGHT KINEMATIC CHAIN!) ---
  // Socketed deeply into rear thorax (z = -0.46) with nested telescopic S1->S10->Claspers so segments NEVER detach!
  const abdomenGroup = new THREE.Group();
  abdomenGroup.position.set(0, 0.13, -0.46);
  dragonflyBody.add(abdomenGroup);

  const segProfile = [
    { len: 0.30, r0: 0.295, r1: 0.258 }, // S1 (sockets deeply into rear thorax!)
    { len: 0.38, r0: 0.262, r1: 0.202 }, // S2 (with lateral auricles)
    { len: 0.56, r0: 0.195, r1: 0.144 }, // S3 (smooth pinched waist transition)
    { len: 0.60, r0: 0.146, r1: 0.150 }, // S4
    { len: 0.60, r0: 0.150, r1: 0.150 }, // S5
    { len: 0.58, r0: 0.150, r1: 0.144 }, // S6
    { len: 0.54, r0: 0.144, r1: 0.138 }, // S7
    { len: 0.46, r0: 0.138, r1: 0.128 }, // S8
    { len: 0.36, r0: 0.126, r1: 0.108 }, // S9
    { len: 0.28, r0: 0.106, r1: 0.076 }  // S10
  ];

  const tailSegments = [];
  let parentNode = abdomenGroup;
  let prevStepZ = 0;

  segProfile.forEach((sp, idx) => {
    const pivot = new THREE.Group();
    // Nest each segment inside the previous segment's rear socket (10% telescopic overlap -> 0% gap from any 360° angle!)
    pivot.position.set(0, idx === 0 ? 0 : -0.005, prevStepZ);
    const basePitch = idx === 0 ? -0.015 : -0.006;
    pivot.rotation.x = basePitch;

    const segGeom = createLoftedGeometry(16, 24, (u, v) => {
      const th = v * Math.PI * 2;
      // Extend +0.03 forward into parent socket so joint stays 100% solid during bending!
      const z = 0.03 - u * (sp.len + 0.03);
      const lip = 1.0 - Math.pow(Math.abs(u - 0.5) * 2.0, 6.0) * 0.08;
      const r = THREE.MathUtils.lerp(sp.r0, sp.r1, u) * lip;
      let x = Math.cos(th) * r * 1.05;
      let y = Math.sin(th) * r * 0.92;
      // Sharp central dorsal keel + subtle lateral pleural ridges
      const top = Math.max(0, Math.sin(th));
      y += Math.pow(top, 4.0) * r * 0.24;
      const sideFlange = Math.pow(Math.abs(Math.cos(th)), 6.0);
      x += Math.sign(x) * sideFlange * r * 0.09;
      if (Math.sin(th) < -0.4) y *= 0.84;
      return new THREE.Vector3(x, y, z);
    });
    pivot.add(enableShadows(new THREE.Mesh(segGeom, abdomenMat)));

    // Crisp gunmetal inter-segment articulation ring hugging the exact seam
    const collar = new THREE.Mesh(new THREE.TorusGeometry(sp.r0 * 0.96, 0.016, 8, 24), gunmetalMat);
    collar.position.set(0, 0, -0.008);
    pivot.add(collar);

    // Subtle lateral auricles on S2
    if (idx === 1) {
      [-1, 1].forEach((s) => {
        const aur = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), gunmetalMat);
        aur.position.set(s * sp.r0 * 0.95, -0.02, -sp.len * 0.45);
        aur.scale.set(0.6, 0.7, 1.5);
        pivot.add(aur);
      });
    }

    parentNode.add(pivot);
    tailSegments.push({ pivot, basePitch, idx });

    parentNode = pivot;
    prevStepZ = -sp.len * 0.90;
  });

  // Sculpted 3-Part Anal Appendages attached DIRECTLY inside S10 (parentNode) so they NEVER float detached!
  const clasperAnchorZ = -segProfile[segProfile.length - 1].len * 0.86;
  [-1, 1].forEach((side) => {
    const cercusGeom = createLoftedGeometry(12, 12, (u, v) => {
      const th = v * Math.PI * 2;
      // Starts +0.05 inside S10 tip and tapers gracefully back to a sharp leaf blade
      const z = clasperAnchorZ + 0.05 - u * 0.50;
      const blade = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const x = side * (0.028 + Math.sin(u * Math.PI * 0.85) * 0.056) + Math.cos(th) * (0.016 + blade * 0.022);
      const y = 0.012 - u * 0.022 + Math.sin(th) * (0.014 + blade * 0.014);
      return new THREE.Vector3(x, y, z);
    });
    parentNode.add(enableShadows(new THREE.Mesh(cercusGeom, gunmetalMat)));
  });

  const epiproct = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.30, 8), gunmetalMat);
  epiproct.position.set(0, -0.018, clasperAnchorZ - 0.11);
  epiproct.rotation.x = -Math.PI / 2 - 0.08;
  parentNode.add(epiproct);

  // --- D. 6 ARMORED RAPTORIAL INSECT LEGS (TWO-TONE TITANIUM + GUNMETAL JOINTS & SPINES) ---
  function createArmoredBone(pA, pB, rA, rB, spinesCount, spineDir, useDarkMat) {
    const g = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const geom = new THREE.CylinderGeometry(rB, rA, len, 12, 1);
    geom.translate(0, len * 0.5, 0);
    const mesh = enableShadows(new THREE.Mesh(geom, useDarkMat ? gunmetalMat : shellMat));
    mesh.position.copy(pA);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.add(mesh);

    // Sculpted dark gunmetal joint knuckle + collar
    const joint = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(rB * 1.38, 12, 10), gunmetalMat));
    joint.position.copy(pB);
    g.add(joint);

    // Bold readable raptorial spines along inner hunting basket edge
    if (spinesCount > 0) {
      const spineGeom = new THREE.ConeGeometry(0.012, 0.115, 6);
      spineGeom.translate(0, 0.056, 0);
      for (let i = 1; i <= spinesCount; i++) {
        const f = i / (spinesCount + 1);
        const spPos = new THREE.Vector3().lerpVectors(pA, pB, f);
        const sp = new THREE.Mesh(spineGeom, gunmetalMat);
        sp.position.copy(spPos);
        sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), spineDir.clone().normalize());
        g.add(sp);
      }
    }
    return g;
  }

  const legSpecs = [
    {
      anchor: [0.18, -0.14, 0.92],
      pts: [[0, 0, 0], [0.25, -0.22, 0.24], [0.16, -0.68, 0.54], [0.06, -0.84, 0.70]],
      radii: [0.064, 0.042, 0.026, 0.015],
      spines: [4, 5]
    },
    {
      anchor: [0.26, -0.20, 0.48],
      pts: [[0, 0, 0], [0.43, -0.24, 0.05], [0.30, -0.94, 0.36], [0.16, -1.16, 0.52]],
      radii: [0.070, 0.044, 0.027, 0.015],
      spines: [5, 6]
    },
    {
      anchor: [0.28, -0.22, 0.04],
      pts: [[0, 0, 0], [0.55, -0.18, -0.34], [0.42, -1.08, -0.02], [0.24, -1.34, 0.16]],
      radii: [0.076, 0.046, 0.028, 0.016],
      spines: [6, 7]
    }
  ];

  const legPivots = [];
  legSpecs.forEach((ls, pIdx) => {
    [-1, 1].forEach((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(ls.anchor[0] * side, ls.anchor[1], ls.anchor[2]);
      const v = ls.pts.map((pt) => new THREE.Vector3(pt[0] * side, pt[1], pt[2]));

      const coxa = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(ls.radii[0] * 1.25, 12, 10), gunmetalMat));
      pivot.add(coxa);

      // Silver-armored Femur + dark gunmetal Tibia & Tarsus (crisp mechanical-bio contrast!)
      pivot.add(createArmoredBone(v[0], v[1], ls.radii[0], ls.radii[1], ls.spines[0], new THREE.Vector3(-side * 0.5, -0.6, 0.7), false));
      pivot.add(createArmoredBone(v[1], v[2], ls.radii[1] * 0.92, ls.radii[2], ls.spines[1], new THREE.Vector3(-side * 0.35, -0.35, 0.85), true));
      pivot.add(createArmoredBone(v[2], v[3], ls.radii[2] * 0.92, ls.radii[3], 0, new THREE.Vector3(0, -1, 0), true));

      // Twin fine curved tarsal claws
      [-1, 1].forEach((cs) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.11, 6), gunmetalMat);
        claw.position.copy(v[3]);
        claw.rotation.set(0.65, 0, cs * 0.38);
        pivot.add(claw);
      });

      dragonflyBody.add(pivot);
      legPivots.push({ pivot, side, pIdx });
    });
  });

  // Exact centroid marker of all 6 tarsal claws so the perch contact shadow always tracks feet on ANY tab/angle!
  const footCentroid = new THREE.Object3D();
  footCentroid.position.set(0, -1.42, 0.56);
  dragonflyBody.add(footCentroid);

  // --- E. 4 CORRUGATED 2K VEINED WINGS WITH REAL 3D PHYSICAL LEADING-EDGE SPARS ---
  function createDetailedWingAssembly(length, width, isRight, isFore, mat) {
    const group = new THREE.Group();
    const geom = new THREE.PlaneGeometry(length, width, 28, 10);
    geom.translate(length * 0.5, 0, 0);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / length;
      const v = y / (width * 0.5);
      const camber = Math.sin(u * Math.PI) * 0.11 - Math.abs(v) * 0.04;
      const pleat = Math.sin(v * Math.PI * 4.0) * 0.020 * Math.sin(u * Math.PI);
      pos.setZ(i, camber + pleat);
    }
    geom.computeVertexNormals();
    const membrane = new THREE.Mesh(geom, mat);
    group.add(membrane);

    // Sleek 3D Physical Leading-Edge Costal Spar Tube (aligned precisely to Costa + Nodus curve!)
    const yLead = width * (isFore ? 0.34 : 0.345);
    const sparCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, width * 0.17, 0.01),
      new THREE.Vector3(length * 0.26, yLead * 0.88, 0.075),
      new THREE.Vector3(length * 0.50, yLead * 1.02, 0.095),
      new THREE.Vector3(length * 0.78, yLead * 0.99, 0.06),
      new THREE.Vector3(length * 0.96, yLead * 0.80, 0.01)
    ]);
    const sparMesh = new THREE.Mesh(new THREE.TubeGeometry(sparCurve, 26, 0.013, 7, false), gunmetalMat);
    group.add(sparMesh);

    // Delicate 3D Radius R1 Sub-Spar
    const radCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, width * 0.15, 0.0),
      new THREE.Vector3(length * 0.32, width * 0.25, 0.068),
      new THREE.Vector3(length * 0.70, width * 0.26, 0.05),
      new THREE.Vector3(length * 0.94, width * 0.20, 0.01)
    ]);
    const radMesh = new THREE.Mesh(new THREE.TubeGeometry(radCurve, 20, 0.0075, 6, false), gunmetalMat);
    group.add(radMesh);

    // Tiny 3D Wing-Base Hinge Joint
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.14, 8), gunmetalMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0.05, width * 0.14, 0.01);
    group.add(hinge);

    if (!isRight) group.scale.x = -1;
    return group;
  }

  const wings = [];
  const wingDefs = [
    { side: 1,  isFore: true,  len: 4.15, wid: 1.18, pos: [0.24, 0.55, 0.34], baseYaw: 0.12,  basePitch: 0.16, mat: foreWingMat },
    { side: -1, isFore: true,  len: 4.15, wid: 1.18, pos: [-0.24, 0.55, 0.34], baseYaw: -0.12, basePitch: 0.16, mat: foreWingMat },
    { side: 1,  isFore: false, len: 3.85, wid: 1.48, pos: [0.22, 0.50, -0.10], baseYaw: -0.16, basePitch: 0.12, mat: hindWingMat },
    { side: -1, isFore: false, len: 3.85, wid: 1.48, pos: [-0.22, 0.50, -0.10], baseYaw: 0.16,  basePitch: 0.12, mat: hindWingMat }
  ];

  wingDefs.forEach((wd) => {
    const pivot = new THREE.Group();
    pivot.position.set(wd.pos[0], wd.pos[1], wd.pos[2]);
    const assembly = createDetailedWingAssembly(wd.len, wd.wid, wd.side > 0, wd.isFore, wd.mat);
    assembly.rotation.x = -Math.PI / 2;
    pivot.add(assembly);
    pivot.rotation.y = wd.baseYaw;
    pivot.rotation.x = wd.basePitch;
    dragonflyBody.add(pivot);
    wings.push({ pivot, ...wd });
  });

  // --- F. REAL SHADOW-RECEIVING STUDIO GROUND PLANE + SOFT CONTACT SHADOW ---
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.set(0, -1.96, -0.5);
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  function createShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const gr = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    gr.addColorStop(0, 'rgba(16, 20, 28, 0.18)');
    gr.addColorStop(0.55, 'rgba(16, 20, 28, 0.06)');
    gr.addColorStop(1, 'rgba(16, 20, 28, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  const softHaloShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: createShadowTexture(), transparent: true, opacity: 0.85, depthWrite: false })
  );
  softHaloShadow.rotation.x = -Math.PI / 2;
  softHaloShadow.position.set(-0.1, -1.98, -0.5);
  scene.add(softHaloShadow);

  // --- G. UNIVERSAL CARD-SURFACE PERCH CONTACT SHADOW (GROUNDED ILLUSION ON ANY TAB!) ---
  // Top half above the card rim is 100% transparent (never spills into the background above a card);
  // directly along the rim & upper card face sits a crisp claw AO line + soft thorax cast shadow!
  function createPerchContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);

    // Clip strictly to the card surface (y >= 4px downward from top edge of quad)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 4, 256, 124);
    ctx.clip();

    // 1. Soft diffused body & leg cast shadow onto the upper card face (cohesive, no spotty dots!)
    ctx.save();
    ctx.translate(124, 15);
    ctx.scale(1.0, 0.34);
    const bodyGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 112);
    bodyGrad.addColorStop(0, 'rgba(12, 16, 24, 0.20)');
    bodyGrad.addColorStop(0.45, 'rgba(12, 16, 24, 0.10)');
    bodyGrad.addColorStop(0.80, 'rgba(12, 16, 24, 0.025)');
    bodyGrad.addColorStop(1, 'rgba(12, 16, 24, 0)');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Smooth continuous ambient-occlusion contact crease right along the card rim under all 6 claws
    ctx.save();
    ctx.translate(128, 6);
    ctx.scale(1.0, 0.14);
    const rimGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, 96);
    rimGrad.addColorStop(0, 'rgba(8, 12, 20, 0.38)');
    rimGrad.addColorStop(0.55, 'rgba(8, 12, 20, 0.20)');
    rimGrad.addColorStop(0.85, 'rgba(8, 12, 20, 0.06)');
    rimGrad.addColorStop(1, 'rgba(8, 12, 20, 0)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Plane whose top edge sits at local y = 0 so positioning at (feetX, surfaceWorldY, z) aligns flush with card top!
  const perchShadowGeom = new THREE.PlaneGeometry(3.4, 1.45);
  perchShadowGeom.translate(0, -0.725, 0);
  const perchContactShadow = new THREE.Mesh(
    perchShadowGeom,
    new THREE.MeshBasicMaterial({
      map: createPerchContactShadowTexture(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    })
  );
  perchContactShadow.renderOrder = -1;
  scene.add(perchContactShadow);

  // Subtle floating studio dust motes
  const dustCount = 38;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 8.2;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.6;
  }
  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeom,
    new THREE.PointsMaterial({ color: 0x262c36, size: 0.038, transparent: true, opacity: 0.24 })
  );
  scene.add(dust);

  // ============================================================================
  // 9. TAB-AWARE FLIGHT ARC, SHRINK & LIVE DOM-CORNER PERCHING SYSTEM
  //    Extensible PERCH_TARGETS registry:
  //    - 'home'  : Full-size 3D Hero hover (scale 1.0, drag 360°)
  //    - 'about' : Shrinks smoothly & flies slowly in an arc to perch on the
  //                top-right corner of "Đo lường tận đáy phễu (End-to-End Funnel)"!
  //    - Other tabs: Ready to add perch targets next (softly glides away for now).
  // ============================================================================
  const globalLayer = document.getElementById('dragonfly-global-layer');

  // Read live fluid root font-size (rem) so 3D dragonfly stays locked 1:1 with vw/vh/rem UI at ANY screen size or zoom!
  function getRemRatio() {
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return rootPx / 16;
  }

  // Shared grounded perch configuration on top of the fixed bottom-right .h-pager pill
  // Used for Năng lực cốt lõi (#services) through Kinh nghiệm (#journey)!
  const PAGER_PERCH = {
    selector: '.h-pager',
    isFixed: true,
    // Center all 6 tarsal claws along the flat top border of the .h-pager pill (scales cleanly in rem!)
    anchorX: (rect) => rect.left + rect.width * 0.50 + 24 * getRemRatio(),
    anchorY: (rect) => rect.top + 1,
    scale: 0.21,
    rotX: 0.22,
    rotY: -1.02,
    rotZ: -0.02,
    shadowOpacity: 0.85
  };

  const PERCH_TARGETS = {
    about: {
      selector: '#about-values .value-card:first-child',
      // Exact grounded landing point on the top-right edge of "Đo lường tận đáy phễu (End-to-End Funnel)"
      anchorX: (rect) => rect.right - 34 * getRemRatio(),
      anchorY: (rect) => rect.top,
      scale: 0.235,
      // Natural grounded perched pose: all 6 tarsal claws grip flush along the top card rim (0..3px, zero air gap!)
      rotX: 0.24,
      rotY: -1.00,
      rotZ: -0.02,
      shadowOpacity: 0.92
    },
    services: PAGER_PERCH,
    projects: PAGER_PERCH,
    skills: PAGER_PERCH,
    journey: PAGER_PERCH,
    contact: {
      selector: '#contact .contact-info-card',
      // Grounded perch right on the top-right corner of the white "Thông tin liên hệ trực tiếp" card
      anchorX: (rect) => rect.right - 34 * getRemRatio(),
      anchorY: (rect) => rect.top,
      scale: 0.245,
      rotX: 0.24,
      rotY: -1.00,
      rotZ: -0.02,
      shadowOpacity: 0.92
    }
  };

  const BASE_ROT_Y = -0.78;
  const BASE_ROT_X = 0.44;
  const BASE_ROT_Z = -0.05;
  let homePosX = 2.85;
  let homePosY = 0.42;
  let homeScale = 1.0;

  let activeTabId = 'home';
  let currentMode = 'home'; // 'home' | 'perch' | 'hidden'
  let flightProgress = 1.0; // 0 -> 1 along pre-built silky 3D Catmull-Rom flight curve
  const FLIGHT_DURATION_PERCH = 2.65;
  const FLIGHT_DURATION_HOME = 2.25;
  let activeFlightDuration = FLIGHT_DURATION_PERCH;
  let isPerchHop = false; // True when hopping directly between two perches (e.g. .h-pager <-> About/Contact card)
  let isTurnAroundHop = false; // True only for rightward hops onto .h-pager (NOT About <-> Contact!)
  let shadowFrameTick = 0;

  // Live interpolated flight state
  const flightStart = {
    x: homePosX, y: homePosY, z: 0,
    scale: 1.0,
    quat: new THREE.Quaternion()
  };
  let flightEndTarget = null; // Stationary locked destination snapshot (prevents tab-slide kinks!)
  let activeFlightCurve = null; // Pre-built ONCE per flight (zero per-frame GC allocation!)

  const liveState = {
    x: homePosX, y: homePosY, z: 0,
    scale: 1.0,
    wingEnergy: 1.0,
    turnWhip: 0.0,
    hoverBlend: 1.0, // Smoothly fades idle hover in after landing (zero 1-frame snap!)
    perchStance: 0.0, // 0 = aerial hunting-basket legs, 1 = grounded flush perched claws!
    surfaceY: 0.0, // Exact world Y of the card/ledge surface being perched on
    perchShadowMax: 0.92 // Target-specific contact shadow strength (card = 0.92, typography = 0.34)
  };

  // Reusable scratch objects (ZERO per-frame garbage collection!)
  const _tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _tmpQuat = new THREE.Quaternion();
  const _endQuat = new THREE.Quaternion();
  const _flightDeltaQuat = new THREE.Quaternion();
  const _posVec = new THREE.Vector3();
  const _tanVec = new THREE.Vector3();
  const _tanAhead = new THREE.Vector3();
  const _footWorldPos = new THREE.Vector3();
  let prevFlyYaw = BASE_ROT_Y;

  dragonflyRoot.rotation.set(BASE_ROT_X, BASE_ROT_Y, BASE_ROT_Z, 'YXZ');
  dragonflyRoot.position.set(homePosX, homePosY, 0);

  // Convert viewport pixel (px, py) to exact 3D world (x, y) on plane z = zPlane (pixel-exact with perspective!)
  function screenToWorld(px, py, zPlane) {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const dist = camera.position.z - (zPlane || 0);
    const vFovRad = (camera.fov * Math.PI) / 180;
    const worldH = 2 * Math.tan(vFovRad * 0.5) * dist;
    const worldW = worldH * camera.aspect;
    const ndcX = (px / w) * 2 - 1;
    const ndcY = 1 - (py / h) * 2;
    return {
      x: ndcX * (worldW * 0.5),
      y: ndcY * (worldH * 0.5)
    };
  }

  // Compute true RESTING viewport coordinates of any card inside a CSS-transformed .h-panel!
  // Walking offsetLeft/offsetTop ignores ALL CSS transform/translate offsets on .h-panel,
  // parallax depth layers (.about-cards, .services-grid, etc.), AND @keyframes hCardIn!
  // Eliminates the ~250-350px end-of-flight snap when Hero -> About lands!
  function getRestingCardRect(el) {
    let x = 0;
    let y = 0;
    let node = el;
    while (node) {
      x += node.offsetLeft + (node !== el ? node.clientLeft : 0);
      y += node.offsetTop + (node !== el ? node.clientTop : 0);
      node = node.offsetParent;
    }
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    return {
      left: x,
      right: x + w,
      top: y,
      bottom: y + h,
      width: w,
      height: h
    };
  }

  // Find exact bounding box of a specific word inside a heading element via Range API
  // (Zero DOM mutation so live editor & i18n stay 100% intact; cancels all CSS parallax/scale transforms!)
  function getWordRectInElement(el, pattern, useRestingCoords) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const match = pattern.exec(node.nodeValue || '');
      if (match) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const wr = range.getBoundingClientRect();
        if (wr.width > 4 && wr.height > 4) {
          if (!useRestingCoords) return wr;
          const elRest = getRestingCardRect(el);
          const elCur = el.getBoundingClientRect();
          const sx = el.offsetWidth > 0 && elCur.width > 1 ? elCur.width / el.offsetWidth : 1;
          const sy = el.offsetHeight > 0 && elCur.height > 1 ? elCur.height / el.offsetHeight : 1;
          return {
            left: elRest.left + (wr.left - elCur.left) / sx,
            right: elRest.left + (wr.right - elCur.left) / sx,
            top: elRest.top + (wr.top - elCur.top) / sy,
            bottom: elRest.top + (wr.bottom - elCur.top) / sy,
            width: wr.width / sx,
            height: wr.height / sy
          };
        }
      }
    }
    return useRestingCoords ? getRestingCardRect(el) : el.getBoundingClientRect();
  }

  function getTargetTransform(tabId, useRestingCoords) {
    if (tabId === 'home') {
      return {
        mode: 'home',
        x: homePosX,
        y: homePosY,
        z: 0,
        scale: homeScale,
        rotX: BASE_ROT_X,
        rotY: BASE_ROT_Y,
        rotZ: BASE_ROT_Z
      };
    }

    const cfg = PERCH_TARGETS[tabId];
    if (cfg) {
      const el = document.querySelector(cfg.selector);
      if (el) {
        const rect = cfg.isFixed
          ? el.getBoundingClientRect()
          : (cfg.wordMatch
            ? getWordRectInElement(el, cfg.wordMatch, useRestingCoords)
            : (useRestingCoords ? getRestingCardRect(el) : el.getBoundingClientRect()));
        if (rect.width > 16 && rect.height > 12) {
          const px = cfg.anchorX(rect);
          const py = cfg.anchorY(rect);
          const perchZ = 0.35;
          const wp = screenToWorld(px, py, perchZ);
          const isMobile = window.innerWidth <= 1024;
          // Lock perched 3D size 1:1 with the fluid vw/vh/rem UI across laptops, 5K iMacs & any browser zoom level!
          const remRatio = getRemRatio();
          const vhScale = THREE.MathUtils.clamp(remRatio * (900 / Math.max(window.innerHeight, 620)), 0.56, 1.15);
          const sc = (isMobile ? cfg.scale * 0.85 : cfg.scale) * vhScale;
          // Dynamic perspective-exact footOffset from actual screen ndcY so all 6 claws sit flush at 0px
          // on ANY monitor height and ANY vertical card position!
          const ndcY = 1 - (py / Math.max(window.innerHeight, 1)) * 2;
          const footOffset = cfg.footOffset !== undefined ? cfg.footOffset : (1.74 - 0.36 * ndcY);
          return {
            mode: 'perch',
            x: wp.x,
            y: wp.y + footOffset * sc,
            z: perchZ,
            surfaceY: wp.y,
            shadowOpacity: cfg.shadowOpacity !== undefined ? cfg.shadowOpacity : 0.92,
            scale: sc,
            rotX: cfg.rotX,
            rotY: cfg.rotY,
            rotZ: cfg.rotZ
          };
        }
      }
    }

    return {
      mode: 'hidden',
      x: homePosX + 4.5,
      y: homePosY + 2.8,
      z: -2.0,
      scale: 0.22,
      rotX: 0.15,
      rotY: -1.4,
      rotZ: 0.12
    };
  }

  function detectActiveTabId() {
    const activePanel = document.querySelector('.h-panel.is-active');
    if (activePanel && activePanel.id) return activePanel.id;
    const h = (window.location.hash || '').replace('#', '');
    return h || 'home';
  }

  // Build ONE pre-computed silky 3D Catmull-Rom flight curve per tab transition (zero per-frame rebuilds!)
  function buildFlightCurve(start, target, destMode, useTurnAround) {
    const isNarrow = window.innerWidth <= 1024;
    const xSpan = isNarrow ? 1.6 : 3.0;

    if (destMode === 'perch') {
      // Perch -> Perch Hop:
      if (start.scale <= 0.6) {
        if (useTurnAround) {
          // Rightward Perch Hop onto .h-pager (Contact -> .h-pager, About -> .h-pager):
          // Lift slightly forward while turning head right -> glide HEAD-FIRST rightward -> wrap gently past right edge
          // while turning head back front-left -> settle cleanly onto .h-pager! (ZERO backward / tail-first flight!)
          const goingDown = target.y < start.y;
          return new THREE.CatmullRomCurve3([
            new THREE.Vector3(start.x, start.y, start.z),
            new THREE.Vector3(THREE.MathUtils.lerp(start.x, target.x, 0.22), start.y + (goingDown ? 0.28 : 0.42), 1.05),
            new THREE.Vector3(THREE.MathUtils.lerp(start.x, target.x, 0.78), THREE.MathUtils.lerp(start.y, target.y, 0.66), 1.15),
            new THREE.Vector3(target.x + 0.26, target.y + 0.38, 0.62),
            new THREE.Vector3(target.x, target.y, target.z)
          ], false, 'centripetal', 0.5);
        }
        // Single-direction Perch Hop (About <-> Contact, or .h-pager -> About / Contact):
        // One smooth direct front-facing arc without turning around!
        const dxShift = target.x < start.x ? (isNarrow ? 0.65 : 1.15) : (isNarrow ? 0.25 : 0.40);
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(start.x, start.y, start.z),
          new THREE.Vector3(THREE.MathUtils.lerp(start.x, target.x, 0.32) - dxShift * 0.6, THREE.MathUtils.lerp(start.y, target.y, 0.36), 1.02),
          new THREE.Vector3(THREE.MathUtils.lerp(start.x, target.x, 0.72) - dxShift * 0.4, THREE.MathUtils.lerp(start.y, target.y, 0.76), 0.72),
          new THREE.Vector3(target.x, target.y, target.z)
        ], false, 'centripetal', 0.5);
      }

      // Hero -> Bottom-right .h-pager Perch (when target is near bottom of screen):
      if (target.y < -1.2) {
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(start.x, start.y, start.z),
          new THREE.Vector3(start.x - xSpan * 0.65, start.y + 0.25, 1.55),
          new THREE.Vector3(start.x - xSpan * 0.95, (start.y + target.y) * 0.5 + 0.25, 1.15),
          new THREE.Vector3((start.x + target.x) * 0.5 - 0.65, target.y + 1.05, 0.65),
          new THREE.Vector3(target.x - 0.22, target.y + 0.36, 0.40),
          new THREE.Vector3(target.x, target.y, target.z)
        ], false, 'centripetal', 0.5);
      }

      // Hero -> About Perch (top-right card):
      // Smooth wide sweeping S-loop: launch forward-left -> wide gentle climbing arc -> sweep right -> arrive cleanly!
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(start.x, start.y, start.z),
        new THREE.Vector3(start.x - xSpan * 0.78, start.y - 0.32, 1.85),
        new THREE.Vector3(start.x - xSpan * 1.25, start.y + 1.05, 1.05),
        new THREE.Vector3((start.x + target.x) * 0.5 - xSpan * 0.55, Math.min(target.y + 0.55, 3.05), -0.35),
        new THREE.Vector3(target.x - 0.25, Math.min(target.y + 0.36, 3.00), 0.35),
        new THREE.Vector3(target.x, target.y, target.z)
      ], false, 'centripetal', 0.5);
    }

    if (destMode === 'home') {
      // Perch -> Hero Return:
      // Graceful forward-facing sweeping glide staying strictly in front of the viewer (+Z -> 0)
      if (start.y < target.y - 1.5) {
        // Rising forward-left swoop from bottom-right .h-pager pill up to Hero hover
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(start.x, start.y, start.z),
          new THREE.Vector3(start.x - 0.55, start.y + 0.65, 0.85),
          new THREE.Vector3((start.x + target.x) * 0.5 - 0.50, (start.y + target.y) * 0.5 + 0.25, 0.95),
          new THREE.Vector3(target.x + 0.42, target.y - 0.14, 0.36),
          new THREE.Vector3(target.x, target.y, target.z)
        ], false, 'centripetal', 0.5);
      }
      if (start.x < target.x - 0.8) {
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(start.x, start.y, start.z),
          new THREE.Vector3(start.x + 0.45, start.y - 0.12, 0.85),
          new THREE.Vector3((start.x + target.x) * 0.5 + 0.10, (start.y + target.y) * 0.5 + 0.15, 0.92),
          new THREE.Vector3(target.x - 0.38, target.y + 0.18, 0.36),
          new THREE.Vector3(target.x, target.y, target.z)
        ], false, 'centripetal', 0.5);
      }
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(start.x, start.y, start.z),
        new THREE.Vector3(start.x - 0.45, start.y + 0.14, 0.72),
        new THREE.Vector3((start.x + target.x) * 0.5 - 0.15, (start.y + target.y) * 0.5 + 0.22, 0.84),
        new THREE.Vector3(target.x + 0.48, target.y + 0.16, 0.34),
        new THREE.Vector3(target.x, target.y, target.z)
      ], false, 'centripetal', 0.5);
    }

    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(start.x, start.y, start.z),
      new THREE.Vector3(start.x - 1.0, start.y + 0.85, 0.9),
      new THREE.Vector3(target.x, target.y, target.z)
    ], false, 'centripetal', 0.5);
  }

  function beginFlightToTab(tabId, immediate) {
    const prevMode = currentMode;
    const prevTabId = activeTabId;
    activeTabId = tabId || 'home';
    // Use layout-exact resting coordinates when flying (ignores .h-panel, --depth parallax & hCardIn translates!)
    const tgt = getTargetTransform(activeTabId, !immediate);
    currentMode = tgt.mode;
    flightEndTarget = tgt;

    if (globalLayer) {
      globalLayer.classList.toggle('is-home-tab', activeTabId === 'home');
      globalLayer.classList.toggle('is-hidden-tab', currentMode === 'hidden');
    }

    // Keep shadow map permanently warm (512x512 is ultra-fast) to avoid any 1-frame shadow-enable hitch on arrival!
    keyLight.castShadow = true;

    if (immediate) {
      liveState.x = tgt.x;
      liveState.y = tgt.y;
      liveState.z = tgt.z;
      liveState.scale = tgt.scale;
      liveState.wingEnergy = currentMode === 'perch' ? 0.0 : 1.0;
      liveState.turnWhip = 0.0;
      liveState.hoverBlend = 1.0;
      liveState.perchStance = currentMode === 'perch' ? 1.0 : 0.0;
      liveState.surfaceY = tgt.surfaceY !== undefined ? tgt.surfaceY : tgt.y;
      liveState.perchShadowMax = tgt.shadowOpacity !== undefined ? tgt.shadowOpacity : 0.92;
      dragonflyRoot.position.set(tgt.x, tgt.y, tgt.z);
      dragonflyRoot.scale.setScalar(tgt.scale);
      dragonflyRoot.rotation.set(tgt.rotX, tgt.rotY, tgt.rotZ, 'YXZ');
      activeFlightCurve = null;
      flightProgress = 1.0;
      return;
    }

    // If ALREADY perched on the exact same shared anchor (e.g. switching Services -> Projects -> Skills -> Journey -> Contact
    // while riding on .h-pager), stay grounded in place with a lively balance wing-flutter instead of flying away!
    const distToTarget = Math.hypot(dragonflyRoot.position.x - tgt.x, dragonflyRoot.position.y - tgt.y);
    if (prevMode === 'perch' && currentMode === 'perch' && flightProgress >= 0.95 && distToTarget < 0.25) {
      activeFlightCurve = null;
      flightProgress = 1.0;
      liveState.wingEnergy = Math.max(liveState.wingEnergy, 0.58);
      return;
    }

    flightStart.x = dragonflyRoot.position.x;
    flightStart.y = dragonflyRoot.position.y;
    flightStart.z = dragonflyRoot.position.z;
    flightStart.scale = dragonflyRoot.scale.x;
    flightStart.quat.copy(dragonflyRoot.quaternion);
    prevFlyYaw = dragonflyRoot.rotation.y;
    liveState.hoverBlend = 0.0;

    // Pre-build ONE smooth centripetal Catmull-Rom curve for the entire flight!
    isPerchHop = (currentMode === 'perch' && flightStart.scale <= 0.6);
    const isAboutContactHop =
      (prevTabId === 'about' && activeTabId === 'contact') ||
      (prevTabId === 'contact' && activeTabId === 'about');
    isTurnAroundHop = isPerchHop && !isAboutContactHop && (tgt.x > flightStart.x + 0.6);
    activeFlightCurve = buildFlightCurve(flightStart, tgt, currentMode, isTurnAroundHop);
    activeFlightDuration = currentMode === 'home'
      ? FLIGHT_DURATION_HOME
      : (isTurnAroundHop ? 2.18 : (isPerchHop ? 1.85 : FLIGHT_DURATION_PERCH));
    _endQuat.setFromEuler(_tmpEuler.set(tgt.rotX, tgt.rotY, tgt.rotZ, 'YXZ'));

    flightProgress = 0.0;
    dragOffsetX = 0;
    dragOffsetY = 0;
  }

  function handleResize() {
    const w = Math.max(window.innerWidth, 280);
    const h = Math.max(window.innerHeight, 280);
    camera.aspect = w / h;

    const isStacked = w <= 1024;
    if (isStacked) {
      homePosX = 0.0;
      homePosY = 1.65;
      homeScale = 0.72;
      camera.position.set(0, 0, w < 460 ? 16.5 : 14.8);
    } else {
      camera.position.set(0, 0, 14.5);
      // Lock Hero 3D dragonfly 1:1 with fluid vw/vh/rem typography across all displays & zoom levels!
      const remRatio = getRemRatio();
      homeScale = THREE.MathUtils.clamp(remRatio * (900 / Math.max(h, 680)), 0.52, 1.06);
      const spacer = document.querySelector('#home .hero-dragonfly-spacer');
      if (spacer && spacer.offsetWidth > 140) {
        const sr = getRestingCardRect(spacer);
        const wp = screenToWorld(sr.left + sr.width * 0.62, sr.top + sr.height * 0.46, 0);
        homePosX = wp.x;
        homePosY = wp.y + 0.14 * homeScale;
      } else {
        const aspectRatio = w / h;
        homePosX = Math.min(3.15, Math.max(2.35, aspectRatio * 1.72));
        homePosY = 0.42;
      }
    }

    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // Dynamically update pixelRatio on browser zoom / resize so WebGL backing buffer
    // stays crisp at native resolution and NEVER overflows GPU max texture limits when zoomed out!
    const safeDpr = Math.min(window.devicePixelRatio || 1, 2, 3840 / Math.max(w, h, 1));
    renderer.setPixelRatio(Math.max(safeDpr, 0.25));
    renderer.setSize(w, h, false);

    // Keep shadow planes aligned & proportionally scaled underneath home hero dragonfly
    shadowCatcher.position.set(homePosX, homePosY - 2.12 * homeScale, 0);
    softHaloShadow.position.set(homePosX, homePosY - 2.14 * homeScale, 0);
    softHaloShadow.scale.setScalar(homeScale);

    // Re-sync perched target immediately on resize/zoom so dragonfly stays locked on .h-pager / card corner
    if (currentMode === 'perch' && !activeFlightCurve) {
      const tgt = getTargetTransform(activeTabId, false);
      if (tgt.mode === 'perch') {
        liveState.x = tgt.x;
        liveState.y = tgt.y;
        liveState.z = tgt.z;
        liveState.scale = tgt.scale;
        if (tgt.surfaceY !== undefined) liveState.surfaceY = tgt.surfaceY;
      }
    }
  }
  handleResize();
  window.addEventListener('resize', handleResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleResize);
  }

  function syncTheme() {
    if (document.body.classList.contains('light-theme')) {
      requestAnimationFrame(() => {
        handleResize();
        beginFlightToTab(detectActiveTabId(), true);
      });
    }
  }
  new MutationObserver(syncTheme).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('portfolio:themechange', syncTheme);

  // Listen for horizontal tab switches from parallax-tabs.js!
  window.addEventListener('portfolio:tabchange', (e) => {
    const id = (e.detail && e.detail.id) || detectActiveTabId();
    beginFlightToTab(id, false);
  });

  // Initial sync after parallax-tabs initializes
  setTimeout(() => beginFlightToTab(detectActiveTabId(), true), 60);

  // Pointer tracking & 360° drag-to-orbit on Hero (#home) without blocking any buttons/links
  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOffsetY = 0;
  let dragOffsetX = 0;

  window.addEventListener('mousemove', (e) => {
    pointer.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    pointer.ty = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    if (isDragging) {
      dragOffsetY += (e.clientX - dragStartX) * 0.009;
      dragOffsetX += (e.clientY - dragStartY) * 0.007;
      dragOffsetX = Math.max(-1.15, Math.min(1.15, dragOffsetX));
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    }
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('light-theme')) return;
    if (activeTabId !== 'home') return;
    if (e.target.closest('a, button, input, textarea, .avatar-wrapper, .avatar-lightbox, .navbar, .h-pager, .modal-backdrop, .editor-toolbar, .editor-float-btn')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    document.body.classList.add('dragonfly-dragging');
  });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    document.body.classList.remove('dragonfly-dragging');
  });

  // ============================================================================
  // 10. 60FPS FLIGHT, SHRINK, PERCH & IDLE ANIMATION LOOP (LIGHT MODE ONLY)
  // ============================================================================
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let elapsed = 0;
  let wingPhase = 0;
  let currentFlapSpeed = 29.0;

  function easeInOutCubic(u) {
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function easeOutCubic(u) {
    return 1 - Math.pow(1 - u, 3);
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smootherstep(x) {
    const t = clamp01(x);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!document.body.classList.contains('light-theme')) return;
    if (document.hidden) return;
    if (currentMode === 'hidden' && flightProgress >= 1.0) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    const t = elapsed;

    // Frame-rate-independent exponential smoothing factors (silky at 60Hz, 120Hz, 144Hz!)
    const ptrSmooth = 1 - Math.exp(-5.5 * dt);
    pointer.x += (pointer.tx - pointer.x) * ptrSmooth;
    pointer.y += (pointer.ty - pointer.y) * ptrSmooth;
    if (!isDragging) {
      const decay = Math.exp(-4.0 * dt);
      dragOffsetY *= decay;
      dragOffsetX *= decay;
    }

    const isFlying = flightProgress < 1.0 && activeFlightCurve !== null;
    if (isFlying) {
      flightProgress = Math.min(1.0, flightProgress + dt / activeFlightDuration);
    }

    if (isFlying) {
      const p = flightProgress;
      const target = flightEndTarget;

      // Single C2-continuous quintic smootherstep along pre-built spline (ZERO seams or kinks!)
      const sp = smootherstep(p);
      const u = Math.min(0.9999, Math.max(0.0, sp));
      activeFlightCurve.getPointAt(u, _posVec);

      liveState.x = _posVec.x;
      liveState.y = _posVec.y;
      liveState.z = _posVec.z;
      liveState.scale = THREE.MathUtils.lerp(flightStart.scale, target.scale, sp);

      if (currentMode === 'home') {
        // Return Flight (About -> Hero):
        // Exact C2-continuous quaternion slerp to live Hero pose + zero-seam aerial sweep envelope.
        // Guarantees 0.000° residual error and 0°/s velocity seam at landing (ZERO head whip, ZERO dip-and-bounce!)
        const arrivalRotY = target.rotY + pointer.x * 0.56 + Math.sin(t * 0.65) * 0.06;
        const arrivalRotX = target.rotX + pointer.y * 0.32 + Math.cos(t * 0.85) * 0.04;
        const arrivalRotZ = target.rotZ - pointer.x * 0.10;
        _endQuat.setFromEuler(_tmpEuler.set(arrivalRotX, arrivalRotY, arrivalRotZ, 'YXZ'));

        const arcEnv = Math.sin(Math.PI * sp); // Strictly 0 and 0-derivative at p=0 AND p=1!
        _tmpQuat.copy(flightStart.quat).slerp(_endQuat, sp);
        _flightDeltaQuat.setFromEuler(_tmpEuler.set(
          -0.08 * arcEnv, // Level heroic glide pitch (all 4 Voronoi wings wide & crisp!)
          -0.22 * arcEnv, // Smooth ~12.6° sweeping turn into left glide (never backward!)
          -0.17 * arcEnv, // Graceful ~9.7° aerodynamic bank, rolling cleanly level on arrival
          'YXZ'
        ));
        _tmpQuat.multiply(_flightDeltaQuat);
        dragonflyRoot.quaternion.copy(_tmpQuat);
      } else if (isPerchHop) {
        // Perch -> Perch Hop:
        const pRotY = target.rotY + pointer.x * 0.10;
        const pRotX = target.rotX + pointer.y * 0.04;
        _endQuat.setFromEuler(_tmpEuler.set(pRotX, pRotY, target.rotZ, 'YXZ'));

        const goingUp = target.y > flightStart.y;

        if (isTurnAroundHop) {
          // Rightward Perch Hop onto .h-pager (Contact -> .h-pager, About -> .h-pager):
          // Smooth front-facing head turn (-58° -> +64° head-first right cruise -> smoothly turn back -58° to land!)
          // Uses exact C2 flat-top envelope (0 value & 0 slope at takeoff AND touchdown -> ZERO stutter, ZERO backward slide!)
          const turnIn = smootherstep(clamp01(p / 0.34));
          const turnOut = smootherstep(clamp01((p - 0.64) / 0.36));
          const turnEnv = turnIn * (1.0 - turnOut);
          const bankEnv = -0.22 * Math.sin(Math.PI * turnIn) + 0.20 * Math.sin(Math.PI * turnOut);
          const pitchCruise = (goingUp ? -0.24 : 0.16) * turnEnv;

          // Interpolate base Euler cleanly in YXZ so the yaw sweeps FRONT-WARD through 0° (+2.14 rad = +122° right!)
          const startEuler = _tmpEuler.setFromQuaternion(flightStart.quat, 'YXZ');
          const baseX = THREE.MathUtils.lerp(startEuler.x, pRotX, sp);
          const baseY = THREE.MathUtils.lerp(startEuler.y, pRotY, sp);
          const baseZ = THREE.MathUtils.lerp(startEuler.z, target.rotZ, sp);
          _tmpQuat.setFromEuler(_tmpEuler.set(
            baseX + pitchCruise,
            baseY + 2.12 * turnEnv, // Sweeps cleanly -58° -> 0° -> +64° (front-right!) -> 0° -> -58°!
            baseZ + bankEnv,
            'YXZ'
          ));
          dragonflyRoot.quaternion.copy(_tmpQuat);
        } else {
          // Leftward Perch Hop (.h-pager -> About / Contact):
          // Exact C2-continuous quaternion slerp + smooth aerial climb envelope (ZERO backward whip, ZERO stutter!)
          const arcEnv = Math.sin(Math.PI * sp);
          _tmpQuat.copy(flightStart.quat).slerp(_endQuat, sp);
          _flightDeltaQuat.setFromEuler(_tmpEuler.set(
            (goingUp ? -0.32 : 0.14) * arcEnv,
            -0.22 * arcEnv,
            -0.15 * arcEnv,
            'YXZ'
          ));
          _tmpQuat.multiply(_flightDeltaQuat);
          dragonflyRoot.quaternion.copy(_tmpQuat);
        }
      } else {
        // Outbound Flight from Hero (Hero -> About Perch / Hero -> .h-pager):
        // Full tangent-following aerospace flight loop with banked turns
        activeFlightCurve.getTangentAt(u, _tanVec).normalize();
        activeFlightCurve.getTangentAt(Math.min(0.9999, u + 0.04), _tanAhead).normalize();

        const velYaw = Math.atan2(_tanVec.x, _tanVec.z);
        const horizSpeed = Math.hypot(_tanVec.x, _tanVec.z);
        const velPitch = THREE.MathUtils.clamp(-Math.atan2(_tanVec.y, Math.max(horizSpeed, 0.001)), -0.55, 0.55);

        const yawAhead = Math.atan2(_tanAhead.x, _tanAhead.z);
        let yawDelta = yawAhead - velYaw;
        if (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
        if (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
        const bank = THREE.MathUtils.clamp(-yawDelta * 1.9, -0.52, 0.52);

        _tmpEuler.set(velPitch * 0.65 + 0.14, velYaw, bank, 'YXZ');
        _tmpQuat.setFromEuler(_tmpEuler);

        if (p < 0.18) {
          const wStart = 1.0 - smootherstep(p / 0.18);
          _tmpQuat.slerp(flightStart.quat, wStart);
        } else if (p > 0.68) {
          // Include subtle live cursor glance on perch arrival for 0° landing seam!
          if (currentMode === 'perch') {
            const pRotY = target.rotY + pointer.x * 0.14;
            const pRotX = target.rotX + pointer.y * 0.08;
            _endQuat.setFromEuler(_tmpEuler.set(pRotX, pRotY, target.rotZ, 'YXZ'));
          }
          const wEnd = smootherstep((p - 0.68) / 0.32);
          _tmpQuat.slerp(_endQuat, wEnd);
        }

        const rotSmooth = 1 - Math.exp(-6.2 * dt);
        dragonflyRoot.quaternion.slerp(_tmpQuat, rotSmooth);
      }

      dragonflyRoot.position.set(liveState.x, liveState.y, liveState.z);
      dragonflyRoot.scale.setScalar(liveState.scale);

      // Secondary smooth tail lag
      let yawRate = dragonflyRoot.rotation.y - prevFlyYaw;
      if (yawRate > Math.PI) yawRate -= Math.PI * 2;
      if (yawRate < -Math.PI) yawRate += Math.PI * 2;
      prevFlyYaw = dragonflyRoot.rotation.y;
      liveState.turnWhip += (THREE.MathUtils.clamp(yawRate * 5.0, -0.35, 0.35) - liveState.turnWhip) * (1 - Math.exp(-8 * dt));

      // Energetic continuous wingbeats on return flight & perch hops (wings stay boldly visible!) + natural fold on touchdown
      let desiredEnergy = 1.18;
      if (isPerchHop) {
        if (p < 0.14) desiredEnergy = THREE.MathUtils.lerp(0.35, 1.24, smootherstep(p / 0.14));
        else if (p > 0.84) desiredEnergy = 1.18 * (1.0 - smootherstep((p - 0.84) / 0.16));
      } else if (currentMode === 'perch') {
        if (p > 0.46 && p < 0.60) desiredEnergy = 0.52;
        else if (p > 0.88) desiredEnergy = 1.0 - smootherstep((p - 0.88) / 0.12);
      } else if (currentMode === 'home') {
        if (p < 0.16) desiredEnergy = THREE.MathUtils.lerp(0.35, 1.22, smootherstep(p / 0.16));
        else if (p > 0.72) desiredEnergy = THREE.MathUtils.lerp(1.18, 1.0, smootherstep((p - 0.72) / 0.28));
      }
      liveState.wingEnergy += (desiredEnergy - liveState.wingEnergy) * (1 - Math.exp(-9 * dt));

      // Smoothly transition legs into grounded flush perch stance on touchdown (and release on takeoff!)
      const desiredPerchStance = currentMode === 'perch'
        ? (p > 0.78 ? smootherstep((p - 0.78) / 0.22) : (flightStart.scale <= 0.6 && p < 0.14 ? 1.0 - smootherstep(p / 0.14) : 0.0))
        : (flightStart.scale < 0.5 ? 1.0 - smootherstep(p / 0.14) : 0.0);
      liveState.perchStance += (desiredPerchStance - liveState.perchStance) * (1 - Math.exp(-12 * dt));
      if (target.surfaceY !== undefined) liveState.surfaceY = target.surfaceY;
      if (target.shadowOpacity !== undefined) liveState.perchShadowMax = target.shadowOpacity;

      // Release curve ONLY AFTER the final frame has finished sampling it (prevents null TypeError hitch!)
      if (flightProgress >= 1.0) {
        activeFlightCurve = null;
      }
    } else if (currentMode === 'home') {
      const target = getTargetTransform('home', true);
      const posSmooth = 1 - Math.exp(-5.5 * dt);
      liveState.hoverBlend = Math.min(1.0, liveState.hoverBlend + dt * 1.4);
      const hb = smootherstep(liveState.hoverBlend);
      const hoverY = reducedMotion ? 0 : (Math.sin(t * 2.0) * 0.14 + Math.sin(t * 4.0) * 0.025) * hb;
      const hoverX = reducedMotion ? 0 : (Math.cos(t * 1.15) * 0.08) * hb;
      liveState.x += (target.x - liveState.x) * posSmooth;
      liveState.y += (target.y - liveState.y) * posSmooth;
      liveState.z += (target.z - liveState.z) * posSmooth;
      liveState.scale += (target.scale - liveState.scale) * posSmooth;

      dragonflyRoot.position.set(liveState.x + hoverX, liveState.y + hoverY, liveState.z);
      dragonflyRoot.scale.setScalar(liveState.scale);

      const targetRotY = target.rotY + pointer.x * 0.56 + dragOffsetY + Math.sin(t * 0.65) * 0.06;
      const targetRotX = target.rotX + pointer.y * 0.32 + dragOffsetX + Math.cos(t * 0.85) * 0.04;
      const targetRotZ = target.rotZ - pointer.x * 0.10;
      _tmpQuat.setFromEuler(_tmpEuler.set(targetRotX, targetRotY, targetRotZ, 'YXZ'));
      dragonflyRoot.quaternion.slerp(_tmpQuat, 1 - Math.exp(-5.5 * dt));

      liveState.wingEnergy += (1.0 - liveState.wingEnergy) * (1 - Math.exp(-6 * dt));
      liveState.perchStance += (0.0 - liveState.perchStance) * (1 - Math.exp(-10 * dt));
    } else if (currentMode === 'perch') {
      // Smoothly track live card rect (handles vertical scroll & resize seamlessly once landed!)
      const target = getTargetTransform(activeTabId, false);
      const trackSmooth = 1 - Math.exp(-14.0 * dt);
      liveState.x += (target.x - liveState.x) * trackSmooth;
      liveState.y += (target.y - liveState.y) * trackSmooth;
      liveState.z += (target.z - liveState.z) * trackSmooth;
      liveState.scale += (target.scale - liveState.scale) * trackSmooth;
      if (target.surfaceY !== undefined) {
        liveState.surfaceY += (target.surfaceY - liveState.surfaceY) * trackSmooth;
      }
      if (target.shadowOpacity !== undefined) {
        liveState.perchShadowMax = target.shadowOpacity;
      }

      // Feet stay 100% LOCKED SOLID on the card edge (no floating vertical bob!)
      dragonflyRoot.position.set(liveState.x, liveState.y, liveState.z);
      dragonflyRoot.scale.setScalar(liveState.scale);

      const perchRotY = target.rotY + pointer.x * 0.10;
      const perchRotX = target.rotX + pointer.y * 0.04;
      _tmpQuat.setFromEuler(_tmpEuler.set(perchRotX, perchRotY, target.rotZ, 'YXZ'));
      dragonflyRoot.quaternion.slerp(_tmpQuat, 1 - Math.exp(-6.0 * dt));

      const twitchCycle = t % 4.6;
      const twitch = (!reducedMotion && twitchCycle > 4.25) ? Math.sin((twitchCycle - 4.25) * 28.0) * 0.18 : 0.0;
      liveState.wingEnergy += (Math.max(0.0, twitch) - liveState.wingEnergy) * (1 - Math.exp(-9 * dt));
      liveState.perchStance += (1.0 - liveState.perchStance) * (1 - Math.exp(-12 * dt));
    }

    // Expressive head glance toward cursor in both hovering & perched states
    headGroup.rotation.y = pointer.x * (currentMode === 'perch' ? 0.34 : 0.28);
    headGroup.rotation.x = pointer.y * (currentMode === 'perch' ? 0.22 : 0.18);

    // Continuous integrated wingPhase (ZERO wing teleport/snap when transitioning flight -> hover!)
    const desiredFlapSpeed = reducedMotion ? 3.5 : (isFlying ? 35.0 : 29.0);
    currentFlapSpeed += (desiredFlapSpeed - currentFlapSpeed) * (1 - Math.exp(-6.0 * dt));
    wingPhase += dt * currentFlapSpeed;

    const activeAmp = (reducedMotion ? 0.10 : 0.42) * liveState.wingEnergy;
    // Lower resting dihedral (-0.14) when perched so wings droop naturally like a real resting dragonfly!
    const restDihedral = THREE.MathUtils.lerp(-0.14, 0.20, clamp01(liveState.wingEnergy));
    wings.forEach((w) => {
      const phaseOffset = w.isFore ? 0 : -1.05;
      const beat = Math.sin(wingPhase + phaseOffset);
      w.pivot.rotation.z = w.side * (restDihedral + beat * activeAmp);
      w.pivot.rotation.x = w.basePitch * THREE.MathUtils.lerp(0.30, 1.0, clamp01(liveState.wingEnergy)) + Math.cos(wingPhase + phaseOffset) * 0.17 * liveState.wingEnergy;
    });

    // Decay tail whip smoothly when settled
    if (!isFlying) {
      liveState.turnWhip *= 0.88;
    }

    // Subtle tail breathing + grounded flush perch leg articulation (all 6 claws plant on the ledge!)
    const perchLegAngles = [0.46, -0.02, -0.12]; // All 6 tips plant directly on the card rim with 0px gap!
    const ps = clamp01(liveState.perchStance);
    legPivots.forEach((lp) => {
      const idleSwing = reducedMotion ? 0 : Math.sin(t * 2.1 + lp.pIdx) * 0.035 * (1.0 - ps);
      lp.pivot.rotation.x = perchLegAngles[lp.pIdx] * ps + idleSwing;
    });

    if (!reducedMotion) {
      // Smooth hierarchical rotational breathing & aerial whip (zero segment detachment!)
      const tailWaveAmp = currentMode === 'perch' && !isFlying ? 0.005 : 0.013;
      tailSegments.forEach((seg) => {
        seg.pivot.rotation.x = seg.basePitch + Math.sin(t * 2.3 - seg.idx * 0.42) * tailWaveAmp;
        seg.pivot.rotation.y = -liveState.turnWhip * 0.055;
      });
    }

    // Smoothly fade Hero studio floor shadow vs Universal Perch Card Contact Shadow!
    const heroShadowAlpha = currentMode === 'home'
      ? (isFlying ? smootherstep((flightProgress - 0.65) / 0.35) : 1.0)
      : (isFlying && flightStart.scale > 0.7 ? 1.0 - smootherstep(flightProgress / 0.30) : 0.0);
    shadowCatcher.material.opacity = 0.16 * heroShadowAlpha;
    softHaloShadow.material.opacity = 0.85 * heroShadowAlpha;
    dust.visible = currentMode === 'home';

    // Universal perch contact shadow: tracks exact 6-claw footprint on ANY card edge or heading!
    const perchShadowAlpha = ps * ps;
    perchContactShadow.visible = perchShadowAlpha > 0.005;
    if (perchContactShadow.visible) {
      dragonflyRoot.updateMatrixWorld(true);
      footCentroid.getWorldPosition(_footWorldPos);
      perchContactShadow.position.set(_footWorldPos.x, liveState.surfaceY, liveState.z - 0.02);
      perchContactShadow.scale.setScalar(liveState.scale);
      perchContactShadow.material.opacity = liveState.perchShadowMax * perchShadowAlpha;
    }

    // Only render the 512x512 shadow pass when Hero floor shadow is actually visible!
    // Cuts GPU load in half during CSS tab slide + mid-flight (eliminates frame-drop hitches!)
    if (heroShadowAlpha > 0.01) {
      shadowFrameTick = (shadowFrameTick + 1) & 1;
      if (!isFlying || shadowFrameTick === 0) {
        renderer.shadowMap.needsUpdate = true;
      }
    }

    dust.rotation.y = t * 0.04;
    renderer.render(scene, camera);
  }

  animate();
  window.HeroDragonfly3D = { syncTheme, handleResize, beginFlightToTab, PERCH_TARGETS };
})();
