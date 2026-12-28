import * as THREE from 'three';
import {
  LEVELS,
  FACADE_OPENINGS,
  GROUND_INTERIOR_WALLS,
  COLUMNS
} from '../data/housePlanData.js';
import { buildFloorInteriors } from './buildInteriors.js';

const W = 38.0;
const D = 45.0;
const HALF_W = W / 2; // 19
const HALF_D = D / 2; // 22.5
const WT = LEVELS.extWallThick; // 10" requested exterior wall thickness

// Convert plan coordinates (x:0..38, y:0..45) -> Three.js World (X:-19..+19, Z:+22.5..-22.5)
const wx = (x) => x - HALF_W;
const wz = (y) => HALF_D - y;

function shadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/**
 * Build a solid hole-punched wall in local coordinates:
 *   u ∈ [0, len], v ∈ [0, height], t ∈ [0, thick] (t=0 interior, t=thick exterior)
 */
function buildHoleWall({ len, height, thick = WT, openings = [], mat }) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(len, 0);
  shape.lineTo(len, height);
  shape.lineTo(0, height);
  shape.closePath();

  for (const op of openings) {
    const hole = new THREE.Path();
    const u1 = Math.max(0.05, op.u1);
    const u2 = Math.min(len - 0.05, op.u2);
    const v1 = Math.max(0.0, op.v1);
    const v2 = Math.min(height - 0.05, op.v2);
    if (u2 <= u1 || v2 <= v1) continue;
    hole.moveTo(u1, v1);
    hole.lineTo(u2, v1);
    hole.lineTo(u2, v2);
    hole.lineTo(u1, v2);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: false,
    curveSegments: 1
  });
  // Normalize UVs in world-foot scale so textures tile evenly
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nrm.getX(i));
    const ny = Math.abs(nrm.getY(i));
    if (nx > 0.5) {
      uv.setXY(i, pos.getZ(i), pos.getY(i));
    } else if (ny > 0.5) {
      uv.setXY(i, pos.getX(i), pos.getZ(i));
    } else {
      uv.setXY(i, pos.getX(i), pos.getY(i));
    }
  }
  uv.needsUpdate = true;

  return shadow(new THREE.Mesh(geo, mat));
}

/**
 * Architectural up/down warm exterior wall sconce (Modern mode).
 */
function createWallSconce(materials, x, y, z, rotY = 0) {
  const g = new THREE.Group();
  const housing = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.24), materials.aluminium));
  const glowTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.18), materials.warmGlow);
  glowTop.position.set(0, 0.44, 0.02);
  const glowBot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.18), materials.warmGlow);
  glowBot.position.set(0, -0.44, 0.02);
  g.add(housing, glowTop, glowBot);
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

/**
 * Add realistic window/ventilator frame, panes, mullions, safety grill, sill & chajja.
 */
function addWindowAssembly(group, op, materials, thick = WT, isModern = false) {
  const ow = op.u2 - op.u1;
  const oh = op.v2 - op.v1;
  const cx = (op.u1 + op.u2) / 2;
  const cy = (op.v1 + op.v2) / 2;
  const frameD = isModern ? 0.28 : 0.24;
  const ft = isModern ? 0.13 : 0.14;
  const frameZ = thick * 0.52;

  const isVent = op.kind === 'vent';
  const isStair = op.kind === 'stairwell' || op.kind === 'stairwindow';

  // Perimeter aluminium frame
  const topB = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + 0.04, ft, frameD), materials.aluminium));
  topB.position.set(cx, op.v2 - ft / 2, frameZ);
  const botB = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + 0.04, ft, frameD), materials.aluminium));
  botB.position.set(cx, op.v1 + ft / 2, frameZ);
  const leftB = shadow(new THREE.Mesh(new THREE.BoxGeometry(ft, oh, frameD), materials.aluminium));
  leftB.position.set(op.u1 + ft / 2, cy, frameZ);
  const rightB = shadow(new THREE.Mesh(new THREE.BoxGeometry(ft, oh, frameD), materials.aluminium));
  rightB.position.set(op.u2 - ft / 2, cy, frameZ);
  group.add(topB, botB, leftB, rightB);

  // Glass pane
  const glassMat = isVent ? materials.frostedGlass : materials.glass;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ow - ft * 1.4, oh - ft * 1.4), glassMat);
  glass.position.set(cx, cy, frameZ);
  group.add(glass);

  // Mullions
  if (op.kind === 'stairwell') {
    for (const frac of [0.33, 0.67]) {
      const m = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, oh, 0.18), materials.aluminium));
      m.position.set(op.u1 + ow * frac, cy, frameZ + 0.02);
      group.add(m);
    }
    const hm = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow, 0.14, 0.2), materials.aluminium));
    hm.position.set(cx, op.v1 + oh * 0.45, frameZ + 0.02);
    group.add(hm);
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(ow - 0.3, oh * 0.35), materials.frostedGlass);
    frost.position.set(cx, op.v1 + oh * 0.2, frameZ - 0.02);
    group.add(frost);
    // Exterior slim surround trim (modern adds crisp charcoal box trim)
    const trimD = isModern ? 0.52 : 0.42;
    const tW = isModern ? 0.2 : 0.24;
    const trimMat = isModern ? materials.creamWall : materials.greigeWall;
    const stTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + tW * 2, tW, trimD), trimMat));
    stTop.position.set(cx, op.v2 + tW / 2, thick + trimD / 2 - 0.05);
    const stBot = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + tW * 2, tW, trimD), trimMat));
    stBot.position.set(cx, op.v1 - tW / 2, thick + trimD / 2 - 0.05);
    const stL = shadow(new THREE.Mesh(new THREE.BoxGeometry(tW, oh, trimD), trimMat));
    stL.position.set(op.u1 - tW / 2, cy, thick + trimD / 2 - 0.05);
    const stR = shadow(new THREE.Mesh(new THREE.BoxGeometry(tW, oh, trimD), trimMat));
    stR.position.set(op.u2 + tW / 2, cy, thick + trimD / 2 - 0.05);
    group.add(stTop, stBot, stL, stR);
  } else if (isVent) {
    for (let i = 1; i <= 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(ow - ft * 1.5, 0.05, 0.14), materials.aluminium);
      slat.rotation.x = 0.35;
      slat.position.set(cx, op.v1 + (oh * i) / 4, frameZ + 0.04);
      group.add(slat);
    }
  } else if (op.kind === 'stairwindow') {
    const hm = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow, 0.09, 0.15), materials.aluminium));
    hm.position.set(cx, cy, frameZ + 0.02);
    group.add(hm);
  } else {
    const panes = op.panes || 2;
    for (let i = 1; i < panes; i++) {
      const m = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.1, oh - ft, 0.18), materials.aluminium));
      m.position.set(op.u1 + (ow * i) / panes, cy, frameZ + 0.02);
      group.add(m);
    }
    for (let j = 1; j <= 4; j++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(ow - ft * 1.8, 0.03, 0.03), materials.aluminium);
      bar.position.set(cx, op.v1 + (oh * j) / 5, frameZ - 0.12);
      group.add(bar);
    }
    // Modern subtle recessed surround frame on principal bedroom & living windows
    if (isModern) {
      const tW = 0.15;
      const tD = 0.28;
      const fMat = materials.creamWall;
      const bTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + tW * 2, tW, tD), fMat));
      bTop.position.set(cx, op.v2 + tW / 2, thick + tD / 2 - 0.08);
      const bL = shadow(new THREE.Mesh(new THREE.BoxGeometry(tW, oh, tD), fMat));
      bL.position.set(op.u1 - tW / 2, cy, thick + tD / 2 - 0.08);
      const bR = shadow(new THREE.Mesh(new THREE.BoxGeometry(tW, oh, tD), fMat));
      bR.position.set(op.u2 + tW / 2, cy, thick + tD / 2 - 0.08);
      group.add(bTop, bL, bR);
    }
  }

  // Granite / stone sill ledge
  if (!isStair) {
    const sill = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + 0.34, 0.13, thick + 0.26), materials.granite));
    sill.position.set(cx, op.v1 - 0.04, thick / 2 + 0.08);
    group.add(sill);
  }

  // Economical 1'-6" RCC Chajja (sunshade) with drip lip
  if (op.chajja) {
    const cp = isVent ? 1.05 : LEVELS.chajjaProj;
    const chMat = isModern ? materials.greigeWall : materials.greigeWall;
    const chajja = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + 1.0, isModern ? 0.18 : 0.22, cp), chMat));
    chajja.position.set(cx, op.v2 + (isModern ? 0.22 : 0.18), thick + cp / 2);
    group.add(chajja);
    const dripMat = isModern ? materials.aluminium : materials.greigeWall;
    const drip = shadow(new THREE.Mesh(new THREE.BoxGeometry(ow + 1.02, 0.09, 0.09), dripMat));
    drip.position.set(cx, op.v2 + (isModern ? 0.12 : 0.06), thick + cp - 0.04);
    group.add(drip);
  }
}

