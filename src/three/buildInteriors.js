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
function createBathroomSet(materials, x1, y1, x2, y2, name, opts = {}) {
  const g = new THREE.Group();
  g.name = name || 'bathroom_set';
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const rw = Math.abs(x2 - x1);
  const rd = Math.abs(y2 - y1);
  const horizontal = rw >= rd;

  // Slightly recessed anti-skid matte ceramic tile floor layer
  g.add(box(rw - 0.25, 0.05, rd - 0.25, materials.bathTile, wx(cx), 0.06, wz(cy), false, true));

  if (opts.variant === 'attached') {
    // Attached Toilet (0.83..10.04, 20.21..25.12) — door D4 enters North at x=4.33..6.83
    // Shower zone West end, vanity East wall/North, WC South wall clear of D4 swing
    g.add(box(0.1, 6.2, rd - 0.7, materials.balconyGlass, wx(x1 + 3.2), 3.1, wz(cy), false, false));
    g.add(box(2.2, 1.35, 1.3, materials.walnut, wx(x2 - 1.8), 1.9, wz(y1 + 0.95)));
    g.add(box(1.4, 0.26, 0.9, materials.ceramicWhite, wx(x2 - 1.8), 2.68, wz(y1 + 0.95)));
    g.add(box(1.8, 2.4, 0.08, materials.mirrorGlass, wx(x2 - 1.8), 4.55, wz(y1 + 0.34), false, false));
    g.add(box(1.2, 1.45, 1.85, materials.ceramicWhite, wx(x1 + 5.7), 0.72, wz(y2 - 1.2)));
  } else if (opts.variant === 'guest') {
    // Guest Toilet (30.08..37.16, 13.03..18.03) — door D7 enters West at y=13.03..15.75
    g.add(box(0.1, 6.2, rd - 0.7, materials.balconyGlass, wx(x2 - 2.3), 3.1, wz(cy), false, false));
    g.add(box(2.0, 1.35, 1.25, materials.walnut, wx(x1 + 2.85), 1.9, wz(y1 + 0.9)));
    g.add(box(1.3, 0.26, 0.85, materials.ceramicWhite, wx(x1 + 2.85), 2.68, wz(y1 + 0.9)));
    g.add(box(1.6, 2.4, 0.08, materials.mirrorGlass, wx(x1 + 2.85), 4.55, wz(y1 + 0.34), false, false));
    g.add(box(1.2, 1.45, 1.8, materials.ceramicWhite, wx(x1 + 2.85), 0.72, wz(y2 - 1.25)));
  } else if (horizontal) {
    // Common Toilet (0.83..10.04, 25.12..30.04) — door D5 enters East at y=26.92..29.83
    g.add(box(0.1, 6.2, rd - 0.7, materials.balconyGlass, wx(x1 + 3.2), 3.1, wz(cy), false, false));
    g.add(box(2.3, 1.35, 1.3, materials.walnut, wx(x2 - 2.2), 1.9, wz(y1 + 0.9)));
    g.add(box(1.45, 0.26, 0.9, materials.ceramicWhite, wx(x2 - 2.2), 2.68, wz(y1 + 0.9)));
    g.add(box(1.9, 2.4, 0.08, materials.mirrorGlass, wx(x2 - 2.2), 4.55, wz(y1 + 0.34), false, false));
    g.add(box(1.2, 1.45, 1.85, materials.ceramicWhite, wx(x2 - 4.7), 0.72, wz(y1 + 1.15)));
  } else {
    // Vertical narrow toilet (Rear Toilet 4'-6" × 9'-6") — door D6 enters East at y=38.17..40.67
    g.add(box(rw - 0.5, 6.2, 0.1, materials.balconyGlass, wx(cx), 3.1, wz(y2 - 3.1), false, false));
    g.add(box(1.8, 1.35, 1.25, materials.walnut, wx(x1 + 1.3), 1.9, wz(y1 + 1.4)));
    g.add(box(1.1, 0.26, 0.85, materials.ceramicWhite, wx(x1 + 1.3), 2.68, wz(y1 + 1.4)));
    g.add(box(0.08, 2.3, 1.5, materials.mirrorGlass, wx(x1 + 0.34), 4.55, wz(y1 + 1.4), false, false));
    g.add(box(1.25, 1.45, 1.8, materials.ceramicWhite, wx(x1 + 1.25), 0.72, wz(y1 + 4.1)));
  }
  return g;
}

/**
 * Minimalist outdoor lounge pair for Veranda & Front Balcony.
 */
