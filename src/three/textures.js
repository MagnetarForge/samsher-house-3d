import * as THREE from 'three';

function createCanvas(w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeNoise(ctx, w, h, alpha = 0.04) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * alpha;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function configureTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Create procedural PBR architectural material library.
 * @param {'original' | 'modern'} variant
 */
export function createArchitecturalMaterials(variant = 'original') {
  const isModern = variant === 'modern';
  const disposables = [];
  const track = (t) => {
    disposables.push(t);
    return t;
  };

  // 1. Exterior Primary Plaster (Original: #ECE6DA Warm Ivory | Modern: #F1ECE2 Refined Warm Ivory)
  const ivoryCanvas = createCanvas(512, 512);
  const iv = ivoryCanvas.getContext('2d');
  iv.fillStyle = isModern ? '#F1ECE2' : '#ECE6DA';
  iv.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 42;
    iv.fillStyle =
      Math.random() > 0.5
        ? isModern ? 'rgba(255,253,248,0.09)' : 'rgba(255,252,245,0.08)'
        : isModern ? 'rgba(186,174,156,0.05)' : 'rgba(180,168,150,0.06)';
    iv.beginPath();
    iv.arc(x, y, r, 0, Math.PI * 2);
    iv.fill();
  }
  makeNoise(iv, 512, 512, isModern ? 0.025 : 0.035);
  const ivoryTex = track(configureTex(ivoryCanvas, 0.14, 0.14));

  // Stucco bump
  const bumpCanvas = createCanvas(256, 256);
  const bm = bumpCanvas.getContext('2d');
  bm.fillStyle = '#808080';
  bm.fillRect(0, 0, 256, 256);
  makeNoise(bm, 256, 256, isModern ? 0.11 : 0.16);
  const plasterBump = track(configureTex(bumpCanvas, 0.25, 0.25, false));

  // 2. Greige Texture Plaster (Original: #ACA59B | Modern: #BDB6AA refined Light Greige)
  const greigeCanvas = createCanvas(512, 512);
  const gr = greigeCanvas.getContext('2d');
  gr.fillStyle = isModern ? '#B8B1A6' : '#ACA59B';
  gr.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    gr.fillStyle = Math.random() > 0.5 ? 'rgba(240,235,225,0.07)' : 'rgba(90,85,78,0.06)';
    gr.fillRect(x, y, 2 + Math.random() * 16, 2 + Math.random() * 10);
  }
  if (isModern) {
    // Subtle architectural horizontal micro-fluting lines on modern lime-wash texture
    gr.fillStyle = 'rgba(255,255,255,0.035)';
    for (let y = 0; y < 512; y += 32) {
      gr.fillRect(0, y, 512, 2);
    }
  }
  makeNoise(gr, 512, 512, isModern ? 0.042 : 0.06);
  const greigeTex = track(configureTex(greigeCanvas, 0.16, 0.16));

  // 3. Split-Face Slate / Charcoal Stone Plinth
  const slateCanvas = createCanvas(512, 256);
  const sl = slateCanvas.getContext('2d');
  sl.fillStyle = isModern ? '#3B3F45' : '#474A4E';
  sl.fillRect(0, 0, 512, 256);
  const rows = isModern ? 10 : 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -32;
    while (x < 512) {
      const bw = 54 + Math.floor(Math.random() * 62);
      const shade = isModern ? 62 + Math.floor(Math.random() * 34) : 78 + Math.floor(Math.random() * 44);
      const warm = isModern ? Math.floor(Math.random() * 8) : Math.floor(Math.random() * 10);
      sl.fillStyle = `rgb(${shade + warm},${shade + 3},${shade + (isModern ? 5 : 6)})`;
      sl.fillRect(x + 2, r * rowH + 2, bw - 4, rowH - 4);
      sl.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.05})`;
      sl.fillRect(x + 2, r * rowH + 2, bw - 4, 3);
      sl.fillStyle = 'rgba(0,0,0,0.24)';
      sl.fillRect(x + 2, (r + 1) * rowH - 3, bw - 4, 2);
      x += bw;
    }
  }
  makeNoise(sl, 512, 256, 0.05);
  const slateTex = track(configureTex(slateCanvas, 0.25, 0.55));
  const slateBump = track(configureTex(slateCanvas, 0.25, 0.55, false));

  // 4. Warm Sandstone / Dholpur Ashlar Cladding (Modern: richer natural sand-beige veining)
  const sandCanvas = createCanvas(512, 512);
  const sd = sandCanvas.getContext('2d');
  sd.fillStyle = isModern ? '#CFC0A9' : '#BFA98C';
  sd.fillRect(0, 0, 512, 512);
  const sRows = 8;
  const sRowH = 512 / sRows;
  for (let r = 0; r < sRows; r++) {
    let x = (r % 2) * -60;
    while (x < 512) {
      const bw = 110 + Math.floor(Math.random() * 68);
      const v = Math.floor(Math.random() * 18) - 9;
      sd.fillStyle = isModern
        ? `rgb(${214 + v},${199 + v},${176 + v})`
        : `rgb(${198 + v},${176 + v},${148 + v})`;
      sd.fillRect(x + 2, r * sRowH + 2, bw - 4, sRowH - 4);
      if (isModern) {
        for (let g = 0; g < 6; g++) {
          sd.fillStyle = 'rgba(130,112,88,0.06)';
          sd.fillRect(x + 4, r * sRowH + 6 + Math.random() * (sRowH - 12), bw - 8, 2);
        }
      }
      sd.strokeStyle = isModern ? 'rgba(105,88,68,0.22)' : 'rgba(110,90,68,0.25)';
      sd.lineWidth = 2;
      sd.strokeRect(x + 2, r * sRowH + 2, bw - 4, sRowH - 4);
      x += bw;
    }
  }
  makeNoise(sd, 512, 512, 0.042);
  const sandTex = track(configureTex(sandCanvas, 0.35, 0.35));

  // 5. Fluted Wood Slats (Original: Teak #9A6B43 | Modern: Natural Walnut #6E472B)
  const woodCanvas = createCanvas(512, 512);
  const wd = woodCanvas.getContext('2d');
  wd.fillStyle = isModern ? '#3B2516' : '#53351F';
  wd.fillRect(0, 0, 512, 512);
  const slats = isModern ? 20 : 16;
  const sw = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const shade = Math.floor(Math.random() * 16) - 8;
    wd.fillStyle = isModern
      ? `rgb(${118 + shade},${78 + shade},${48 + shade})`
      : `rgb(${156 + shade},${106 + shade},${64 + shade})`;
    wd.fillRect(i * sw + 2.5, 0, sw - 5, 512);
    wd.fillStyle = isModern ? 'rgba(255,228,195,0.08)' : 'rgba(255,220,180,0.1)';
    wd.fillRect(i * sw + 3, 0, 3.5, 512);
    for (let g = 0; g < 18; g++) {
      wd.fillStyle = isModern ? 'rgba(42,22,10,0.15)' : 'rgba(70,40,18,0.11)';
      wd.fillRect(i * sw + 3 + Math.random() * (sw - 8), 0, 1.5, 512);
    }
  }
  const woodTex = track(configureTex(woodCanvas, 0.5, 0.5));

  // Natural smooth Walnut grain texture for doors, fins & interior furniture
  const walnutCanvas = createCanvas(256, 512);
  const wl = walnutCanvas.getContext('2d');
  wl.fillStyle = isModern ? '#6B4529' : '#623B20';
  wl.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 85; i++) {
    wl.fillStyle = i % 2 === 0 ? 'rgba(40,22,10,0.14)' : 'rgba(155,112,72,0.09)';
    wl.fillRect(Math.random() * 256, 0, 1 + Math.random() * 5, 512);
  }
  makeNoise(wl, 256, 512, 0.03);
  const walnutTex = track(configureTex(walnutCanvas, 1, 1));

  // 6. Interlocking Paver Blocks (plot apron / driveway)
  const paverCanvas = createCanvas(256, 256);
  const pv = paverCanvas.getContext('2d');
  pv.fillStyle = isModern ? '#ABA499' : '#9E978B';
  pv.fillRect(0, 0, 256, 256);
  const pr = 8;
  const ph = 256 / pr;
  for (let r = 0; r < pr; r++) {
    const off = (r % 2) * 32;
    for (let x = -32; x < 288; x += 64) {
      const v = Math.floor(Math.random() * 18) - 9;
      pv.fillStyle = isModern
        ? `rgb(${198 + v},${192 + v},${182 + v})`
        : `rgb(${182 + v},${176 + v},${166 + v})`;
      pv.fillRect(x + off + 2, r * ph + 2, 60, ph - 4);
    }
  }
  makeNoise(pv, 256, 256, 0.045);
  const paverTex = track(configureTex(paverCanvas, 9, 10));

  // 7. Interior Floor Tile Grid (Modern: warm Sand Beige large-format vitrified matte)
  const tileCanvas = createCanvas(256, 256);
  const tl = tileCanvas.getContext('2d');
  tl.fillStyle = isModern ? '#E6DEC9' : '#DDD7CC';
  tl.fillRect(0, 0, 256, 256);
  if (isModern) {
    // subtle natural travertine veining
    for (let i = 0; i < 40; i++) {
      tl.strokeStyle = 'rgba(175,160,138,0.12)';
      tl.lineWidth = 1.5;
      tl.beginPath();
      const sy = Math.random() * 256;
      tl.moveTo(0, sy);
      tl.bezierCurveTo(80, sy + (Math.random() - 0.5) * 18, 170, sy + (Math.random() - 0.5) * 18, 256, sy);
      tl.stroke();
    }
  }
  tl.strokeStyle = isModern ? 'rgba(148,136,118,0.22)' : 'rgba(130,120,108,0.28)';
  tl.lineWidth = isModern ? 1.5 : 2;
  const tileStep = isModern ? 128 : 64;
  for (let i = 0; i <= 256; i += tileStep) {
    tl.beginPath(); tl.moveTo(i, 0); tl.lineTo(i, 256); tl.stroke();
    tl.beginPath(); tl.moveTo(0, i); tl.lineTo(256, i); tl.stroke();
  }
  makeNoise(tl, 256, 256, 0.02);
  const tileTex = track(configureTex(tileCanvas, 6, 7));

  // 8. Lawn / Earth Ground
  const grassCanvas = createCanvas(256, 256);
  const gs = grassCanvas.getContext('2d');
  gs.fillStyle = isModern ? '#9EAC8A' : '#B8BC9F';
  gs.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    gs.fillStyle = Math.random() > 0.5
      ? (isModern ? 'rgba(104,126,78,0.24)' : 'rgba(128,142,96,0.24)')
      : (isModern ? 'rgba(148,162,118,0.22)' : 'rgba(165,168,125,0.22)');
    gs.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const grassTex = track(configureTex(grassCanvas, 20, 20));

  // 9. Asphalt Lane
  const roadCanvas = createCanvas(256, 256);
  const rd = roadCanvas.getContext('2d');
  rd.fillStyle = isModern ? '#595C60' : '#737472';
  rd.fillRect(0, 0, 256, 256);
  makeNoise(rd, 256, 256, 0.09);
  const roadTex = track(configureTex(roadCanvas, 18, 2));

  // Materials
  const materials = {
    ivoryWall: track(new THREE.MeshStandardMaterial({
      map: ivoryTex,
      bumpMap: plasterBump,
      bumpScale: isModern ? 0.032 : 0.04,
      roughness: isModern ? 0.84 : 0.88,
      metalness: 0.02
    })),
    creamWall: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xf5f0e6 : 0xf4f0e8,
      roughness: 0.9,
      metalness: 0.0
    })),
    greigeWall: track(new THREE.MeshStandardMaterial({
      map: greigeTex,
      bumpMap: plasterBump,
      bumpScale: isModern ? 0.045 : 0.06,
      roughness: 0.88,
      metalness: 0.02
    })),
    sageAccent: track(new THREE.MeshStandardMaterial({
      color: 0x6e8272,
      bumpMap: plasterBump,
      bumpScale: 0.03,
      roughness: 0.86,
      metalness: 0.02
    })),
    interiorWall: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xf5f0e6 : 0xf4f0e8,
      roughness: 0.92,
      metalness: 0.0
    })),
    slabEdge: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xcfc7b9 : 0xd6d0c4,
      roughness: 0.84,
      metalness: 0.02
    })),
    floorTile: track(new THREE.MeshStandardMaterial({
      map: tileTex,
      roughness: isModern ? 0.36 : 0.45,
      metalness: 0.04
    })),
    bathTile: track(new THREE.MeshStandardMaterial({
      color: 0xc8c2b7,
      roughness: 0.55,
      metalness: 0.02
    })),
    terraceTile: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xc9c1b4 : 0xc2bbb0,
      bumpMap: plasterBump,
      bumpScale: 0.03,
      roughness: 0.82,
      metalness: 0.02
    })),
    slatePlinth: track(new THREE.MeshStandardMaterial({
      map: slateTex,
      bumpMap: slateBump,
      bumpScale: 0.14,
      roughness: 0.82,
      metalness: 0.05
    })),
    sandstone: track(new THREE.MeshStandardMaterial({
      map: sandTex,
      bumpMap: plasterBump,
      bumpScale: 0.08,
      roughness: 0.84,
      metalness: 0.02
    })),
    woodSoffit: track(new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: isModern ? 0.58 : 0.62,
      metalness: 0.05
    })),
    walnut: track(new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.48,
      metalness: 0.06
    })),
    teakDoor: track(new THREE.MeshStandardMaterial({
      map: isModern ? walnutTex : undefined,
      color: isModern ? 0xffffff : 0x623b20,
      roughness: isModern ? 0.46 : 0.55,
      metalness: 0.06
    })),
    brassHardware: track(new THREE.MeshStandardMaterial({
      color: 0xc7a35a,
      roughness: 0.28,
      metalness: 0.85
    })),
    aluminium: track(new THREE.MeshStandardMaterial({
      color: 0x2b2f35,
      roughness: isModern ? 0.32 : 0.36,
      metalness: isModern ? 0.7 : 0.65
    })),
    steelRail: track(new THREE.MeshStandardMaterial({
      color: 0x282c32,
      roughness: 0.3,
      metalness: 0.74
    })),
    glass: track(new THREE.MeshPhysicalMaterial({
      color: isModern ? 0x6f94a8 : 0x7ea2b3,
      transparent: true,
      opacity: isModern ? 0.42 : 0.46,
      roughness: 0.06,
      metalness: 0.18,
      reflectivity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide
    })),
    frostedGlass: track(new THREE.MeshPhysicalMaterial({
      color: 0xcad6dc,
      transparent: true,
      opacity: 0.78,
      roughness: 0.46,
      metalness: 0.05,
      side: THREE.DoubleSide
    })),
    balconyGlass: track(new THREE.MeshPhysicalMaterial({
      color: isModern ? 0x9bc4d4 : 0xaad0de,
      transparent: true,
      opacity: 0.3,
      roughness: 0.05,
      metalness: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide
    })),
    granite: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0x7d7973 : 0x8f8c86,
      roughness: isModern ? 0.44 : 0.52,
      metalness: 0.08
    })),
    paver: track(new THREE.MeshStandardMaterial({
      map: paverTex,
      roughness: 0.9,
      metalness: 0.02
    })),
    grass: track(new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.96,
      metalness: 0.0
    })),
    road: track(new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.92,
      metalness: 0.02
    })),
    pipe: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xc8c2b7 : 0xd5cfc4,
      roughness: 0.5,
      metalness: 0.1
    })),
    waterTank: track(new THREE.MeshStandardMaterial({
      color: 0x2a2e33,
      roughness: 0.45,
      metalness: 0.1
    })),
    warmGlow: track(new THREE.MeshBasicMaterial({
      color: isModern ? 0xffe8b5 : 0xfff0c8
    })),
    soil: track(new THREE.MeshStandardMaterial({
      color: 0x4c3a2c,
      roughness: 0.98
    })),
    pot: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0x5c5852 : 0xb06645,
      roughness: 0.78,
      metalness: 0.04
    })),
    planterConcrete: track(new THREE.MeshStandardMaterial({
      color: 0x9b958c,
      roughness: 0.88
    })),
    neutralAccent: track(new THREE.MeshStandardMaterial({
      color: 0xc8bfb0,
      bumpMap: plasterBump,
      bumpScale: 0.03,
      roughness: 0.82,
      metalness: 0.02
    })),
    warmTaupeAccent: track(new THREE.MeshStandardMaterial({
      color: 0x9c9184,
      bumpMap: plasterBump,
      bumpScale: 0.03,
      roughness: 0.86,
      metalness: 0.02
    })),
    mirrorGlass: track(new THREE.MeshStandardMaterial({
      color: 0xdce4e8,
      roughness: 0.06,
      metalness: 0.92
    })),
    steelSink: track(new THREE.MeshStandardMaterial({
      color: 0xcfd4d9,
      roughness: 0.25,
      metalness: 0.82
    })),
    foliage: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0x4b6b43 : 0x4f7540,
      roughness: 0.82
    })),
    foliageLight: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0x6f8b5d : 0x6a8f4e,
      roughness: 0.8
    })),
    flower: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xd9d2c5 : 0xc95273,
      roughness: 0.78
    })),
    foundationGrid: track(new THREE.MeshStandardMaterial({
      color: 0x6d6962,
      roughness: 0.9
    })),
    compoundWall: track(new THREE.MeshStandardMaterial({
      color: isModern ? 0xe9e2d5 : 0xe3ddd1,
      roughness: 0.9
    })),
    kitchenCounter: track(new THREE.MeshStandardMaterial({
      color: 0x2e3135,
      roughness: 0.25,
      metalness: 0.18
    })),
    solarPanel: track(new THREE.MeshStandardMaterial({
      color: 0x1e2c44,
      roughness: 0.2,
      metalness: 0.65
    })),
    // Interior styling fabrics & finishes
    fabricBeige: track(new THREE.MeshStandardMaterial({
      color: 0xd9cfc0,
      roughness: 0.92,
      metalness: 0.0
    })),
    fabricCream: track(new THREE.MeshStandardMaterial({
      color: 0xf1ebe0,
      roughness: 0.94,
      metalness: 0.0
    })),
    fabricSage: track(new THREE.MeshStandardMaterial({
      color: 0x7d8a7e,
      roughness: 0.9,
      metalness: 0.0
    })),
    fabricTerracotta: track(new THREE.MeshStandardMaterial({
      color: 0xa68972,
      roughness: 0.88,
      metalness: 0.0
    })),
    rugBeige: track(new THREE.MeshStandardMaterial({
      color: 0xc9beab,
      roughness: 0.96,
      metalness: 0.0
    })),
    wardrobeCream: track(new THREE.MeshStandardMaterial({
      color: 0xe9e2d6,
      roughness: 0.55,
      metalness: 0.04
    })),
    ceramicWhite: track(new THREE.MeshStandardMaterial({
      color: 0xf7f7f5,
      roughness: 0.22,
      metalness: 0.08
    })),
    tvScreen: track(new THREE.MeshStandardMaterial({
      color: 0x181b1f,
      roughness: 0.15,
      metalness: 0.6
    })),
    ceilingCove: track(new THREE.MeshStandardMaterial({
      color: 0xfaf7f0,
      roughness: 0.92
    }))
  };

  return {
    materials,
    dispose: () => {
      disposables.forEach((d) => d && d.dispose && d.dispose());
    }
  };
}