function createFacadeGroup(side, yBase) {
  const g = new THREE.Group();
  g.name = `facade_${side}`;
  if (side === 'north') {
    g.position.set(-HALF_W, yBase, HALF_D - WT);
    g.rotation.y = 0;
  } else if (side === 'south') {
    g.position.set(HALF_W, yBase, -HALF_D + WT);
    g.rotation.y = Math.PI;
  } else if (side === 'west') {
    g.position.set(-HALF_W + WT, yBase, -HALF_D);
    g.rotation.y = -Math.PI / 2;
  } else if (side === 'east') {
    g.position.set(HALF_W - WT, yBase, HALF_D);
    g.rotation.y = Math.PI / 2;
  }
  return g;
}

function getFacadeOpeningsLocal(side, floorIdx) {
  const h = LEVELS.floorHeight;
  if (side === 'north') {
    const ops = FACADE_OPENINGS.north.map((o) => ({
      ...o,
      u1: o.x1,
      u2: o.x2,
      v1: o.sill,
      v2: o.head
    }));
    ops.push({
      id: `n-portal-${floorIdx}`,
      kind: 'portal',
      u1: 15.67,
      u2: 25.99,
      v1: 0.0,
      v2: floorIdx === 0 ? 9.1 : 9.4
    });
    return ops;
  }
  if (side === 'south') {
    return FACADE_OPENINGS.south.map((o) => ({
      ...o,
      u1: W - o.x2,
      u2: W - o.x1,
      v1: o.sill,
      v2: o.head
    }));
  }
  if (side === 'west') {
    return FACADE_OPENINGS.west.map((o) => ({
      ...o,
      u1: D - o.y2,
      u2: D - o.y1,
      v1: o.sill,
      v2: Math.min(h - 0.5, o.head)
    }));
  }
  if (side === 'east') {
    return FACADE_OPENINGS.east.map((o) => ({
      ...o,
      u1: o.y1,
      u2: o.y2,
      v1: o.sill,
      v2: o.head
    }));
  }
  return [];
}

/**
 * Interior dog-legged 22-riser U-turn staircase inside the NW bay (14'-0" x 8'-0").
 * Flight 1 (North): rises East -> West from x=11.93 to mid-landing x=4.33 (11 risers).
 * Mid-landing (West): x=0.83..4.33, y=0.84..8.84 at half floor height (+5'-3").
 * Flight 2 (South): rises West -> East from x=4.33 to top landing slab x=11.93 (11 risers).
 * Clear entry/exit lobby (East): x=11.93..15.24 directly connected to the open Veranda passage (y=4.70..8.84).
 */
function buildStaircaseFlight(yBase, riseTotal, materials, isModern = false, floorIdx = 0) {
  const g = new THREE.Group();
  g.name = `staircase_flight_floor_${floorIdx}`;

  const risersPerFlight = 11;
  const riserH = riseTotal / 22; // 0.4773 ft (~5.73 in)
  const flightStartX = 11.93;
  const landingEdgeX = 4.33;
  const flightRun = flightStartX - landingEdgeX; // 7.60 ft
  const numTreads = 10; // 10 treads + landing/slab edge = 11 risers per flight
  const treadD = flightRun / numTreads; // 0.76 ft (~9.12 in)
  const flightW = 3.56;
  const f1CenterY = 2.62; // North flight center (spans y: 0.84..4.40)
  const f2CenterY = 7.02; // South flight center (spans y: 5.24..8.80)
  const landingY = yBase + riseTotal * 0.5;
  const railMat = isModern ? materials.walnut : materials.steelRail;
  const balusterMat = materials.steelRail;

  // Lower Flight (Flight 1: East -> West, solid stepped block massing)
  for (let i = 0; i < numTreads; i++) {
    const hStep = riserH * (i + 1);
    const xCenter = flightStartX - (i + 0.5) * treadD;
    const step = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(treadD + 0.01, hStep, flightW),
      materials.granite
    ));
    step.name = `stair_f1_step_${i + 1}`;
    step.position.set(wx(xCenter), yBase + hStep / 2, wz(f1CenterY));
    g.add(step);

    if (isModern) {
      const nosing = new THREE.Mesh(
        new THREE.BoxGeometry(treadD + 0.05, 0.08, flightW + 0.02),
        materials.walnut
      );
      nosing.position.set(wx(xCenter), yBase + hStep + 0.01, wz(f1CenterY));
      g.add(nosing);
    }
  }

  // Mid-Landing (West end, flush between both flights)
  const landingThick = 0.5;
  const landing = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(landingEdgeX - 0.83, landingThick, 8.0),
    materials.granite
  ));
  landing.name = 'stair_mid_landing';
  landing.position.set(wx((0.83 + landingEdgeX) / 2), landingY - landingThick / 2, wz(4.84));
  g.add(landing);

  // Upper Flight (Flight 2: West -> East, sloped RCC waist slab soffit + risers)
  const slopeAngle = Math.atan2(riseTotal * 0.5, flightRun);
  const waistLen = Math.hypot(flightRun, riseTotal * 0.5);
  const waist = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(waistLen + 0.3, 0.48, flightW),
    materials.interiorWall
  ));
  waist.name = 'stair_f2_waist_slab';
  waist.position.set(
    wx((landingEdgeX + flightStartX) / 2),
    landingY + riseTotal * 0.25 - 0.24,
    wz(f2CenterY)
  );
  waist.rotation.z = slopeAngle;
  g.add(waist);

  for (let i = 0; i < numTreads; i++) {
    const xCenter = landingEdgeX + (i + 0.5) * treadD;
    const stepTopY = landingY + (i + 1) * riserH;
    const step = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(treadD + 0.02, riserH + 0.22, flightW),
      materials.granite
    ));
    step.name = `stair_f2_step_${i + 12}`;
    step.position.set(wx(xCenter), stepTopY - (riserH + 0.22) / 2, wz(f2CenterY));
    g.add(step);

    if (isModern) {
      const nosing = new THREE.Mesh(
        new THREE.BoxGeometry(treadD + 0.05, 0.08, flightW + 0.02),
        materials.walnut
      );
      nosing.position.set(wx(xCenter), stepTopY + 0.01, wz(f2CenterY));
      g.add(nosing);
    }
  }

  // Handrails + vertical balusters on both sides of the central stairwell gap
  const railH = 3.0;
  const f1RailZ = wz(4.36);
  const f2RailZ = wz(5.28);
  const railLen = Math.hypot(flightRun, riseTotal * 0.5) + 0.3;

  const rail1 = shadow(new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.14, 0.16), railMat));
  rail1.position.set(wx((landingEdgeX + flightStartX) / 2), yBase + riseTotal * 0.25 + railH, f1RailZ);
  rail1.rotation.z = -slopeAngle;

  const rail2 = shadow(new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.14, 0.16), railMat));
  rail2.position.set(wx((landingEdgeX + flightStartX) / 2), landingY + riseTotal * 0.25 + railH, f2RailZ);
  rail2.rotation.z = slopeAngle;
  g.add(rail1, rail2);

  // Vertical MS balusters along Flight 1 & Flight 2
  const postCount = 6;
  for (let i = 0; i <= postCount; i++) {
    const frac = i / postCount;
    const px1 = flightStartX - frac * flightRun;
    const py1 = yBase + frac * (riseTotal * 0.5);
    const b1 = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, railH, 0.08), balusterMat));
    b1.position.set(wx(px1), py1 + railH / 2, f1RailZ);
    g.add(b1);

    const px2 = landingEdgeX + frac * flightRun;
    const py2 = landingY + frac * (riseTotal * 0.5);
    const b2 = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, railH, 0.08), balusterMat));
    b2.position.set(wx(px2), py2 + railH / 2, f2RailZ);
    g.add(b2);
  }

  // Mid-landing inner edge short handrail connecting Flight 1 & Flight 2
  const midRail = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.96), railMat));
  midRail.position.set(wx(landingEdgeX), landingY + railH, wz(4.82));
  g.add(midRail);

  // Upper floor stairwell safety railing along East edge of open well (x=11.93, y=0.84..4.40)
  if (floorIdx > 0) {
    const guardTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 3.6), railMat));
    guardTop.position.set(wx(flightStartX + 0.08), yBase + railH, wz(2.64));
    g.add(guardTop);
    for (let i = 0; i <= 4; i++) {
      const py = 0.94 + (i / 4) * 3.4;
      const gp = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, railH, 0.08), balusterMat));
      gp.position.set(wx(flightStartX + 0.08), yBase + railH / 2, wz(py));
      g.add(gp);
    }
  }

  return g;
}