function createBalconyChairs(materials, cx, cz, spread = 2.4, rotY = 0) {
  const g = new THREE.Group();
  g.name = 'outdoor_seating_pair';
  for (const s of [-1, 1]) {
    const ch = new THREE.Group();
    ch.add(box(1.75, 0.24, 1.75, materials.walnut, 0, 1.22, 0));
    ch.add(box(1.58, 0.30, 1.58, materials.fabricBeige, 0, 1.48, 0));
    ch.add(box(1.68, 1.45, 0.24, materials.warmTaupeAccent, 0, 2.18, -0.78));
    for (const lx of [-0.72, 0.72]) {
      for (const lz of [-0.72, 0.72]) {
        ch.add(box(0.11, 1.15, 0.11, materials.aluminium, lx, 0.575, lz));
      }
    }
    ch.position.set(s * spread, 0, 0);
    ch.rotation.y = s * -0.32;
    g.add(ch);
  }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 1.4, 12), materials.walnut);
  tbl.position.set(0, 0.7, 0.15);
  tbl.castShadow = true;
  g.add(tbl);
  g.position.set(cx, 0, cz);
  g.rotation.y = rotY;
  return g;
}

/**
 * Build coordinated Contemporary Neutral interior styling for ONE floor.
 * All furniture respects PDF room dimensions, windows, door swings, and staircase clearance.
 * Parents Bedroom wardrobe is intentionally omitted per client requirement.
 */
