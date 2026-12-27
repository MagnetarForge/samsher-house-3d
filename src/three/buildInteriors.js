import * as THREE from 'three';

const HALF_W = 19.0;
const HALF_D = 22.5;
const wx = (x) => x - HALF_W;
const wz = (y) => HALF_D - y;

function box(w, h, d, mat, x, y, z, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

/**
 * Cozy minimalist bed assembly oriented cleanly inside room bounds.
 * rotY: 0 => headboard toward -Z (South/Rear), Math.PI => headboard toward +Z (North), etc.
 */
function createBed(materials, w = 5.4, l = 6.2, accentMat = null) {
  const g = new THREE.Group();
  const hMat = accentMat || materials.fabricSage;
  // Walnut bed platform frame
  g.add(box(w + 0.35, 0.72, l + 0.25, materials.walnut, 0, 0.36, 0));
  // Upholstered headboard
  g.add(box(w + 0.5, 3.1, 0.32, hMat, 0, 1.55, -l / 2 - 0.1));
  // Mattress
  g.add(box(w - 0.08, 0.72, l - 0.12, materials.fabricCream, 0, 1.08, 0));
  // Folded sage/terracotta blanket throw
  g.add(box(w - 0.02, 0.76, l * 0.42, accentMat || materials.fabricSage, 0, 1.09, l * 0.24));
  // Two pillows
  g.add(box(1.9, 0.35, 1.15, materials.fabricBeige, -w * 0.25, 1.6, -l / 2 + 0.85));
  g.add(box(1.9, 0.35, 1.15, materials.fabricBeige, w * 0.25, 1.6, -l / 2 + 0.85));
  // Side tables
  for (const s of [-1, 1]) {
    g.add(box(1.2, 1.4, 1.1, materials.walnut, s * (w / 2 + 0.9), 0.7, -l / 2 + 0.5));
    // Warm bedside lamp shade
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.45, 10), materials.warmGlow);
    lamp.position.set(s * (w / 2 + 0.9), 1.65, -l / 2 + 0.5);
    g.add(lamp);
  }
  return g;
}

/**
 * Minimal floor-to-ceiling wardrobe with walnut accent band.
 */
function createWardrobe(materials, w = 5.5, d = 1.75, h = 7.6) {
  const g = new THREE.Group();
  g.add(box(w, h, d, materials.wardrobeCream, 0, h / 2, 0));
  // Recessed walnut center handle divider
  g.add(box(0.22, h - 0.3, d + 0.08, materials.walnut, 0, h / 2, 0));
  g.add(box(w + 0.08, 0.32, d + 0.06, materials.walnut, 0, h - 0.16, 0));
  return g;
}

/**
 * Compact bathroom fixture cluster (vanity + WC + glass shower partition).
 */
function createBathroomSet(materials, x1, y1, x2, y2) {
  const g = new THREE.Group();
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const rw = Math.abs(x2 - x1);
  const rd = Math.abs(y2 - y1);
  const horizontal = rw >= rd;

  // Slightly recessed anti-skid stone bath tile floor layer
  g.add(box(rw - 0.25, 0.05, rd - 0.25, materials.bathTile, wx(cx), 0.06, wz(cy), false, true));

  if (horizontal) {
    // West wall wet zone: glass shower screen + floating vanity + WC
    g.add(box(2.2, 6.2, 0.1, materials.balconyGlass, wx(x1 + 3.0), 3.1, wz(y1 + rd * 0.55), false, false));
    // Floating vanity counter
    g.add(box(2.4, 1.35, 1.35, materials.walnut, wx(x2 - 2.3), 1.9, wz(y1 + 0.9)));
    g.add(box(1.5, 0.28, 0.95, materials.ceramicWhite, wx(x2 - 2.3), 2.68, wz(y1 + 0.9)));
    // WC silhouette
    g.add(box(1.2, 1.45, 1.9, materials.ceramicWhite, wx(x2 - 4.6), 0.72, wz(y1 + 1.15)));
  } else {
    // Vertical narrow toilet (Rear Toilet 4'-6" × 9'-6")
    g.add(box(rw - 0.4, 6.2, 0.1, materials.balconyGlass, wx(cx), 3.1, wz(y2 - 3.2), false, false));
    g.add(box(1.8, 1.35, 1.25, materials.walnut, wx(x1 + 1.3), 1.9, wz(y1 + 1.4)));
    g.add(box(1.1, 0.28, 0.85, materials.ceramicWhite, wx(x1 + 1.3), 2.68, wz(y1 + 1.4)));
    g.add(box(1.25, 1.45, 1.85, materials.ceramicWhite, wx(x1 + 1.25), 0.72, wz(y1 + 4.1)));
  }
  return g;
}

/**
 * Minimalist outdoor lounge pair for Veranda & Front Balcony.
 */