function createPlanter(x, y, z, scale, materials, withFlowers = false, rectangular = false) {
  const g = new THREE.Group();
  if (rectangular) {
    const trough = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.1 * scale, 0.9 * scale, 0.95 * scale), materials.pot));
    trough.position.y = 0.45 * scale;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.95 * scale, 0.08 * scale, 0.8 * scale), materials.soil);
    soil.position.y = 0.88 * scale;
    g.add(trough, soil);
    for (let i = -1; i <= 1; i++) {
      const bush = shadow(new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 * scale, 1),
        i === 0 ? materials.foliageLight : materials.foliage
      ));
      bush.position.set(i * 0.58 * scale, 1.25 * scale, 0);
      g.add(bush);
    }
  } else {
    const pot = shadow(new THREE.Mesh(
      new THREE.CylinderGeometry(0.55 * scale, 0.42 * scale, 0.85 * scale, 10),
      materials.pot
    ));
    pot.position.y = 0.425 * scale;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5 * scale, 0.5 * scale, 0.08 * scale, 10),
      materials.soil
    );
    soil.position.y = 0.82 * scale;
    g.add(pot, soil);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const leaf = shadow(new THREE.Mesh(
        new THREE.ConeGeometry(0.28 * scale, 1.05 * scale, 5),
        i % 2 === 0 ? materials.foliage : materials.foliageLight
      ));
      leaf.position.set(Math.cos(ang) * 0.22 * scale, 1.25 * scale, Math.sin(ang) * 0.22 * scale);
      leaf.rotation.z = Math.cos(ang) * 0.45;
      leaf.rotation.x = -Math.sin(ang) * 0.45;
      g.add(leaf);
    }
    if (withFlowers) {
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 + 0.3;
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * scale), materials.flower);
        fl.position.set(Math.cos(ang) * 0.38 * scale, 1.35 * scale + (i % 2) * 0.2 * scale, Math.sin(ang) * 0.38 * scale);
        g.add(fl);
      }
    }
  }
  g.position.set(x, y, z);
  return g;
}

function createTree(x, z, scale, materials) {
  const g = new THREE.Group();
  const trunk = shadow(new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 5.5 * scale, 8),
    materials.soil
  ));
  trunk.position.y = 2.75 * scale;
  g.add(trunk);

  const canopySpecs = [
    [0, 6.8, 0, 2.5, materials.foliage],
    [1.6, 5.9, 0.9, 1.8, materials.foliageLight],
    [-1.5, 6.1, -0.8, 1.9, materials.foliage],
    [0.5, 7.8, -1.0, 1.6, materials.foliageLight],
    [-0.9, 7.4, 1.1, 1.6, materials.foliageLight]
  ];
  for (const [cx, cy, cz, r, mat] of canopySpecs) {
    const sph = shadow(new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), mat));
    sph.position.set(cx * scale, cy * scale, cz * scale);
    g.add(sph);
  }
  g.position.set(x, 0, z);
  return g;
}

function buildFloorSlab(yTop, thick, materials, opts = {}) {
  const { hasStairHole = true, balconyProj = 0, isTerrace = false } = opts;
  const shape = new THREE.Shape();
  shape.moveTo(-HALF_W, -HALF_D);
  if (balconyProj > 0) {
    shape.lineTo(wx(15.24), -HALF_D);
    shape.lineTo(wx(15.24), -HALF_D - balconyProj);
    shape.lineTo(wx(26.41), -HALF_D - balconyProj);
    shape.lineTo(wx(26.41), -HALF_D);
  }
  shape.lineTo(HALF_W, -HALF_D);
  shape.lineTo(HALF_W, HALF_D);
  shape.lineTo(-HALF_W, HALF_D);
  shape.closePath();

  if (hasStairHole) {
    // Ends at x=11.93 so upper floors & roof carry a solid top landing slab (x=11.93..15.45)
    // aligned seamlessly with the open veranda/lobby staircase passage (y=4.70..8.84).
    const hole = new THREE.Path();
    const x1 = wx(0.83), x2 = wx(11.93);
    const sy1 = 0.84 - HALF_D, sy2 = 8.84 - HALF_D;
    hole.moveTo(x1, sy1);
    hole.lineTo(x2, sy1);
    hole.lineTo(x2, sy2);
    hole.lineTo(x1, sy2);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = shadow(new THREE.Mesh(
    geo,
    isTerrace ? materials.terraceTile : materials.floorTile
  ));
  mesh.name = isTerrace ? 'terrace_slab' : 'floor_slab';
  mesh.position.y = yTop - thick;
  return mesh;
}

/**
 * 3D-ONLY interior wall geometry refined directly from 1DE.pdf.
 * Keeps GROUND_INTERIOR_WALLS in housePlanData.js completely untouched so the
 * existing 2D floor plan SVG drawings remain 100% unchanged.
 *
 * Key PDF corrections applied across GF, FF, and SF:
 *   - IW-02A extended (y: 0.84 -> 4.70) to CLOSE the incorrect staircase opening
 *     on the main entrance / recess porch side (connects cleanly to IW-03).
 *   - IW-02B trimmed (y: 9.05 -> 18.24) to REMOVE the obstructing small partition
 *     stub (y: 6.75 -> 9.05), opening a clear 4'-1¾" unobstructed passage
 *     directly from the Veranda into the staircase lobby.
 *   - Enforces requested 5" (5/12 ft) interior partition wall thickness.
 */
function getRevised3DInteriorWalls(isModern) {
  return GROUND_INTERIOR_WALLS
    .filter((w) => !(isModern && w.isCounter))
    .map((w) => {
      if (w.id === 'IW-02A') {
        return {
          ...w,
          y1: 0.84,
          y2: 4.70,
          thick: LEVELS.intWallThick,
          label: 'Staircase / Recess Porch solid wall (closed per PDF)'
        };
      }
      if (w.id === 'IW-02B') {
        return {
          ...w,
          y1: 9.05,
          y2: 18.24,
          thick: LEVELS.intWallThick,
          label: 'Parents Bed / Veranda partition (veranda-to-stair passage open per PDF)'
        };
      }
      return {
        ...w,
        thick: w.isCounter ? w.thick : LEVELS.intWallThick
      };
    });
}

/**
 * Slim contemporary walnut interior door frame with optional ajar leaf.
 */
function createInteriorDoorFrame(materials, { x, y, w, h = 7.0, axis = 'x', leafAngle = 0, name }) {
  const g = new THREE.Group();
  g.name = name || 'interior_door';
  const frameT = 0.14;
  const frameD = LEVELS.intWallThick + 0.08;

  const top = shadow(new THREE.Mesh(new THREE.BoxGeometry(w + frameT * 2, frameT, frameD), materials.walnut));
  top.position.set(0, h - frameT / 2, 0);
  const left = shadow(new THREE.Mesh(new THREE.BoxGeometry(frameT, h, frameD), materials.walnut));
  left.position.set(-w / 2 - frameT / 2, h / 2, 0);
  const right = shadow(new THREE.Mesh(new THREE.BoxGeometry(frameT, h, frameD), materials.walnut));
  right.position.set(w / 2 + frameT / 2, h / 2, 0);
  g.add(top, left, right);

  // Subtle ajar door leaf pivoted from left jamb (clear walking opening preserved)
  const pivot = new THREE.Group();
  pivot.position.set(-w / 2, 0, 0);
  pivot.rotation.y = leafAngle;
  const leaf = shadow(new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.16, 0.13), materials.teakDoor));
  leaf.position.set((w - 0.12) / 2, (h - 0.16) / 2, 0);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.24), materials.brassHardware);
  handle.position.set(w - 0.38, 3.3, 0);
  pivot.add(leaf, handle);
  g.add(pivot);

  g.position.set(wx(x), 0, wz(y));
  if (axis === 'z') g.rotation.y = Math.PI / 2;
  return g;
}