export function buildFloorInteriors(yBase, floorIdx, materials) {
  const g = new THREE.Group();
  g.name = `interiors_floor_${floorIdx}`;
  g.position.y = yBase;

  // 1. LIVING HALL (x: 26.2..37.16, y: 18.24..30.04) — east window at y=21.04..27.04
  const livingGrp = new THREE.Group();
  livingGrp.name = 'room_living_hall';
  livingGrp.add(box(7.2, 0.05, 8.2, materials.rugBeige, wx(31.8), 0.07, wz(24.0), false, true));
  // L-shaped beige fabric sofa tucked on South-West corner (clear of East window)
  livingGrp.add(box(6.8, 1.3, 2.5, materials.fabricBeige, wx(31.2), 0.65, wz(28.3)));
  livingGrp.add(box(6.8, 1.6, 0.55, materials.fabricBeige, wx(31.2), 1.7, wz(29.3)));
  livingGrp.add(box(2.5, 1.3, 4.4, materials.fabricBeige, wx(28.9), 0.65, wz(25.1)));
  livingGrp.add(box(0.55, 1.6, 4.4, materials.fabricBeige, wx(27.9), 1.7, wz(25.1)));
  // Accent cushions (soft muted neutral & warm taupe)
  livingGrp.add(box(0.95, 0.9, 0.35, materials.fabricSage, wx(33.1), 1.65, wz(28.65)));
  livingGrp.add(box(0.95, 0.9, 0.35, materials.fabricTerracotta, wx(30.4), 1.65, wz(28.65)));
  // Walnut coffee table
  livingGrp.add(box(3.4, 0.92, 2.1, materials.walnut, wx(32.3), 0.46, wz(24.6)));
  // Minimal TV Unit on North wall (y=18.55) against coordinated warm taupe fluted accent panel
  livingGrp.add(box(6.8, 7.2, 0.14, materials.warmTaupeAccent, wx(33.5), 3.6, wz(18.42), false, true));
  livingGrp.add(box(5.8, 1.25, 1.05, materials.walnut, wx(33.5), 0.63, wz(19.0)));
  livingGrp.add(box(4.6, 2.6, 0.12, materials.tvScreen, wx(33.5), 4.15, wz(18.58)));
  g.add(livingGrp);

  // 2. DINING HALL (x: 11.74..26.2, y: 18.24..34.24)
  const diningGrp = new THREE.Group();
  diningGrp.name = 'room_dining_hall';
  diningGrp.add(box(8.8, 0.05, 6.4, materials.rugBeige, wx(18.9), 0.07, wz(25.8), false, true));
  // 6-seater walnut dining table
  diningGrp.add(box(6.2, 0.25, 3.2, materials.walnut, wx(18.9), 2.45, wz(25.8)));
  for (const lx of [-2.6, 2.6]) {
    for (const lz of [-1.2, 1.2]) {
      diningGrp.add(box(0.28, 2.4, 0.28, materials.aluminium, wx(18.9) + lx, 1.2, wz(25.8) + lz));
    }
  }
  // 6 upholstered cream/taupe chairs
  for (const cxOff of [-1.8, 0, 1.8]) {
    for (const side of [-1, 1]) {
      const chX = wx(18.9) + cxOff;
      const chZ = wz(25.8) + side * 2.1;
      diningGrp.add(box(1.35, 0.22, 1.3, materials.fabricCream, chX, 1.48, chZ));
      diningGrp.add(box(1.35, 1.25, 0.2, materials.warmTaupeAccent, chX, 2.1, chZ + side * 0.56));
      diningGrp.add(box(0.14, 1.4, 0.14, materials.walnut, chX, 0.7, chZ));
    }
  }
  // Low walnut sideboard along clear west side wall (y=21.7..26.3)
  diningGrp.add(box(1.2, 2.4, 4.6, materials.walnut, wx(12.6), 1.2, wz(24.0)));
  // Linear contemporary pendant light bar suspended above dining table
  diningGrp.add(box(4.6, 0.14, 0.28, materials.aluminium, wx(18.9), 7.6, wz(25.8), false, false));
  diningGrp.add(box(4.4, 0.08, 0.20, materials.warmGlow, wx(18.9), 7.51, wz(25.8), false, false));
  for (const rx of [-1.5, 1.5]) {
    diningGrp.add(box(0.05, 2.35, 0.05, materials.aluminium, wx(18.9) + rx, 8.82, wz(25.8), false, false));
  }
  g.add(diningGrp);

  // 3. KITCHEN (x: 11.53..21.29, y: 34.67..44.17) — rear window at x=17.03..20.04
  const kitchenGrp = new THREE.Group();
  kitchenGrp.name = 'room_kitchen';
  // Modern walnut lower base cabinets along West & South walls
  kitchenGrp.add(box(2.0, 2.65, 8.6, materials.walnut, wx(12.75), 1.32, wz(39.3)));
  kitchenGrp.add(box(2.15, 0.18, 8.75, materials.kitchenCounter, wx(12.75), 2.74, wz(39.3)));
  kitchenGrp.add(box(8.8, 2.65, 2.0, materials.walnut, wx(16.6), 1.32, wz(43.0)));
  kitchenGrp.add(box(8.95, 0.18, 2.15, materials.kitchenCounter, wx(16.6), 2.74, wz(43.0)));
  // Stainless steel sink basin under rear window & 4-burner glass cooktop on West counter
  kitchenGrp.add(box(2.2, 0.08, 1.45, materials.steelSink, wx(18.5), 2.85, wz(43.0), false, true));
  kitchenGrp.add(box(0.10, 0.85, 0.10, materials.steelSink, wx(18.5), 3.28, wz(43.6)));
  kitchenGrp.add(box(1.5, 0.07, 2.1, materials.tvScreen, wx(12.75), 2.86, wz(39.2), false, true));
  // Soft cream upper cabinets on West wall only (clear of rear window)
  kitchenGrp.add(box(1.2, 2.3, 7.6, materials.wardrobeCream, wx(12.35), 6.2, wz(39.2)));
  // Sleek charcoal chimney hood on West wall above cooktop
  kitchenGrp.add(box(1.4, 0.45, 2.0, materials.aluminium, wx(13.0), 5.2, wz(39.2)));
  kitchenGrp.add(box(0.75, 2.2, 0.85, materials.aluminium, wx(12.6), 6.5, wz(39.2)));
  // Refrigerator niche (East-North corner of kitchen, clear of door D2)
  kitchenGrp.add(box(2.2, 5.8, 2.3, materials.aluminium, wx(19.9), 2.9, wz(36.3)));
  g.add(kitchenGrp);

  // 4. BEDROOM-1 / 3 / 5 (x: 0.83..11.53, y: 30.26..44.17) — West window y=34.7..39.7, South window x=3.37..8.37
  const bed1Grp = new THREE.Group();
  bed1Grp.name = 'room_bedroom_1';
  bed1Grp.add(box(0.14, 7.8, 7.4, materials.warmTaupeAccent, wx(11.2), 3.9, wz(38.0), false, true));
  const bed1 = createBed(materials, 5.2, 6.0, materials.fabricSage);
  bed1.position.set(wx(8.1), 0, wz(37.6));
  bed1.rotation.y = Math.PI / 2; // headboard toward East wall
  bed1Grp.add(bed1);
  const wr1 = createWardrobe(materials, 4.8, 1.7, 7.6);
  wr1.position.set(wx(4.0), 0, wz(31.2));
  bed1Grp.add(wr1);
  g.add(bed1Grp);

  // 5. BEDROOM-2 / 4 / 6 (x: 26.2..37.16, y: 30.26..44.17)
  // Repositioned so Rear Toilet door D6 (x=26.20, y=38.17..40.67) and both windows stay 100% clear!
  const bed2Grp = new THREE.Group();
  bed2Grp.name = 'room_bedroom_2';
  bed2Grp.add(box(0.14, 7.8, 6.4, materials.neutralAccent, wx(26.55), 3.9, wz(34.3), false, true));
  const bed2 = createBed(materials, 5.0, 5.9, materials.fabricBeige);
  bed2.position.set(wx(29.75), 0, wz(34.3));
  bed2.rotation.y = -Math.PI / 2; // headboard toward West wall north of D6
  bed2Grp.add(bed2);
  // Wardrobe tucked neatly in East-South corner clear of East window (y<=39.83) & South window (x<=34.38)
  const wr2 = createWardrobe(materials, 3.6, 1.65, 7.6);
  wr2.position.set(wx(36.05), 0, wz(42.0));
  wr2.rotation.y = -Math.PI / 2;
  bed2Grp.add(wr2);
  g.add(bed2Grp);

  // 6. PARENTS / MASTER BEDROOM (x: 0.83..15.24, y: 9.25..20.0) — West window y=12.12..17.12
  // Wardrobe INTENTIONALLY REMOVED per client request (only Parents Bedroom).
  const parentsGrp = new THREE.Group();
  parentsGrp.name = 'room_parents_bedroom';
  parentsGrp.add(box(7.8, 7.8, 0.14, materials.warmTaupeAccent, wx(8.2), 3.9, wz(9.45), false, true));
  const bedM = createBed(materials, 5.6, 6.1, materials.fabricSage);
  bedM.position.set(wx(8.2), 0, wz(12.6));
  bedM.rotation.y = Math.PI; // headboard toward North stair partition (solid wall)
  parentsGrp.add(bedM);
  g.add(parentsGrp);

  // 7. GUEST BEDROOM / STUDY (x: 26.2..37.16, y: 0.84..13.03) — North win x=29.69..34.69, East win y=4.83..8.83
  const guestGrp = new THREE.Group();
  guestGrp.name = 'room_guest_bedroom';
  guestGrp.add(box(0.14, 7.8, 6.6, materials.neutralAccent, wx(26.6), 3.9, wz(6.8), false, true));
  const bedG = createBed(materials, 4.8, 6.0, materials.fabricTerracotta);
  bedG.position.set(wx(29.95), 0, wz(6.8));
  bedG.rotation.y = -Math.PI / 2; // headboard toward West wall
  guestGrp.add(bedG);
  const deskG = box(3.4, 2.4, 1.5, materials.walnut, wx(31.8), 1.2, wz(11.8));
  guestGrp.add(deskG);
  // Wardrobe tucked neatly in East-South corner clear of North window (x<=34.69) & East window (y<=8.83)
  const wrG = createWardrobe(materials, 3.2, 1.55, 7.6);
  wrG.position.set(wx(36.1), 0, wz(10.8));
  wrG.rotation.y = -Math.PI / 2;
  guestGrp.add(wrG);
  g.add(guestGrp);

  // 8. BATHROOMS / TOILETS (all 4 stacked wet zones — clear of door swings)
  g.add(createBathroomSet(materials, 0.83, 20.21, 10.04, 25.12, 'room_attached_toilet', { variant: 'attached' }));
  g.add(createBathroomSet(materials, 0.83, 25.12, 10.04, 30.04, 'room_common_toilet'));
  g.add(createBathroomSet(materials, 30.08, 13.03, 37.16, 18.03, 'room_guest_toilet', { variant: 'guest' }));
  g.add(createBathroomSet(materials, 21.29, 34.67, 26.20, 44.17, 'room_rear_toilet'));

  // 9. VERANDA (GF) / FRONT BALCONY & LOBBY (FF & SF)
  // On GF: tucked in SW corner of veranda so MD1 -> Staircase (y=4.70..8.84) & MD1 -> Dining (D1) stay WIDE OPEN!
  if (floorIdx > 0) {
    g.add(createBalconyChairs(materials, wx(20.83), wz(2.4), 2.5, 0));
  } else {
    g.add(createBalconyChairs(materials, wx(18.0), wz(14.0), 1.45, Math.PI / 2));
  }

  return g;
}