function createBalconyChairs(materials, cx, cz) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const ch = new THREE.Group();
    ch.add(box(1.85, 0.25, 1.85, materials.walnut, 0, 1.25, 0));
    ch.add(box(1.65, 0.32, 1.65, materials.fabricBeige, 0, 1.5, 0));
    ch.add(box(1.75, 1.55, 0.25, materials.fabricSage, 0, 2.25, -0.82));
    // Slim charcoal legs
    for (const lx of [-0.78, 0.78]) {
      for (const lz of [-0.78, 0.78]) {
        ch.add(box(0.12, 1.2, 0.12, materials.aluminium, lx, 0.6, lz));
      }
    }
    ch.position.set(cx + s * 2.55, 0, cz);
    ch.rotation.y = s * -0.35;
    g.add(ch);
  }
  // Small round side table
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.65, 1.45, 12), materials.walnut);
  tbl.position.set(cx, 0.72, cz + 0.15);
  tbl.castShadow = true;
  g.add(tbl);
  return g;
}

/**
 * Build coordinated Modern Minimalist interior styling for ONE floor.
 * All furniture respects room dimensions, window walls, door gaps, and staircase clearance.
 */
export function buildFloorInteriors(yBase, floorIdx, materials) {
  const g = new THREE.Group();
  g.name = `interiors_floor_${floorIdx}`;
  g.position.y = yBase;

  // 1. LIVING HALL (x: 26.2..37.16, y: 18.24..30.04) — east window at y=21.04..27.04
  g.add(box(7.2, 0.05, 8.2, materials.rugBeige, wx(31.8), 0.07, wz(24.0), false, true));
  // L-shaped beige fabric sofa tucked on South-West corner of Living Hall (clear of East window!)
  g.add(box(6.8, 1.3, 2.5, materials.fabricBeige, wx(31.2), 0.65, wz(28.3)));
  g.add(box(6.8, 1.6, 0.55, materials.fabricBeige, wx(31.2), 1.7, wz(29.3)));
  g.add(box(2.5, 1.3, 4.4, materials.fabricBeige, wx(28.9), 0.65, wz(25.1)));
  g.add(box(0.55, 1.6, 4.4, materials.fabricBeige, wx(27.9), 1.7, wz(25.1)));
  // Accent cushions (sage & terracotta)
  g.add(box(0.95, 0.9, 0.35, materials.fabricSage, wx(33.1), 1.65, wz(28.65)));
  g.add(box(0.95, 0.9, 0.35, materials.fabricTerracotta, wx(30.4), 1.65, wz(28.65)));
  // Walnut coffee table
  g.add(box(3.4, 0.92, 2.1, materials.walnut, wx(32.3), 0.46, wz(24.6)));
  // Minimal TV Unit on North wall (y=18.55) against Muted Sage Green accent panel!
  g.add(box(6.8, 7.2, 0.14, materials.sageAccent, wx(33.5), 3.6, wz(18.42), false, true));
  g.add(box(5.8, 1.25, 1.05, materials.walnut, wx(33.5), 0.63, wz(19.0)));
  g.add(box(4.6, 2.6, 0.12, materials.tvScreen, wx(33.5), 4.15, wz(18.58)));

  // 2. DINING HALL (x: 11.74..26.2, y: 18.24..34.24)
  g.add(box(8.8, 0.05, 6.4, materials.rugBeige, wx(18.9), 0.07, wz(25.8), false, true));
  // 6-seater walnut dining table
  g.add(box(6.2, 0.25, 3.2, materials.walnut, wx(18.9), 2.45, wz(25.8)));
  for (const lx of [-2.6, 2.6]) {
    for (const lz of [-1.2, 1.2]) {
      g.add(box(0.28, 2.4, 0.28, materials.aluminium, wx(18.9) + lx, 1.2, wz(25.8) + lz));
    }
  }
  // 6 upholstered cream/sage chairs
  for (const cxOff of [-1.8, 0, 1.8]) {
    for (const side of [-1, 1]) {
      const chX = wx(18.9) + cxOff;
      const chZ = wz(25.8) + side * 2.1;
      g.add(box(1.35, 0.22, 1.3, materials.fabricCream, chX, 1.48, chZ));
      g.add(box(1.35, 1.25, 0.2, materials.fabricSage, chX, 2.1, chZ + side * 0.56));
      g.add(box(0.14, 1.4, 0.14, materials.walnut, chX, 0.7, chZ));
    }
  }
  // Low walnut sideboard along clear west side wall (y=29..34, x=11.0..12.6)
  g.add(box(1.2, 2.4, 4.6, materials.walnut, wx(12.6), 1.2, wz(24.0)));

  // 3. KITCHEN (x: 11.53..21.29, y: 34.67..44.17) — rear window at x=17.03..20.04
  // Modern walnut lower base cabinets along West & South walls
  g.add(box(2.0, 2.65, 8.6, materials.walnut, wx(12.75), 1.32, wz(39.3)));
  g.add(box(2.15, 0.18, 8.75, materials.kitchenCounter, wx(12.75), 2.74, wz(39.3)));
  g.add(box(8.8, 2.65, 2.0, materials.walnut, wx(16.6), 1.32, wz(43.0)));
  g.add(box(8.95, 0.18, 2.15, materials.kitchenCounter, wx(16.6), 2.74, wz(43.0)));
  // Soft cream upper cabinets on West wall only (clear of rear window!)
  g.add(box(1.2, 2.3, 7.6, materials.wardrobeCream, wx(12.35), 6.2, wz(39.2)));
  // Stainless/charcoal chimney hood on West wall
  g.add(box(1.4, 0.45, 2.0, materials.aluminium, wx(13.0), 5.2, wz(39.2)));
  // Refrigerator niche (East-North corner of kitchen)
  g.add(box(2.2, 5.8, 2.3, materials.aluminium, wx(19.9), 2.9, wz(36.3)));

  // 4. BEDROOM-1 / 3 / 5 (x: 0.83..11.53, y: 30.26..44.17) — West window y=34.7..39.7, South window x=3.37..8.37
  // Sage accent wall on East partition (clear of both windows)
  g.add(box(0.14, 7.8, 7.4, materials.sageAccent, wx(11.2), 3.9, wz(38.0), false, true));
  const bed1 = createBed(materials, 5.2, 6.0, materials.fabricSage);
  bed1.position.set(wx(8.1), 0, wz(37.6));
  bed1.rotation.y = Math.PI / 2; // headboard toward East wall
  g.add(bed1);
  // Wardrobe on North wall clear of entry
  const wr1 = createWardrobe(materials, 4.8, 1.7, 7.6);
  wr1.position.set(wx(4.0), 0, wz(31.2));
  g.add(wr1);

  // 5. BEDROOM-2 / 4 / 6 (x: 26.2..37.16, y: 30.26..44.17) — East window y=34.8..39.8, South window x=29.38..34.38
  g.add(box(0.14, 7.8, 7.2, materials.sageAccent, wx(26.55), 3.9, wz(37.5), false, true));
  const bed2 = createBed(materials, 5.2, 6.0, materials.fabricBeige);
  bed2.position.set(wx(29.8), 0, wz(37.5));
  bed2.rotation.y = -Math.PI / 2; // headboard toward West wall
  g.add(bed2);
  const wr2 = createWardrobe(materials, 4.8, 1.7, 7.6);
  wr2.position.set(wx(33.4), 0, wz(31.2));
  g.add(wr2);

  // 6. PARENTS / MASTER BEDROOM (x: 0.83..15.24, y: 9.25..20.0) — West window y=12.12..17.12
  g.add(box(7.8, 7.8, 0.14, materials.sageAccent, wx(8.2), 3.9, wz(9.45), false, true));
  const bedM = createBed(materials, 5.6, 6.1, materials.fabricSage);
  bedM.position.set(wx(8.2), 0, wz(12.6));
  bedM.rotation.y = Math.PI; // headboard toward North stair partition (solid wall)
  g.add(bedM);
  const wrM = createWardrobe(materials, 1.75, 5.6, 7.6);
  wrM.position.set(wx(14.15), 0, wz(15.2));
  g.add(wrM);

  // 7. GUEST BEDROOM / STUDY (x: 26.2..37.16, y: 0.84..13.03) — North win x=29.69..34.69, East win y=4.83..8.83
  g.add(box(0.14, 7.8, 6.6, materials.sageAccent, wx(26.7), 3.9, wz(6.8), false, true));
  const bedG = createBed(materials, 4.8, 6.0, materials.fabricTerracotta);
  bedG.position.set(wx(30.0), 0, wz(6.8));
  bedG.rotation.y = -Math.PI / 2; // headboard toward West wall
  g.add(bedG);
  const deskG = box(4.2, 2.4, 1.6, materials.walnut, wx(33.5), 1.2, wz(11.7));
  g.add(deskG);

  // 8. BATHROOMS / TOILETS (all 4 stacked wet zones)
  g.add(createBathroomSet(materials, 0.83, 20.21, 10.04, 25.12)); // Attached Toilet
  g.add(createBathroomSet(materials, 0.83, 25.12, 10.04, 30.04)); // Common Toilet
  g.add(createBathroomSet(materials, 30.08, 13.03, 37.16, 18.03)); // Guest Toilet
  g.add(createBathroomSet(materials, 21.29, 34.67, 26.20, 44.17)); // Rear Toilet

  // 9. VERANDA (GF) / FRONT BALCONY & LOBBY (FF & SF)
  if (floorIdx > 0) {
    g.add(createBalconyChairs(materials, wx(20.83), wz(2.4)));
  } else {
    g.add(createBalconyChairs(materials, wx(20.83), wz(11.2)));
  }

  return g;
}