function buildInteriorWalls(yBase, floorHeight, materials, isUpperFloor = false, isModern = false) {
  const g = new THREE.Group();
  g.name = 'interior_walls';
  const h = floorHeight - LEVELS.slabThickness; // 10'-0" clear wall height

  for (const w of getRevised3DInteriorWalls(isModern)) {
    const isH = Math.abs(w.y1 - w.y2) < 0.05;
    const len = isH ? Math.abs(w.x2 - w.x1) : Math.abs(w.y2 - w.y1);
    const wh = w.isCounter ? (w.height || 2.8) : h;
    const mesh = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(isH ? len : w.thick, wh, isH ? w.thick : len),
      w.isCounter ? materials.kitchenCounter : materials.interiorWall
    ));
    mesh.name = `wall_${w.id}`;
    mesh.position.set(wx((w.x1 + w.x2) / 2), yBase + wh / 2, wz((w.y1 + w.y2) / 2));
    g.add(mesh);
  }

  for (const c of COLUMNS) {
    const cw = c.x2 - c.x1;
    const cd = c.y2 - c.y1;
    const colMesh = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(cw, h, cd),
      materials.slabEdge
    ));
    colMesh.name = `column_${c.id}`;
    colMesh.position.set(wx((c.x1 + c.x2) / 2), yBase + h / 2, wz((c.y1 + c.y2) / 2));
    g.add(colMesh);
  }

  // Interior walnut door frames & ajar leaves matching PDF door gaps (modern mode)
  // NOTE: Veranda -> Staircase passage (x=15.45, y=4.70..8.84) remains COMPLETELY OPEN & door-free.
  if (isModern) {
    const intDoors = [
      // Kitchen entry (D2)
      { name: 'door_D2_kitchen', x: 15.25, y: 34.46, w: 3.0, axis: 'x', leafAngle: -0.95 },
      // Attached Toilet (D4)
      { name: 'door_D4_attached_toilet', x: 5.58, y: 20.21, w: 2.5, axis: 'x', leafAngle: 0.75 },
      // Common Toilet (D5)
      { name: 'door_D5_common_toilet', x: 10.04, y: 28.37, w: 2.9, axis: 'z', leafAngle: 0.8 },
      // Rear Toilet (D6)
      { name: 'door_D6_rear_toilet', x: 26.20, y: 39.42, w: 2.5, axis: 'z', leafAngle: -0.85 },
      // Guest Toilet (D7)
      { name: 'door_D7_guest_toilet', x: 30.28, y: 14.39, w: 2.7, axis: 'z', leafAngle: 0.85 },
      // Guest Bedroom entry from vestibule
      { name: 'door_D3_guest_bed', x: 26.20, y: 15.50, w: 3.0, axis: 'z', leafAngle: 0.9 },
      // Parents Bedroom entry from Dining Hall (south of veranda/dining line)
      { name: 'door_D3_parents_bed', x: 15.45, y: 19.30, w: 2.2, axis: 'z', leafAngle: -0.95 }
    ];
    for (const d of intDoors) {
      const df = createInteriorDoorFrame(materials, d);
      df.position.y = yBase;
      g.add(df);
    }
  }

  // Main entrance / balcony door assembly at recessed wall y_pdf = 4.70
  const doorW = 6.0;
  const doorX = wx(20.83);
  const doorZ = wz(4.70);
  if (!isUpperFloor) {
    const doorH = 7.4;
    const transomH = 1.65;
    const frame = shadow(new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.16, doorH + transomH, 0.56), materials.teakDoor));
    frame.name = 'main_door_frame_MD1';
    frame.position.set(doorX, yBase + (doorH + transomH) / 2, doorZ);
    const leftLeaf = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.68, doorH - 0.15, 0.24), materials.teakDoor));
    leftLeaf.position.set(doorX - 1.38, yBase + doorH / 2, doorZ + 0.22);
    const rightLeaf = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.68, doorH - 0.15, 0.24), materials.teakDoor));
    rightLeaf.position.set(doorX + 1.38, yBase + doorH / 2, doorZ + 0.22);
    const transomGlass = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.4, transomH - 0.25), materials.frostedGlass);
    transomGlass.position.set(doorX, yBase + doorH + transomH / 2 - 0.05, doorZ + 0.3);
    const handleMat = isModern ? materials.brassHardware : materials.granite;
    const hL = new THREE.Mesh(new THREE.BoxGeometry(0.1, isModern ? 2.2 : 1.3, 0.14), handleMat);
    hL.position.set(doorX - 0.28, yBase + 3.55, doorZ + 0.42);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.1, isModern ? 2.2 : 1.3, 0.14), handleMat);
    hR.position.set(doorX + 0.28, yBase + 3.55, doorZ + 0.42);
    g.add(frame, leftLeaf, rightLeaf, transomGlass, hL, hR);

    // Subtle contemporary vertical walnut groove strips flanking main door panel
    if (isModern) {
      g.add(createWallSconce(materials, doorX - 3.9, yBase + 5.2, doorZ + 0.35, 0));
      g.add(createWallSconce(materials, doorX + 3.9, yBase + 5.2, doorZ + 0.35, 0));
      // Warm sandstone cladding above main double door transom
      const transomSurround = shadow(new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.95, 0.12), materials.neutralAccent), false, true);
      transomSurround.position.set(doorX, yBase + 9.52, doorZ + 0.12);
      g.add(transomSurround);
    }
  } else {
    const doorH = 7.4;
    const fTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.18, 0.32), materials.aluminium));
    fTop.position.set(doorX, yBase + doorH, doorZ);
    const fBot = shadow(new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.14, 0.32), materials.aluminium));
    fBot.position.set(doorX, yBase + 0.07, doorZ);
    const fMid = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, doorH, 0.32), materials.aluminium));
    fMid.position.set(doorX, yBase + doorH / 2, doorZ);
    const fL = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH, 0.32), materials.aluminium));
    fL.position.set(doorX - doorW / 2 + 0.08, yBase + doorH / 2, doorZ);
    const fR = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, doorH, 0.32), materials.aluminium));
    fR.position.set(doorX + doorW / 2 - 0.08, yBase + doorH / 2, doorZ);
    const gPane = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.3, doorH - 0.2), materials.glass);
    gPane.position.set(doorX, yBase + doorH / 2, doorZ + 0.04);
    g.add(fTop, fBot, fMid, fL, fR, gPane);

    if (isModern) {
      // Coordinated warm neutral sandstone/greige recess band above balcony door (no green exterior paint)
      const neutralBand = shadow(new THREE.Mesh(new THREE.BoxGeometry(10.1, 1.9, 0.14), materials.neutralAccent), false, true);
      neutralBand.name = 'balcony_recess_neutral_band';
      neutralBand.position.set(doorX, yBase + 8.45, doorZ + 0.12);
      const trimLine = new THREE.Mesh(new THREE.BoxGeometry(10.12, 0.08, 0.18), materials.aluminium);
      trimLine.position.set(doorX, yBase + 7.49, doorZ + 0.14);
      g.add(neutralBand, trimLine);
    }
  }

  // Interior double door frame between Veranda and Dining Hall (D1)
  const innerDoorFrame = shadow(new THREE.Mesh(new THREE.BoxGeometry(6.16, 7.2, 0.52), materials.walnut));
  innerDoorFrame.name = 'door_D1_veranda_dining_frame';
  innerDoorFrame.position.set(wx(20.83), yBase + 3.6, wz(18.03));
  const innerDoorL = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.86, 6.95, 0.2), materials.teakDoor));
  innerDoorL.position.set(wx(20.83) - 1.46, yBase + 3.5, wz(18.03) + 0.08);
  const innerDoorR = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.86, 6.95, 0.2), materials.teakDoor));
  innerDoorR.position.set(wx(20.83) + 1.46, yBase + 3.5, wz(18.03) + 0.08);
  const idHL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.14), materials.brassHardware);
  idHL.position.set(wx(20.83) - 0.22, yBase + 3.4, wz(18.03) + 0.22);
  const idHR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.14), materials.brassHardware);
  idHR.position.set(wx(20.83) + 0.22, yBase + 3.4, wz(18.03) + 0.22);
  g.add(innerDoorFrame, innerDoorL, innerDoorR, idHL, idHR);

  // Recessed soffit ceiling (Fluted Teak / Natural Walnut WPC slats)
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(10.65, 0.14, 4.7 + LEVELS.balconyProj),
    materials.woodSoffit
  );
  soffit.name = 'recess_soffit';
  soffit.position.set(wx(20.83), yBase + floorHeight - LEVELS.slabThickness - 0.08, wz((4.7 - LEVELS.balconyProj) / 2));
  g.add(soffit);

  // Warm recessed LED soffit downlights
  for (const lx of [18.2, 23.4]) {
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), materials.warmGlow);
    bulb.position.set(wx(lx), yBase + floorHeight - LEVELS.slabThickness - 0.15, wz(1.5));
    g.add(bulb);
  }

  return g;
}

/**
 * Add sandstone accent piers & canopy (GF) or balcony railing & planters (FF/SF).
 */
function buildFrontPortalFeature(yBase, floorIdx, materials, isModern = false) {
  const g = new THREE.Group();
  const portX = wx(20.83);
  const portW = 10.32;

  if (floorIdx === 0) {
    const pierH = 9.45;
    for (const px of [15.25, 26.41]) {
      const pier = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, pierH, 1.35), materials.sandstone));
      pier.position.set(wx(px), yBase + pierH / 2, wz(0.35));
      g.add(pier);
      if (isModern) {
        // Architectural up/down warm sconces on sandstone piers
        g.add(createWallSconce(materials, wx(px), yBase + 5.6, wz(-0.38), 0));
      }
    }

    // Minimal entrance canopy matching balcony projection
    const canopy = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(isModern ? 12.6 : 12.2, isModern ? 0.44 : 0.52, isModern ? 2.6 : 2.2),
      isModern ? materials.creamWall : materials.greigeWall
    ));
    canopy.position.set(portX, yBase + 9.45, wz(isModern ? -0.75 : -0.55));
    g.add(canopy);

    // Dark charcoal steel fascia drip trim
    const fascia = shadow(new THREE.Mesh(new THREE.BoxGeometry(isModern ? 12.66 : 12.25, 0.14, 0.14), materials.aluminium));
    fascia.position.set(portX, yBase + 9.3, wz(isModern ? -2.0 : -1.6));
    g.add(fascia);

    if (isModern) {
      // Subtle linear warm LED strip under entrance canopy
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.06, 0.14), materials.warmGlow);
      ledStrip.position.set(portX, yBase + 9.21, wz(-1.35));
      g.add(ledStrip);
    }

    // 4 Granite entrance steps (+2'-6" plinth down to GL=0.0)
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const hStep = LEVELS.plinth / steps;
      const tread = 1.05;
      const step = shadow(new THREE.Mesh(
        new THREE.BoxGeometry(portW + 0.85, hStep, tread * (steps - i) + 0.6),
        materials.granite
      ));
      step.position.set(portX, hStep * i + hStep / 2, wz(-0.4 - (tread * (steps - i)) / 2));
      g.add(step);
      if (isModern && i > 0) {
        // Subtle warm step edge LED strip
        const strip = new THREE.Mesh(new THREE.BoxGeometry(portW + 0.2, 0.04, 0.06), materials.warmGlow);
        strip.position.set(portX, hStep * i + 0.06, wz(-0.4 - tread * (steps - i) - 0.28));
        g.add(strip);
      }
    }

    for (const cx of [15.1, 26.55]) {
      const cheek = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.35, 3.8), isModern ? materials.slatePlinth : materials.granite));
      cheek.position.set(wx(cx), 1.18, wz(-2.0));
      g.add(cheek);
    }

    // Terracotta planters flanking steps
    g.add(createPlanter(wx(14.5), 0.0, wz(-3.4), 0.95, materials, true, isModern));
    g.add(createPlanter(wx(27.15), 0.0, wz(-3.4), 0.95, materials, true, isModern));
  } else {
    // Upper floors: Toughened glass + matte-charcoal MS railing (+ walnut top cap in Modern mode!)
    const railH = 3.25;
    const railZ = wz(-LEVELS.balconyProj + 0.18);
    const glassPanel = new THREE.Mesh(
      new THREE.BoxGeometry(portW + 0.6, railH - 0.35, 0.08),
      materials.balconyGlass
    );
    glassPanel.position.set(portX, yBase + (railH - 0.35) / 2 + 0.18, railZ);
    g.add(glassPanel);

    const topBar = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(portW + 0.85, isModern ? 0.16 : 0.14, isModern ? 0.24 : 0.18),
      isModern ? materials.walnut : materials.steelRail
    ));
    topBar.position.set(portX, yBase + railH, railZ);
    const botBar = shadow(new THREE.Mesh(new THREE.BoxGeometry(portW + 0.85, 0.12, 0.14), materials.steelRail));
    botBar.position.set(portX, yBase + 0.12, railZ);
    g.add(topBar, botBar);

    for (const frac of [0, 0.33, 0.67, 1.0]) {
      const px = portX - (portW + 0.65) / 2 + frac * (portW + 0.65);
      const post = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, railH, 0.12), materials.steelRail));
      post.position.set(px, yBase + railH / 2, railZ);
      g.add(post);
    }
    for (const side of [-1, 1]) {
      const ret = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, LEVELS.balconyProj + 0.2), isModern ? materials.walnut : materials.steelRail));
      ret.position.set(portX + side * (portW + 0.68) / 2, yBase + railH, wz(-LEVELS.balconyProj / 2 + 0.1));
      g.add(ret);
    }

    if (isModern) {
      // Subtle vertical walnut side accent slat screen flanking balcony inner right side (non-blocking)
      for (let i = 0; i < 3; i++) {
        const fin = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 9.2, 0.34), materials.walnut));
        fin.position.set(wx(25.65 - i * 0.34), yBase + 4.6, wz(-0.1));
        g.add(fin);
      }
      g.add(createWallSconce(materials, wx(15.25), yBase + 5.2, wz(-0.08), 0));
      g.add(createWallSconce(materials, wx(26.41), yBase + 5.2, wz(-0.08), 0));
    }

    // Balcony planter pots / troughs
    g.add(createPlanter(wx(16.9), yBase, wz(-0.7), 0.72, materials, true, isModern));
    g.add(createPlanter(wx(24.7), yBase, wz(-0.7), 0.72, materials, false, isModern));
  }

  return g;
}

/**
 * Assemble one full floor story group.
 */
function buildStoryGroup({ floorIdx, yBase, materials, isModern }) {
  const g = new THREE.Group();
  const names = ['ground_floor', 'first_floor', 'second_floor'];
  g.name = names[floorIdx];
  const fh = LEVELS.floorHeight;

  // Floor Slab
  if (floorIdx === 0) {
    const plinth = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.15, LEVELS.plinth, D + 0.15),
      materials.slatePlinth
    ));
    plinth.position.set(0, LEVELS.plinth / 2, 0);
    g.add(plinth);
    const gfTile = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.1, 0.08, D - 0.1),
      materials.floorTile
    ));
    gfTile.position.set(0, LEVELS.plinth + 0.01, 0);
    g.add(gfTile);
  } else {
    g.add(buildFloorSlab(yBase, LEVELS.slabThickness, materials, {
      hasStairHole: true,
      balconyProj: LEVELS.balconyProj
    }));
    const band = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.22, isModern ? 0.36 : 0.42, D + 0.22),
      isModern ? materials.creamWall : materials.greigeWall
    ));
    band.position.set(0, yBase - 0.22, 0);
    g.add(band);
    if (isModern) {
      // Crisp recessed charcoal shadow-reveal line beneath slab band
      const reveal = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, 0.08, D + 0.24), materials.aluminium);
      reveal.position.set(0, yBase - 0.42, 0);
      g.add(reveal);
      // Crisp front balcony slab fascia edge & charcoal drip line
      const balFascia = shadow(new THREE.Mesh(
        new THREE.BoxGeometry(11.35, 0.36, LEVELS.balconyProj + 0.22),
        materials.creamWall
      ));
      balFascia.name = `balcony_fascia_${floorIdx}`;
      balFascia.position.set(wx(20.83), yBase - 0.22, HALF_D + LEVELS.balconyProj / 2 + 0.04);
      const balDrip = new THREE.Mesh(
        new THREE.BoxGeometry(11.39, 0.08, 0.12),
        materials.aluminium
      );
      balDrip.position.set(wx(20.83), yBase - 0.42, HALF_D + LEVELS.balconyProj + 0.09);
      g.add(balFascia, balDrip);
    }
  }

  // Exterior walls with exact hole-punched openings (10" thickness)
  for (const side of ['north', 'south', 'west', 'east']) {
    const len = side === 'north' || side === 'south' ? W : D;
    const ops = getFacadeOpeningsLocal(side, floorIdx);
    const fg = createFacadeGroup(side, yBase);

    if (side === 'north') {
      const leftOps = ops.filter((o) => o.u2 <= 15.7);
      const rightOps = ops.filter((o) => o.u1 >= 15.5).map((o) => ({
        ...o,
        u1: o.u1 - 15.67,
        u2: o.u2 - 15.67
      }));

      const towerMesh = buildHoleWall({
        len: 15.67,
        height: fh,
        thick: WT + 0.28,
        openings: leftOps,
        mat: materials.greigeWall
      });
      towerMesh.name = 'north_stair_tower_wall';
      towerMesh.position.z = 0;
      fg.add(towerMesh);

      // Subtle vertical Natural Walnut fins flanking stairwell feature window (clear of opening)
      if (isModern) {
        const finXs = [1.0, 1.65, 2.3, 2.95, 12.25, 12.9, 13.55, 14.2];
        for (const fx of finXs) {
          const fin = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, fh - 0.05, 0.36), materials.walnut));
          fin.position.set(fx, fh / 2, WT + 0.42);
          fg.add(fin);
        }
        // Refined NEUTRAL horizontal architectural reveal band on right bay (green painted strip removed)
        if (floorIdx > 0) {
          const neutralReveal = new THREE.Mesh(new THREE.BoxGeometry(W - 26.05, 0.20, 0.06), materials.greigeWall);
          neutralReveal.name = `north_right_neutral_band_${floorIdx}`;
          neutralReveal.position.set(26.05 + (W - 26.05) / 2, 0.14, WT + 0.02);
          fg.add(neutralReveal);
        }
      }

      const mainFrontMesh = buildHoleWall({
        len: W - 15.67,
        height: fh,
        thick: WT,
        openings: rightOps,
        mat: materials.ivoryWall
      });
      mainFrontMesh.name = 'north_main_wall';
      mainFrontMesh.position.x = 15.67;
      fg.add(mainFrontMesh);

      // Subtle architectural plaster groove lines on right bay
      for (const gy of [2.95, 7.08, 10.22]) {
        const groove = new THREE.Mesh(new THREE.BoxGeometry(W - 26.2, 0.06, 0.04), materials.slabEdge);
        groove.position.set(26.2 + (W - 26.2) / 2, gy, WT + 0.01);
        fg.add(groove);
      }

      for (const op of ops) {
        if (op.kind === 'portal') continue;
        const tLocal = op.kind === 'stairwell' ? WT + 0.28 : WT;
        addWindowAssembly(fg, op, materials, tLocal, isModern);
      }
    } else {
      // Trim west/east base walls between north/south walls to eliminate corner Z-fighting
      const isSideWall = side === 'west' || side === 'east';
      const innerLen = isSideWall ? len - 2 * WT : len;
      const wallOps = isSideWall
        ? ops.map((o) => ({ ...o, u1: o.u1 - WT, u2: o.u2 - WT }))
        : ops;
      const wall = buildHoleWall({
        len: innerLen,
        height: fh,
        thick: WT,
        openings: wallOps,
        mat: materials.ivoryWall
      });
      wall.name = `${side}_exterior_wall`;
      if (isSideWall) wall.position.x = WT;
      fg.add(wall);

      if (side === 'west') {
        const wStairOps = ops.filter((o) => o.u1 >= D - 9.05).map((o) => ({
          ...o,
          u1: o.u1 - (D - 9.05),
          u2: o.u2 - (D - 9.05)
        }));
        const wrapWall = buildHoleWall({
          len: 9.05,
          height: fh,
          thick: 0.28,
          openings: wStairOps,
          mat: materials.greigeWall
        });
        wrapWall.name = 'west_stair_tower_wrap';
        wrapWall.position.set(D - 9.05, 0, WT);
        fg.add(wrapWall);
        // Clean corner pilaster joining North and West proud tower cladding seamlessly
        const cornerCap = shadow(new THREE.Mesh(
          new THREE.BoxGeometry(0.28, fh, 0.28),
          materials.greigeWall
        ));
        cornerCap.name = 'nw_tower_corner_cap';
        cornerCap.position.set(D + 0.14, fh / 2, WT + 0.14);
        fg.add(cornerCap);
      }

      const gLine = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.04), materials.slabEdge);
      gLine.position.set(len / 2, 7.25, WT + 0.01);
      fg.add(gLine);

      for (const op of ops) {
        addWindowAssembly(fg, op, materials, op.kind === 'stairwindow' ? WT + 0.28 : WT, isModern);
      }
    }

    g.add(fg);
  }

  g.add(buildInteriorWalls(yBase, fh, materials, floorIdx > 0, isModern));
  g.add(buildFrontPortalFeature(yBase, floorIdx, materials, isModern));
  g.add(buildStaircaseFlight(yBase, fh, materials, isModern, floorIdx));

  // Modern coordinated interior styling group (toggleable)
  const interiors = isModern ? buildFloorInteriors(yBase, floorIdx, materials) : null;
  if (interiors) {
    g.add(interiors);
  }

  // Vertical PVC rainwater/plumbing pipe stacks near wet zones
  const rearPipe = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, fh, 10), materials.pipe));
  rearPipe.name = 'pipe_rear_wet_zone';
  rearPipe.position.set(wx(25.78), yBase + fh / 2, wz(45.28));
  const eastPipe = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, fh, 10), materials.pipe));
  eastPipe.name = 'pipe_east_wet_zone';
  eastPipe.position.set(wx(38.28), yBase + fh / 2, wz(17.5));
  const westPipe = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, fh, 10), materials.pipe));
  westPipe.name = 'pipe_west_wet_zone';
  westPipe.position.set(wx(-0.28), yBase + fh / 2, wz(25.1));
  g.add(rearPipe, eastPipe, westPipe);

  return { group: g, interiors };
}

function buildRoofGroup(materials, isModern = false) {
  const g = new THREE.Group();
  g.name = 'roof';
  const yBase = LEVELS.terraceTop;
  const pH = LEVELS.parapetHeight;

  g.add(buildFloorSlab(yBase, LEVELS.slabThickness, materials, {
    isTerrace: true,
    hasStairHole: true,
    balconyProj: LEVELS.balconyProj
  }));

  const fasciaBand = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.28, isModern ? 0.48 : 0.52, D + 0.28),
    isModern ? materials.creamWall : materials.greigeWall
  ));
  fasciaBand.position.set(0, yBase - 0.24, 0);
  g.add(fasciaBand);

  if (isModern) {
    const roofBalFascia = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(11.35, 0.48, LEVELS.balconyProj + 0.22),
      materials.creamWall
    ));
    roofBalFascia.position.set(wx(20.83), yBase - 0.24, HALF_D + LEVELS.balconyProj / 2 + 0.04);
    const roofDrip = new THREE.Mesh(new THREE.BoxGeometry(W + 0.30, 0.08, D + 0.30), materials.aluminium);
    roofDrip.position.set(0, yBase - 0.48, 0);
    g.add(roofBalFascia, roofDrip);
  }

  const pt = 0.6;
  const parapetSegs = [
    { name: 'parapet_south', w: W, d: pt, x: 0, z: -HALF_D + pt / 2, h: pH },
    { name: 'parapet_west', w: pt, d: D - 9.0, x: -HALF_W + pt / 2, z: -HALF_D + (D - 9.0) / 2, h: pH },
    { name: 'parapet_east', w: pt, d: D, x: HALF_W - pt / 2, z: 0, h: pH },
    { name: 'parapet_north_right', w: 11.6, d: pt, x: wx(32.2), z: HALF_D - pt / 2, h: pH },
    { name: 'parapet_front_balcony', w: 10.6, d: pt, x: wx(20.83), z: HALF_D + LEVELS.balconyProj - pt / 2, h: 2.3 }
  ];
  for (const s of parapetSegs) {
    const wall = shadow(new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, s.d), materials.ivoryWall));
    wall.name = s.name;
    wall.position.set(s.x, yBase + s.h / 2, s.z);
    const coping = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(s.w + 0.16, isModern ? 0.22 : 0.18, s.d + 0.16),
      isModern ? materials.aluminium : materials.greigeWall
    ));
    coping.position.set(s.x, yBase + s.h + (isModern ? 0.11 : 0.09), s.z);
    g.add(wall, coping);
  }

  // Balcony-front terrace safety rail raising total protection from 2'-4" dwarf wall to 3'-6"
  const frontRailZ = HALF_D + LEVELS.balconyProj - pt / 2;
  const frontRailGlass = new THREE.Mesh(
    new THREE.BoxGeometry(10.3, 1.05, 0.08),
    materials.balconyGlass
  );
  frontRailGlass.position.set(wx(20.83), yBase + 2.92, frontRailZ);
  const frontRailTop = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.12, 0.18),
    isModern ? materials.walnut : materials.steelRail
  ));
  frontRailTop.position.set(wx(20.83), yBase + pH, frontRailZ);
  g.add(frontRailGlass, frontRailTop);
  for (const frac of [0, 0.33, 0.67, 1.0]) {
    const rx = wx(20.83) - 5.15 + frac * 10.3;
    const post = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.2, 0.11), materials.steelRail));
    post.position.set(rx, yBase + 2.9, frontRailZ);
    g.add(post);
  }

  if (isModern) {
    // Refined NEUTRAL front parapet cornice reveal (green painted strip removed) + terrace planters
    const neutralParapetTrim = new THREE.Mesh(new THREE.BoxGeometry(11.64, 0.32, 0.08), materials.greigeWall);
    neutralParapetTrim.name = 'parapet_north_right_neutral_trim';
    neutralParapetTrim.position.set(wx(32.2), yBase + pH - 0.52, HALF_D + 0.04);
    const microLine = new THREE.Mesh(new THREE.BoxGeometry(11.66, 0.06, 0.10), materials.aluminium);
    microLine.position.set(wx(32.2), yBase + pH - 0.70, HALF_D + 0.05);
    g.add(neutralParapetTrim, microLine);
    g.add(createPlanter(wx(29.2), yBase + 0.02, wz(2.2), 0.9, materials, true, true));
    g.add(createPlanter(wx(34.5), yBase + 0.02, wz(2.2), 0.9, materials, false, true));
  }

  const topSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(10.65, 0.14, 4.7 + LEVELS.balconyProj),
    materials.woodSoffit
  );
  topSoffit.position.set(wx(20.83), yBase - LEVELS.slabThickness - 0.08, wz((4.7 - LEVELS.balconyProj) / 2));
  g.add(topSoffit);

  // Staircase Headroom / Mumty
  const mW = 15.67;
  const mD = 9.2;
  const mH = LEVELS.mumtyHeight;
  const mumtyBox = shadow(new THREE.Mesh(new THREE.BoxGeometry(mW, mH, mD), isModern ? materials.greigeWall : materials.ivoryWall));
  mumtyBox.name = 'stair_mumty_enclosure';
  mumtyBox.position.set(wx(mW / 2), yBase + mH / 2, wz(mD / 2));
  g.add(mumtyBox);

  const mumtyFrontFrame = shadow(new THREE.Mesh(new THREE.BoxGeometry(mW + 0.06, pH + 0.2, 0.45), isModern ? materials.creamWall : materials.greigeWall));
  mumtyFrontFrame.position.set(wx(mW / 2), yBase + (pH + 0.2) / 2, wz(-0.12));
  g.add(mumtyFrontFrame);

  // Contemporary Mumty clerestory window on North face for natural stairwell daylight
  if (isModern) {
    const mwFrame = shadow(new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.0, 0.26), materials.aluminium));
    mwFrame.name = 'mumty_north_clerestory';
    mwFrame.position.set(wx(7.65), yBase + 5.75, HALF_D + 0.04);
    const mwGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.6), materials.frostedGlass);
    mwGlass.position.set(wx(7.65), yBase + 5.75, HALF_D + 0.19);
    g.add(mwFrame, mwGlass);
  }

  const mumtyCap = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(mW + 2.2, 0.55, mD + 2.2),
    isModern ? materials.creamWall : materials.ivoryWall
  ));
  mumtyCap.name = 'mumty_roof_canopy';
  mumtyCap.position.set(wx(mW / 2), yBase + mH + 0.28, wz(mD / 2 - 0.35));
  g.add(mumtyCap);

  if (isModern) {
    const capTrim = new THREE.Mesh(new THREE.BoxGeometry(mW + 2.28, 0.14, mD + 2.28), materials.aluminium);
    capTrim.position.set(wx(mW / 2), yBase + mH + 0.54, wz(mD / 2 - 0.35));
    g.add(capTrim);
  }

  // Mumty terrace door aligned squarely with the solid top landing slab (x=11.93..15.45)
  const mDoorFrame = shadow(new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.0, 0.28), materials.walnut));
  mDoorFrame.name = 'mumty_terrace_door_DM1';
  mDoorFrame.position.set(wx(13.6), yBase + 3.5, wz(mD + 0.08));
  const mDoor = shadow(new THREE.Mesh(new THREE.BoxGeometry(3.0, 6.7, 0.18), materials.teakDoor));
  mDoor.position.set(wx(13.6), yBase + 3.65, wz(mD + 0.16));
  const mThreshold = shadow(new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.38, 0.65), materials.granite));
  mThreshold.position.set(wx(13.6), yBase + 0.19, wz(mD + 0.32));
  g.add(mDoorFrame, mDoor, mThreshold);

  // Overhead Water Tank stand with crisp coping plinth
  const stand = shadow(new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.2, 5.0), materials.greigeWall));
  stand.name = 'overhead_tank_stand';
  stand.position.set(wx(4.5), yBase + 1.1, wz(40.5));
  const standCap = shadow(new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.24, 5.35), materials.slabEdge));
  standCap.position.set(wx(4.5), yBase + 2.2, wz(40.5));
  const tank = shadow(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 4.2, 16), materials.waterTank));
  tank.name = 'overhead_water_tank';
  tank.position.set(wx(4.5), yBase + 4.42, wz(40.5));
  g.add(stand, standCap, tank);

  // Solar panel rack with grounded rear & front support legs (no floating hardware)
  for (let i = 0; i < 3; i++) {
    const px = wx(25.0 + i * 4.2);
    const pz = wz(36.0);
    const panel = shadow(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 5.5), materials.solarPanel));
    panel.name = `solar_panel_${i + 1}`;
    panel.position.set(px, yBase + 1.55, pz);
    panel.rotation.x = 0.24;
    for (const lxOff of [-1.35, 1.35]) {
      const rearLeg = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 0.14), materials.steelRail));
      rearLeg.position.set(px + lxOff, yBase + 1.075, wz(38.3));
      const frontLeg = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), materials.steelRail));
      frontLeg.position.set(px + lxOff, yBase + 0.46, wz(33.7));
      g.add(rearLeg, frontLeg);
    }
    g.add(panel);
  }

  return g;
}

function buildFoundationUnderside(materials) {
  const g = new THREE.Group();
  g.name = 'foundation_underside';
  const footMat = materials.foundationGrid;
  for (const c of COLUMNS) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 3.6), footMat);
    pad.position.set(wx((c.x1 + c.x2) / 2), -1.1, wz((c.y1 + c.y2) / 2));
    const neck = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), footMat);
    neck.position.set(wx((c.x1 + c.x2) / 2), -0.45, wz((c.y1 + c.y2) / 2));
    g.add(pad, neck);
  }
  const beams = [
    [W, 0.85, 0.85, 0, -0.42, HALF_D - 0.5],
    [W, 0.85, 0.85, 0, -0.42, -HALF_D + 0.5],
    [0.85, 0.85, D, -HALF_W + 0.5, -0.42, 0],
    [0.85, 0.85, D, HALF_W - 0.5, -0.42, 0]
  ];
  for (const [w, h, d, x, y, z] of beams) {
    const bm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), footMat);
    bm.position.set(x, y, z);
    g.add(bm);
  }
  return g;
}

function buildContextGroup(materials, isModern = false) {
  const g = new THREE.Group();
  g.name = 'site_context';

  const ground = shadow(new THREE.Mesh(new THREE.PlaneGeometry(280, 280), materials.grass), false, true);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.14;
  g.add(ground);

  const apron = shadow(new THREE.Mesh(new THREE.BoxGeometry(W + 14, 0.16, D + 18), materials.paver), false, true);
  apron.position.set(0, -0.08, 2.0);
  g.add(apron);

  const road = shadow(new THREE.Mesh(new THREE.BoxGeometry(190, 0.12, 22), materials.road), false, true);
  road.position.set(0, -0.12, HALF_D + 22);
  g.add(road);
  const curb = shadow(new THREE.Mesh(new THREE.BoxGeometry(190, 0.25, 0.7), materials.granite), false, true);
  curb.position.set(0, -0.02, HALF_D + 11.1);
  g.add(curb);

  const cwH = 4.0;
  const cwT = 0.6;
  const frontZ = HALF_D + 10.6;
  const sideL = -HALF_W - 6.7;
  const sideR = HALF_W + 6.7;
  const backZ = -HALF_D - 6.7;

  const compSegs = [
    { w: cwT, d: frontZ - backZ, x: sideL, z: (frontZ + backZ) / 2 },
    { w: cwT, d: frontZ - backZ, x: sideR, z: (frontZ + backZ) / 2 },
    { w: sideR - sideL, d: cwT, x: 0, z: backZ },
    { w: 12.2, d: cwT, x: sideL + 6.1, z: frontZ },
    { w: 11.0, d: cwT, x: sideR - 5.5, z: frontZ }
  ];
  for (const s of compSegs) {
    const wall = shadow(new THREE.Mesh(new THREE.BoxGeometry(s.w, cwH, s.d), materials.compoundWall));
    wall.position.set(s.x, cwH / 2, s.z);
    const cap = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(s.w + 0.14, 0.22, s.d + 0.14),
      isModern ? materials.aluminium : materials.greigeWall
    ));
    cap.position.set(s.x, cwH + 0.11, s.z);
    g.add(wall, cap);
  }

  const gatePillarsX = [sideL + 12.2, -5.8, 7.6, sideR - 11.0];
  for (const px of gatePillarsX) {
    const pil = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 4.9, 1.1),
      isModern ? materials.sandstone : materials.greigeWall
    ));
    pil.position.set(px, 2.45, frontZ);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), materials.warmGlow);
    lamp.position.set(px, 5.08, frontZ);
    g.add(pil, lamp);
  }
  for (let i = 0; i <= 16; i++) {
    const gx = -5.4 + i * 0.78;
    const bar = shadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.6, 0.12),
      isModern && i % 4 === 0 ? materials.walnut : materials.steelRail
    ));
    bar.position.set(gx, 1.9, frontZ);
    g.add(bar);
  }
  const gateTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.14, 0.18), materials.steelRail));
  gateTop.position.set(0.85, 3.65, frontZ);
  g.add(gateTop);

  // Subtle trees around perimeter
  g.add(createTree(-33, 18, 1.25, materials));
  g.add(createTree(34, -10, 1.4, materials));
  g.add(createTree(-32, -24, 1.3, materials));
  g.add(createTree(33, 21, 0.95, materials));

  // Modern low shrub border tucked near front compound corners
  if (isModern) {
    g.add(createPlanter(sideL + 4.2, 0.0, frontZ - 1.1, 1.15, materials, false, true));
    g.add(createPlanter(sideR - 4.2, 0.0, frontZ - 1.1, 1.15, materials, true, true));
  }

  return g;
}

function buildAlignmentGuides() {
  const g = new THREE.Group();
  g.name = 'alignment_guides';
  const mat = new THREE.LineDashedMaterial({
    color: 0x6e8272,
    dashSize: 0.9,
    gapSize: 0.6,
    transparent: true,
    opacity: 0.65
  });

  const addLine = (x, z, h = 44) => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, 0, z),
      new THREE.Vector3(x, h, z)
    ]);
    const ln = new THREE.Line(geo, mat);
    ln.computeLineDistances();
    g.add(ln);
  };

  [0, 3.83, 11.49, 15.67, 25.99, 29.69, 34.69, 38].forEach((x) => addLine(wx(x), HALF_D + 0.5, 44));
  [3.37, 8.37, 17.03, 20.04, 22.82, 24.9, 29.38, 34.38].forEach((x) => addLine(wx(x), -HALF_D - 0.5, 39));
  [12.12, 17.12, 21.78, 23.78, 26.69, 28.7, 34.71, 39.71].forEach((y) => addLine(-HALF_W - 0.5, wz(y), 39));
  [4.83, 8.83, 14.25, 16.25, 21.04, 27.04, 34.82, 39.83].forEach((y) => addLine(HALF_W + 0.5, wz(y), 39));

  g.visible = false;
  return g;
}

/**
 * Build modular G+2 building rig for either 'original' or 'modern' variant.
 * Both variants share IDENTICAL footprint, openings, columns, stairs & coordinates.
 */
export function buildHouseModel(materials, variant = 'original') {
  const isModern = variant === 'modern';
  const root = new THREE.Group();
  root.name = `samsher_residence_${variant}`;

  const gf = buildStoryGroup({ floorIdx: 0, yBase: LEVELS.gfFFL, materials, isModern });
  const ff = buildStoryGroup({ floorIdx: 1, yBase: LEVELS.ffFFL, materials, isModern });
  const sf = buildStoryGroup({ floorIdx: 2, yBase: LEVELS.sfFFL, materials, isModern });
  const roof = buildRoofGroup(materials, isModern);
  const foundation = buildFoundationUnderside(materials);
  const context = buildContextGroup(materials, isModern);
  const guides = buildAlignmentGuides();

  root.add(foundation, gf.group, ff.group, sf.group, roof, context, guides);

  const interiors = [gf.interiors, ff.interiors, sf.interiors].filter(Boolean);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  };

  return {
    root,
    floors: { ground: gf.group, first: ff.group, second: sf.group, roof },
    foundation,
    context,
    guides,
    interiors,
    dispose
  };
}
