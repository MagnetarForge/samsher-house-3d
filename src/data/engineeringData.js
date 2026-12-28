/**
 * Engineering & Construction Documentation Data — Samsher Residence (G+2)
 *
 * STRICT NON-FABRICATION PRINCIPLE:
 *   - Geometric values derive strictly from housePlanData.js (Base Plan Rev. 01).
 *   - Never invents structural calculations, reinforcement sizes, concrete grades,
 *     footing dimensions, SBC values, or market unit rates.
 *   - Every unverified item is explicitly tagged PROPOSED or APPROVAL_REQUIRED.
 */

import {
  GROUND_INTERIOR_WALLS,
  FACADE_OPENINGS,
  LEVELS,
  OPENINGS_DATUM,
  formatFeetInches,
  ftToMm
} from './housePlanData.js';

export const STATUS = {
  AVAILABLE: 'AVAILABLE',
  PROPOSED: 'PROPOSED',
  APPROVAL_REQUIRED: 'ENGINEER APPROVAL REQUIRED'
};

export const DRAWING_REGISTER = [
  { no: 'A-101', title: 'Ground Floor Plan', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.AVAILABLE, tabId: 'ground' },
  { no: 'A-102', title: 'First Floor Plan', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'first' },
  { no: 'A-103', title: 'Second Floor Plan', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'second' },
  { no: 'A-104', title: 'Roof / Terrace Plan', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'roof' },
  { no: 'A-201', title: 'Front Elevation (North)', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'elev-north' },
  { no: 'A-202', title: 'Rear Elevation (South)', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'elev-south' },
  { no: 'A-203', title: 'Left Side Elevation (West)', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'elev-west' },
  { no: 'A-204', title: 'Right Side Elevation (East)', discipline: 'Architectural', scale: '1:100 @ A3 (NTS on screen)', rev: 'Rev. 02', status: STATUS.PROPOSED, tabId: 'elev-east' },
  { no: 'A-301', title: 'Staircase Plan & Typical Section', discipline: 'Architectural', scale: 'Preliminary (NTS)', rev: 'Rev. 02', status: STATUS.APPROVAL_REQUIRED, tabId: 'staircase' },
  { no: 'S-101', title: 'Preliminary Structural Column Grid', discipline: 'Structural', scale: 'Grid Ref. Only (NTS)', rev: 'Rev. 02', status: STATUS.APPROVAL_REQUIRED, tabId: 'structural' },
  { no: 'M-101', title: 'Preliminary Electrical Concept Layout (GF)', discipline: 'Electrical', scale: 'Schematic (NTS)', rev: 'Rev. 02', status: STATUS.APPROVAL_REQUIRED, tabId: 'services' },
  { no: 'M-102', title: 'Preliminary Plumbing & Wet-Zone Layout (GF)', discipline: 'Plumbing', scale: 'Schematic (NTS)', rev: 'Rev. 02', status: STATUS.APPROVAL_REQUIRED, tabId: 'services' }
];

const clearWallHeight = LEVELS.floorHeight - LEVELS.slabThickness; // 10'-0" nominal

export const EXTERNAL_WALL_SPECS = [
  {
    id: 'EW-N1',
    location: 'North (Front) — Staircase Bay (x: 0\' to 15\'-8")',
    lengthFt: 15.67,
    heightFt: clearWallHeight,
    assumedThick: '10" (254 mm) requested* · +3" projection',
    basePlanNote: 'Base plan approx. 9.94"; modeled at requested 10"',
    material: 'Burnt clay bricks / AAC blocks (Pending confirmation)',
    plaster: 'Ext: 18–20 mm double-coat · Int: 12–15 mm (Proposed)',
    intFinish: 'Acrylic putty + warm ivory emulsion',
    extFinish: 'Light greige textured exterior emulsion + walnut fins',
    waterproofing: 'Damp-proof course at plinth; exterior elastomeric primer',
    status: STATUS.APPROVAL_REQUIRED
  },
  {
    id: 'EW-N2',
    location: 'North (Front) — Right Bay (x: 26\' to 38\')',
    lengthFt: 12.01,
    heightFt: clearWallHeight,
    assumedThick: '10" (254 mm) requested*',
    basePlanNote: 'Base plan approx. 9.94"; modeled at requested 10"',
    material: 'Burnt clay bricks / AAC blocks (Pending confirmation)',
    plaster: 'Ext: 18–20 mm · Int: 12–15 mm (Proposed)',
    intFinish: 'Putty + soft cream / sage accent wall paint',
    extFinish: 'Warm ivory matte exterior emulsion + sandstone plinth edge',
    waterproofing: 'DPC at +2\'-6" plinth; sill drip-mould',
    status: STATUS.PROPOSED
  },
  {
    id: 'EW-S',
    location: 'South (Rear) — Full Width',
    lengthFt: 38.0,
    heightFt: clearWallHeight,
    assumedThick: '10" (254 mm) requested*',
    basePlanNote: 'Base plan approx. 9.94"; modeled at requested 10"',
    material: 'Burnt clay bricks / AAC blocks (Pending confirmation)',
    plaster: 'Ext: 18–20 mm · Int: 12–15 mm (Proposed)',
    intFinish: 'Putty + interior emulsion (ceramic tile in Kitchen/Toilet)',
    extFinish: 'Warm ivory matte exterior emulsion',
    waterproofing: 'Exterior waterproof coat + toilet/kitchen wet-area lining',
    status: STATUS.PROPOSED
  },
  {
    id: 'EW-W',
    location: 'West (Left) — Full Depth',
    lengthFt: 45.0,
    heightFt: clearWallHeight,
    assumedThick: '10" (254 mm) requested*',
    basePlanNote: 'Base plan approx. 9.94"; modeled at requested 10"',
    material: 'Burnt clay bricks / AAC blocks (Pending confirmation)',
    plaster: 'Ext: 18–20 mm · Int: 12–15 mm (Proposed)',
    intFinish: 'Putty + emulsion (ceramic wall tile up to 7\' in Toilets)',
    extFinish: 'Warm ivory emulsion; light greige wrap at Staircase (0\'–9\')',
    waterproofing: 'Waterproof internal plaster at wet walls (2 coats)',
    status: STATUS.PROPOSED
  },
  {
    id: 'EW-E',
    location: 'East (Right) — Full Depth',
    lengthFt: 45.0,
    heightFt: clearWallHeight,
    assumedThick: '10" (254 mm) requested* (Guest Toilet niche verify)',
    basePlanNote: 'Niche geometry to be checked; modeled at requested 10" where applicable',
    material: 'Burnt clay bricks / AAC blocks (Pending confirmation)',
    plaster: 'Ext: 18–20 mm · Int: 12–15 mm (Proposed)',
    intFinish: 'Putty + emulsion (ceramic tile in Guest Toilet)',
    extFinish: 'Warm ivory exterior emulsion',
    waterproofing: 'Verify niche wall thickness & damp-proofing detail',
    status: STATUS.APPROVAL_REQUIRED
  },
  {
    id: 'EW-P',
    location: 'Terrace Parapet Wall (Perimeter)',
    lengthFt: 148.0, // approx 38+36+45+11.6+10.6+returns
    heightFt: LEVELS.parapetHeight,
    assumedThick: '6"–9" nominal (Pending structural confirmation)',
    basePlanNote: 'Not detailed in GF plan',
    material: 'Brick / AAC masonry with coping band',
    plaster: 'Both faces 15–18 mm waterproof plaster (Proposed)',
    intFinish: 'Exterior weatherproof paint matching terrace',
    extFinish: 'Warm ivory + light greige coping & charcoal trim cap',
    waterproofing: 'Watta/cove fillet at slab-parapet junction + terrace membrane',
    status: STATUS.APPROVAL_REQUIRED
  }
];

export const INTERNAL_WALL_SPECS = GROUND_INTERIOR_WALLS.filter((w) => !w.isCounter).map((w) => {
  let y1 = w.y1;
  let y2 = w.y2;
  let location = w.label;
  let status = STATUS.PROPOSED;
  if (w.id === 'IW-02A') {
    y1 = 0.84;
    y2 = 4.70;
    location = 'Staircase / Recess Porch wall — 3D closed per PDF (no porch-side stair entrance)';
    status = STATUS.AVAILABLE;
  } else if (w.id === 'IW-02B') {
    y1 = 9.05;
    y2 = 18.24;
    location = 'Parents Bed / Veranda partition — 3D stub removed; open 4\'-1¾" veranda-to-stair passage';
    status = STATUS.AVAILABLE;
  }
  const isH = Math.abs(y1 - y2) < 0.05;
  const len = isH ? Math.abs(w.x2 - w.x1) : Math.abs(y2 - y1);
  const isWet = /toilet|kitchen/i.test(location);
  return {
    id: w.id,
    location,
    orientation: isH ? 'Horizontal (E–W)' : 'Vertical (N–S)',
    lengthFt: Number(len.toFixed(2)),
    heightFt: clearWallHeight,
    assumedThick: '5" (127 mm) requested*',
    material: 'Half-brick masonry / AAC block partition (Pending confirmation)',
    plaster: '12 mm cement-sand plaster both faces (Proposed)',
    intFinish: isWet ? 'Ceramic wall tile (dry/wet zones) + emulsion' : 'Acrylic putty + soft cream / warm neutral emulsion',
    waterproofing: isWet ? 'Required: 2-coat acrylic/polymer coating up to 7\'-0" height' : 'Not typically required',
    status
  };
});

/**
 * Door, Window & Ventilator Schedules
 */
export const DOOR_SCHEDULE = [
  {
    id: 'MD1',
    room: 'Main Entrance (Recessed Veranda)',
    floor: 'Ground Floor',
    type: 'Double-leaf paneled main door w/ transom',
    widthFt: 6.0,
    heightFt: 7.5,
    frame: 'Seasoned teakwood / engineered wood frame (Proposed)',
    shutter: 'Solid teakwood paneled double shutter',
    sill: 'FFL ±0\'-0"',
    lintel: '+9\'-0" (incl. transom) · +7\'-6" clear leaf',
    position: 'North recessed wall (y=4\'-8", x=17\'-10" to 23\'-10")',
    remarks: 'Width 6\'-0" matches wall opening gap in base plan; confirm transom height & frame section.',
    status: STATUS.PROPOSED
  },
  {
    id: 'BD1',
    room: 'Balcony Sit-Out Access',
    floor: 'First & Second Floors',
    type: 'Sliding glazed balcony door (2-track)',
    widthFt: 6.0,
    heightFt: 7.4,
    frame: 'Powder-coated matte charcoal aluminium (Proposed)',
    shutter: 'Toughened clear glass in slim aluminium stiles',
    sill: 'FFL ±0\'-0" (w/ water-stop threshold)',
    lintel: '+7\'-5"',
    position: 'North recessed balcony wall (aligned above MD1)',
    remarks: 'Proposed upper-floor opening aligned to GF portal; glass thickness pending wind-load check.',
    status: STATUS.PROPOSED
  },
  {
    id: 'D1',
    room: 'Veranda / Lobby to Dining Hall',
    floor: 'GF / FF / SF',
    type: 'Internal double door',
    widthFt: 6.0,
    heightFt: 7.0,
    frame: 'Hardwood / teakwood frame (Pending verification)',
    shutter: 'Flush / paneled timber shutter (Proposed)',
    sill: 'FFL ±0\'-0"',
    lintel: '+7\'-0"',
    position: 'Interior wall y=18\'-0" (x=17\'-10" to 23\'-10")',
    remarks: 'Opening width derived from interior wall gap; exact swing & lockset pending.',
    status: STATUS.PROPOSED
  },
  {
    id: 'D2',
    room: 'Bedroom-1 / 3 / 5 Entry',
    floor: 'GF / FF / SF',
    type: 'Single-leaf flush door',
    widthFt: 3.0,
    heightFt: 7.0,
    frame: 'Hardwood / WPC frame (Proposed)',
    shutter: 'Laminated flush shutter (32–35 mm nominal)',
    sill: 'FFL ±0\'-0"',
    lintel: '+7\'-0"',
    position: 'Wall y=34\'-5½" (x=13\'-9" to 16\'-9")',
    remarks: 'Confirm exact door swing clearance relative to Kitchen entry.',
    status: STATUS.PROPOSED
  },
  {
    id: 'D3',
    room: 'Bedroom-2 / Parents / Guest Bed',
    floor: 'GF / FF / SF',
    type: 'Single-leaf flush door',
    widthFt: null,
    heightFt: 7.0,
    frame: 'Hardwood / WPC frame (Proposed)',
    shutter: 'Laminated flush shutter',
    sill: 'FFL ±0\'-0"',
    lintel: '+7\'-0"',
    position: 'Internal partitions (see floor plan)',
    remarks: 'Exact opening width pending verification on detailed working drawing (3\'-0" typical proposed).',
    status: STATUS.APPROVAL_REQUIRED
  },
  {
    id: 'D4',
    room: 'Attached Toilet (Parents / Master)',
    floor: 'GF / FF / SF',
    type: 'Single-leaf moisture-resistant door',
    widthFt: 2.5,
    heightFt: 7.0,
    frame: 'WPC / Granite / UPVC frame (Proposed)',
    shutter: 'WPC / FRP waterproof flush shutter',
    sill: 'FFL ±0\'-0" (w/ 15–20 mm floor drop)',
    lintel: '+7\'-0"',
    position: 'Wall y=20\'-2½" (x=4\'-4" to 6\'-10")',
    remarks: 'Gap 2\'-6" derived from wall segment; verify frame deduction.',
    status: STATUS.PROPOSED
  },
  {
    id: 'D5',
    room: 'Common Toilet (West)',
    floor: 'GF / FF / SF',
    type: 'Single-leaf moisture-resistant door',
    widthFt: 2.9,
    heightFt: 7.0,
    frame: 'WPC / Granite / UPVC frame (Proposed)',
    shutter: 'WPC / FRP waterproof flush shutter',
    sill: 'FFL ±0\'-0" (w/ floor drop)',
    lintel: '+7\'-0"',
    position: 'Wall x=10\'-0½" (y=26\'-11" to 29\'-10")',
    remarks: 'Wall gap measures ~2\'-11"; verify finished clear shutter width (~2\'-6" nominal).',
    status: STATUS.PROPOSED
  },
  {
    id: 'D6',
    room: 'Rear Toilet (Between Kitchen & Bed-2)',
    floor: 'GF / FF / SF',
    type: 'Single-leaf moisture-resistant door',
    widthFt: 2.5,
    heightFt: 7.0,
    frame: 'WPC / Granite / UPVC frame (Proposed)',
    shutter: 'WPC / FRP waterproof flush shutter',
    sill: 'FFL ±0\'-0" (w/ floor drop)',
    lintel: '+7\'-0"',
    position: 'Wall x=26\'-2½" (y=38\'-2" to 40\'-8")',
    remarks: 'Confirm swing into Bed-2 / passage with client.',
    status: STATUS.PROPOSED
  },
  {
    id: 'D7',
    room: 'Guest Toilet (East)',
    floor: 'GF / FF / SF',
    type: 'Single-leaf moisture-resistant door',
    widthFt: null,
    heightFt: 7.0,
    frame: 'WPC / Granite / UPVC frame (Proposed)',
    shutter: 'WPC / FRP waterproof flush shutter',
    sill: 'FFL ±0\'-0"',
    lintel: '+7\'-0"',
    position: 'Wall x=30\'-3" (north gap near y=13\'-0" to 15\'-9")',
    remarks: 'Exact opening width pending verification (2\'-6" nominal typical).',
    status: STATUS.APPROVAL_REQUIRED
  },
  {
    id: 'DM1',
    room: 'Staircase Mumty Terrace Door',
    floor: 'Terrace (+34\'-0")',
    type: 'Exterior weatherproof single door',
    widthFt: 3.2,
    heightFt: 6.8,
    frame: 'MS / Aluminium / Treated wood (Proposed)',
    shutter: 'Exterior-grade flush / steel door w/ weather strip',
    sill: 'Terrace FFL + 6" threshold step',
    lintel: '+7\'-4" above terrace slab',
    position: 'South face of NW Mumty enclosure',
    remarks: 'Raised threshold required to prevent rainwater ingress.',
    status: STATUS.PROPOSED
  }
];

function openingWidth(o) {
  if (o.x1 !== undefined && o.x2 !== undefined) return Number((o.x2 - o.x1).toFixed(2));
  return Number((o.y2 - o.y1).toFixed(2));
}

export const WINDOW_SCHEDULE = Object.entries(FACADE_OPENINGS).flatMap(([side, list]) =>
  list
    .filter((o) => o.kind !== 'vent')
    .map((o) => ({
      id: `${o.tag} (${o.id.toUpperCase()})`,
      tag: o.tag,
      room: o.room,
      facade: side.charAt(0).toUpperCase() + side.slice(1),
      type:
        o.kind === 'stairwell'
          ? 'Fixed + operable triple-bay stairwell window'
          : o.kind === 'stairwindow'
          ? 'Staircase flight window (horizontal rail)'
          : `${o.panes || 2}-track sliding glazed window`,
      widthFt: openingWidth(o),
      heightFt: Number((o.head - o.sill).toFixed(2)),
      sillFt: o.sill,
      lintelFt: o.head,
      frame: 'Powder-coated charcoal aluminium (Proposed; verify section gauge)',
      shutter:
        o.kind === 'stairwell'
          ? 'Clear glass + frosted bottom privacy strip'
          : 'Clear float / toughened glass w/ internal MS safety grill (Proposed)',
      chajja: o.chajja ? '1\'-6" RCC sunshade (Proposed)' : 'Recessed tower frame',
      position: o.x1 !== undefined ? `x: ${formatFeetInches(o.x1)} → ${formatFeetInches(o.x2)}` : `y: ${formatFeetInches(o.y1)} → ${formatFeetInches(o.y2)}`,
      remarks: 'All 3 floors vertically aligned in elevation. Frame gauge & glass thickness pending vendor spec.',
      status: STATUS.AVAILABLE
    }))
);

export const VENTILATOR_SCHEDULE = Object.entries(FACADE_OPENINGS).flatMap(([side, list]) =>
  list
    .filter((o) => o.kind === 'vent')
    .map((o) => ({
      id: `${o.tag} (${o.id.toUpperCase()})`,
      tag: o.tag,
      room: o.room,
      facade: side.charAt(0).toUpperCase() + side.slice(1),
      type: 'Louvered ventilator w/ exhaust fan provision',
      widthFt: openingWidth(o),
      heightFt: Number((o.head - o.sill).toFixed(2)),
      sillFt: o.sill,
      lintelFt: o.head,
      frame: 'Charcoal aluminium / UPVC frame (Proposed)',
      shutter: 'Frosted fixed glass louvers + exhaust cut-out',
      chajja: '1\'-0" RCC rain hood (Proposed)',
      position: o.x1 !== undefined ? `x: ${formatFeetInches(o.x1)} → ${formatFeetInches(o.x2)}` : `y: ${formatFeetInches(o.y1)} → ${formatFeetInches(o.y2)}`,
      remarks: 'Confirm exhaust fan diameter (6"/8") & bug-mesh provision before fabrication.',
      status: STATUS.AVAILABLE
    }))
);

export const FRONT_ELEVATION_SPECS = [
  { label: 'Main Entrance Opening (MD1)', value: '6\'-0" W × 7\'-6" H (+ 1\'-7" transom concept)', status: STATUS.PROPOSED },
  { label: 'Entrance Steps (GL → Plinth)', value: '4 risers × 7.5" = +2\'-6" total rise · ~12.6" tread', status: STATUS.PROPOSED },
  { label: 'Entrance Canopy Projection', value: '1\'-6" cantilever (2\'-2" total slab w/ frame) · charcoal drip fascia', status: STATUS.PROPOSED },
  { label: 'Recessed Veranda Dimensions', value: '10\'-4" W × 12\'-11" D (behind 4\'-6" open recess porch)', status: STATUS.AVAILABLE },
  { label: 'FF & SF Front Balcony', value: '10\'-4" W × 6\'-0" total depth (1\'-6" projection beyond main wall)', status: STATUS.PROPOSED },
  { label: 'Balcony Railing Specification', value: '3\'-3" (990 mm) height · toughened glass + charcoal MS posts + walnut cap', status: STATUS.APPROVAL_REQUIRED },
  { label: 'Staircase Feature Window (SW1)', value: '7\'-8" W × 5\'-6" H (sill +3\'-0", head +8\'-6" per floor)', status: STATUS.AVAILABLE },
  { label: 'Guest Bedroom Window (W1)', value: '5\'-0" W × 4\'-0" H (sill +3\'-0", lintel +7\'-0" per floor)', status: STATUS.AVAILABLE },
  { label: 'Primary External Finishes', value: 'Warm ivory matte emulsion, light greige stair bay, sand beige stone piers (no red brick / no exterior green strip)', status: STATUS.PROPOSED },
  { label: 'Decorative Accent Elements', value: 'Vertical WPC walnut fins (non-structural), neutral stone/greige reveals, matte charcoal-stone planters', status: STATUS.PROPOSED },
  { label: 'Exterior Lighting Positions', value: '2 recessed soffit LEDs/bay + up/down warm wall sconces flanking piers & gate lamps', status: STATUS.PROPOSED },
  { label: 'Floor Level Datums', value: 'GL ±0\'-0" | Plinth +2\'-6" | FF +13\'-0" | SF +23\'-6" | Terrace +34\'-0"', status: STATUS.AVAILABLE },
  { label: 'Parapet & Max Mumty Height', value: 'Parapet 3\'-6" (+37\'-6", glass+charcoal front rail) | Mumty +42\'-0" (42\'-6" w/ coping ≈ 12.95 m)', status: STATUS.PROPOSED },
  { label: 'Wall Dimensions (3D Model)', value: 'Exterior 10" (254 mm) · Interior 5" (127 mm) · GF clear wall height 10\'-0" (3,048 mm) — visualization input*', status: STATUS.PROPOSED }
];

export const STAIRCASE_SPECS = {
  wellWidthFt: 14.0,
  wellDepthFt: 8.0,
  floorToFloorFt: LEVELS.floorHeight, // 10'-6" = 126"
  totalRisers: 22,
  risersPerFlight: 11,
  riserHeightIn: Number(((LEVELS.floorHeight * 12) / 22).toFixed(2)), // 5.73"
  riserHeightMm: Math.round((LEVELS.floorHeight * 304.8) / 22), // 146 mm
  treadDepthIn: 9.12, // 7.60 ft run / 10 treads
  treadDepthMm: 232,
  flightWidthFt: 3.56,
  midLandingWidthFt: 3.50,
  midLandingDepthFt: 8.0,
  midLandingElevFt: LEVELS.floorHeight / 2, // +5'-3" above floor FFL
  handrailHeightIn: 36, // 3'-0" proposed
  direction: 'Dog-legged U-turn accessed from the Veranda / Lobby (4\'-1¾" clear door-free opening on East side, y=4\'-8½" to 8\'-10"). Flight 1: East → West; Mid-landing West; Flight 2: West → East to solid top landing slab (x=11\'-11" to 15\'-5"). Main entrance / recess porch side is CLOSED with a solid wall.',
  headroomNote: 'Full 10\'-0" ceiling height above East entry lobby (x=11\'-11" to 15\'-5"). Verify minimum 7\'-0" (2,135 mm) clear headroom under landing & Flight 2 waist slab during working drawing stage.',
  structuralWarning: 'Waist slab thickness, landing beam size, concrete grade, and reinforcement steel are NOT calculated here — requires licensed structural engineer design.',
  materials: [
    'Treads & Risers: Polished Sadarahalli / Kota / Matte Granite (20 mm) with walnut nosing trim (Proposed)',
    'Handrail: Slim MS powder-coated charcoal balusters (3\'-0" ht) with natural walnut top rail cap & upper-well safety rail (Proposed)',
    'Underside Soffit: Smooth cement plaster + soft cream emulsion (Proposed)',
    'Lighting: Low-level recessed LED step markers at mid-landing and flight starts (Proposed)'
  ]
};

export const STRUCTURAL_DOCS = [
  {
    category: 'Structural Grid & Column Layout',
    drawingRef: 'S-101 (Preliminary)',
    status: STATUS.APPROVAL_REQUIRED,
    summary: '20 column marker positions (18 red, 2 blue) recorded from base floor plan along Axes A–D (West→East) and 1–6 (North→South).',
    pendingItems: ['Final column cross-section sizes', 'Orientation (long axis) for G+2 seismic resistance', 'Confirmation of column continuity through FF, SF & Mumty', 'Steel percentage & tie spacing']
  },
  {
    category: 'Beam Layout',
    drawingRef: 'Pending Engineer Drawing',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'No beam depths, widths, or reinforcement drawings exist in the current concept package.',
    pendingItems: ['Floor framing beam plan (GF, FF, SF, Roof)', 'Cantilever beam design for 1\'-6" front balcony & mumty slab', 'Hidden / band beam feasibility along partition walls', 'Shear & deflection checks']
  },
  {
    category: 'Foundation Planning & Footing Layout',
    drawingRef: 'Pending Geotechnical Report',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'Underside model shows conceptual isolated pad blocks strictly for visual reference — NOT engineered footings.',
    pendingItems: ['Soil investigation & Safe Bearing Capacity (SBC) test', 'Water table observation', 'Isolated vs combined / raft footing selection', 'Footing depth, PCC bed, size & rebar mesh']
  },
  {
    category: 'Plinth Beam',
    drawingRef: 'Pending Engineer Drawing',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'Plinth datum is modeled at +2\'-6" above ground level.',
    pendingItems: ['Plinth beam width/depth below all load-carrying walls', 'Tie beam connectivity across soil backfill', 'Anti-termite & DPC specification above plinth beam']
  },
  {
    category: 'RCC Slab & Roof Slab',
    drawingRef: 'Pending Engineer Drawing',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'A 6" (150 mm) nominal thickness is used strictly as a geometric placeholder for floor-to-floor coordination.',
    pendingItems: ['Actual one-way / two-way slab design per bay span', 'Concrete grade (to be specified by engineer)', 'Crank / extra top & distribution steel schedule', 'Terrace sunken / brickbat coba slope & waterproofing load', 'Solar PV rack mounting point loads']
  },
  {
    category: 'Reinforcement Details',
    drawingRef: 'Not Available',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'No bar bending schedule (BBS), steel diameters, lap lengths, or Fe-grade specification is included.',
    pendingItems: ['Complete Bar Bending Schedule (BBS)', 'IS 456 & IS 13920 ductile detailing verification', 'Cover block dimensions per member']
  },
  {
    category: 'Staircase Structural Details',
    drawingRef: 'A-301 (Geometric Only)',
    status: STATUS.APPROVAL_REQUIRED,
    summary: 'Geometric flight layout fits 22 risers into 14\'-0" × 8\'-0" stairwell well.',
    pendingItems: ['Waist slab thickness calculation', 'Landing support beam & wall bearing detail', 'Main & distribution steel detailing']
  },
  {
    category: 'Parapet & Non-Structural Elements',
    drawingRef: 'Pending Verification',
    status: STATUS.PROPOSED,
    summary: '3\'-6" masonry parapet around open terrace and 5\'-0" × 5\'-0" overhead tank support stand.',
    pendingItems: ['Parapet stiffener / RCC coping band spacing', 'Overhead tank dead + live load calculation (e.g., 1,000–2,000 L)', 'Wind resistance check for WPC fins & solar array']
  }
];

export const MATERIAL_SCHEDULE = [
  { name: 'Cement', application: 'RCC, masonry mortar, plastering', spec: 'OPC 43/53 or PPC conforming to IS 269 / IS 1489 (Grade to engineer approval)', unit: 'Bag (50 kg)', qty: 'Pending verified take-off', alt: 'PPC for plaster/masonry (lower heat & cost)', status: STATUS.APPROVAL_REQUIRED },
  { name: 'Reinforcement Steel', application: 'Footings, columns, beams, slabs, stairs', spec: 'TMT bars (Grade & diameters strictly per structural engineer BBS)', unit: 'kg / MT', qty: 'Pending structural BBS', alt: 'Regional BIS-certified primary/secondary TMT (engineer approved)', status: STATUS.APPROVAL_REQUIRED },
  { name: 'Bricks / Masonry Blocks', application: 'External & internal walls, parapet', spec: 'Red clay bricks or AAC blocks (IS 1077 / IS 2185)', unit: 'Nos. / m³', qty: 'Pending verified wall take-off', alt: 'Fly-ash bricks or AAC blocks (lighter dead load & thermal insulation)', status: STATUS.PROPOSED },
  { name: 'Sand / Fine Aggregate', application: 'Concrete, brickwork mortar, plaster', spec: 'Clean river sand or graded M-Sand (IS 383 Zone II/III)', unit: 'Cu.ft / m³', qty: 'Pending verified take-off', alt: 'Washed M-Sand (consistent grading & economical)', status: STATUS.PROPOSED },
  { name: 'Coarse Aggregate', application: 'RCC structural members & PCC', spec: '20 mm & 12 mm angular crushed stone (IS 383)', unit: 'Cu.ft / m³', qty: 'Pending verified take-off', alt: 'Locally quarried certified crushed stone', status: STATUS.PROPOSED },
  { name: 'Concrete', application: 'PCC bed, footings, columns, beams, slabs', spec: 'Design mix / nominal grade strictly per structural engineer spec', unit: 'Cu.m / Cu.ft', qty: 'Pending structural drawing', alt: 'Site-batched drum mixer w/ cube testing (economical for G+2)', status: STATUS.APPROVAL_REQUIRED },
  { name: 'Waterproofing Materials', application: 'Terrace slab, toilets, kitchen, DPC', spec: 'Elastomeric acrylic / crystalline coating + brickbat coba or screed', unit: 'Sq.ft / Litre', qty: 'Approx. ~1,578 sq.ft. terrace gross + wet areas*', alt: 'Integral crystalline admixture + APP membrane in critical zones', status: STATUS.PROPOSED },
  { name: 'Plaster', application: 'Internal & external wall finishing', spec: '12 mm internal / 18–20 mm external 2-coat cement-sand plaster', unit: 'Sq.ft / Sq.m', qty: 'Pending net opening deduction', alt: 'Gypsum plaster indoors (faster, smoother, lower curing)', status: STATUS.PROPOSED },
  { name: 'Floor Tiles', application: 'Living, dining, bedrooms, lobby', spec: 'Double-charge / matte vitrified tiles (600×600 or 800×800 mm, sand beige)', unit: 'Sq.ft', qty: 'Approx. ~4,500–4,800 sq.ft. gross G+2* (verify wastage)', alt: 'Ceramic matte tiles in secondary bedrooms', status: STATUS.PROPOSED },
  { name: 'Wall Tiles', application: 'Bathrooms (up to 7\' ht) & kitchen dado', spec: 'Ceramic matte/satin wall tiles (300×600 mm, warm greige/cream)', unit: 'Sq.ft', qty: 'Pending room elevation take-off', alt: 'Standard 300×450 mm ceramic tiles', status: STATUS.PROPOSED },
  { name: 'Exterior Paint', application: 'All exterior facades, parapet, mumty', spec: 'Weather-proof silicone/elastomeric matte emulsion (Warm Ivory, Light Greige)', unit: 'Litre / Sq.ft', qty: 'Pending net exterior area take-off', alt: 'Standard acrylic exterior emulsion w/ 2 primer coats', status: STATUS.PROPOSED },
  { name: 'Interior Paint', application: 'Internal walls & ceilings', spec: 'Acrylic putty + low-VOC matte emulsion (Soft Cream, Warm Taupe accents)', unit: 'Litre / Sq.ft', qty: 'Pending net interior area take-off', alt: 'Washable distemper in utility / store areas', status: STATUS.PROPOSED },
  { name: 'Doors & Frames', application: 'Main entry, rooms, toilets, mumty', spec: 'Teak main door; laminated flush room doors; WPC/FRP wet-area doors', unit: 'Nos.', qty: 'See Door Schedule (G+2)', alt: 'Engineered wood main door + standard skin doors', status: STATUS.PROPOSED },
  { name: 'Windows & Ventilators', application: 'All exterior facades', spec: 'Powder-coated charcoal aluminium sliding frames + frosted vent louvers', unit: 'Sq.ft / Nos.', qty: 'See Window & Vent Schedule (G+2)', alt: 'Standard 2-track powder-coated aluminium vs UPVC', status: STATUS.PROPOSED },
  { name: 'Glass', application: 'Windows, balcony doors, stairwell, railings', spec: 'Clear float glass (windows), frosted (vents/stair bottom), toughened (balcony)', unit: 'Sq.ft', qty: 'Pending vendor glazing sheet', alt: 'MS grilled standard float glass in non-railing openings', status: STATUS.APPROVAL_REQUIRED },
  { name: 'Railings', application: 'Front balconies (FF/SF) & staircase', spec: 'MS powder-coated charcoal posts + toughened glass + walnut cap', unit: 'Rft', qty: 'Approx. ~24 Rft balcony + ~45 Rft stair*', alt: 'Minimalist horizontal MS bar railing (lower cost & maintenance)', status: STATUS.PROPOSED },
  { name: 'Plumbing Materials', application: 'Water supply, drainage, rainwater stacks', spec: 'CPVC hot/cold supply; SWR uPVC soil/waste & rainwater pipes (IS 13592)', unit: 'Lot / Rmt', qty: 'Pending licensed plumber BOQ', alt: 'Single cold line in secondary toilets if geysers localized', status: STATUS.APPROVAL_REQUIRED },
  { name: 'Electrical Materials', application: 'Conduits, wiring, switches, DB, earthing', spec: 'FRLS copper cables (IS 694), PVC conduits, MCB/RCCB DB, modular switches', unit: 'Lot / Points', qty: 'Pending licensed electrician BOQ', alt: 'Standard BIS modular range (economical series)', status: STATUS.APPROVAL_REQUIRED }
];

export const ELECTRICAL_POINTS = [
  { room: 'Veranda & Porch', lights: '2 recessed LED + 2 wall sconces', fans: '1 (optional)', sockets: '1 weatherproof 6A', ac: '—', switchboard: 'Inside main entry (SB-01)' },
  { room: 'Living Hall', lights: '4 recessed LED + 1 cove strip', fans: '1 ceiling fan', sockets: '4 (TV/sofa 6A/16A)', ac: '1 split AC point', switchboard: 'Near entry (SB-02)' },
  { room: 'Dining Hall', lights: '4 recessed LED + 1 pendant', fans: '2 ceiling fans', sockets: '3 (fridge/misc)', ac: '1 optional AC', switchboard: 'Central column (SB-03)' },
  { room: 'Kitchen', lights: '2 ceiling LED + under-cabinet strip', fans: '1 exhaust fan', sockets: '2×16A (hob/oven) + 2×6A', ac: '—', switchboard: 'Near door (SB-04)' },
  { room: 'Bedrooms (each)', lights: '2–3 LED + 2 bedside points', fans: '1 ceiling fan', sockets: '3×6A + 1 USB', ac: '1 split AC point', switchboard: 'Door & bedside (SB-B*)' },
  { room: 'Toilets (each)', lights: '1 mirror + 1 ceiling LED', fans: '1 exhaust fan', sockets: '1×16A geyser + 1×6A', ac: '—', switchboard: 'Outside door (SB-T*)' },
  { room: 'Staircase', lights: '2-way landing sconces + step LEDs', fans: '—', sockets: '1 maintenance 6A', ac: '—', switchboard: '2-way bottom & top' },
  { room: 'Main DB & Earthing', lights: 'Proposed near Veranda / Dining wall', fans: '—', sockets: 'Dedicated inverter line', ac: 'MCB/RCCB protection', switchboard: 'Verify load & dual earth pits' }
];

export const PLUMBING_SYSTEMS = [
  { system: 'Water Supply', scope: 'Overhead tank down-take to Kitchen & 3 stacked Toilet zones per floor', spec: 'CPVC hot/cold piping (Proposed); sizes per hydraulic calc.', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Bathroom Plumbing (West Stack)', scope: 'Attached Toilet + Common Toilet stacked vertically (GF/FF/SF)', spec: 'Concealed diverter/mixer, EWC/IWC traps, floor drains', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Bathroom Plumbing (East & Rear)', scope: 'Guest Toilet (East) + Rear Toilet beside Kitchen stacked vertically', spec: 'Dedicated vertical SWR shaft / duct recommended', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Kitchen Plumbing', scope: 'Sink inlet, RO point, concealed grease trap before main waste line', spec: 'Single/double bowl sink drain with bottle trap', status: STATUS.PROPOSED },
  { system: 'Soil & Wastewater Pipes', scope: 'Separate 110 mm soil stack & 75 mm greywater stack (conceptual)', spec: 'uPVC SWR Type B pipes; vent cowl above parapet', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Drainage & Inspection Chambers', scope: 'Perimeter plinth slope → inspection chambers → sewer/septic tank', spec: 'Invert levels & municipal tie-in pending site survey', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Rainwater Management', scope: 'Terrace slope to 3–4 vertical rainwater downpipes → RWH pit', spec: 'Check local municipal rainwater harvesting mandate', status: STATUS.APPROVAL_REQUIRED },
  { system: 'Overhead Water Tank', scope: 'Conceptual SW terrace stand (5\'-0" × 5\'-0") away from front elevation', spec: 'Capacity & slab load require structural verification', status: STATUS.APPROVAL_REQUIRED }
];

export const INITIAL_BOQ_ITEMS = [
  { id: 'BOQ-01', category: 'Excavation', desc: 'Earthwork excavation for foundation & trenches (depth pending SBC)', qty: '', unit: 'cu.m', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-02', category: 'Foundation', desc: 'PCC bed & RCC footings (pending structural & soil report)', qty: '', unit: 'cu.m', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-03', category: 'Concrete', desc: 'RCC work — plinth beams, columns, beams, slabs, stair waist', qty: '', unit: 'cu.m', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-04', category: 'Steel', desc: 'TMT reinforcement steel incl. cutting, bending & binding (per BBS)', qty: '', unit: 'kg', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-05', category: 'Brickwork', desc: 'External (10" requested*) & internal (5" requested*) masonry', qty: '', unit: 'cu.m', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-06', category: 'Plaster', desc: 'Internal (12 mm) & external (18–20 mm 2-coat) cement plaster', qty: '', unit: 'sq.ft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-07', category: 'Flooring', desc: 'Vitrified / matte tile flooring (gross G+2 ≈ 5,024 sq.ft. plinth ref.; deduct walls*)', qty: '', unit: 'sq.ft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-08', category: 'Tiles', desc: 'Bathroom wall tiles (up to 7\' ht) & kitchen dado tiles', qty: '', unit: 'sq.ft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-09', category: 'Painting', desc: 'Interior putty/emulsion & exterior weatherproof emulsion', qty: '', unit: 'sq.ft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-10', category: 'Doors', desc: 'Main teak door, balcony sliders, room & wet-area doors (see schedule)', qty: '', unit: 'nos', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-11', category: 'Windows', desc: 'Powder-coated aluminium windows, stairwell glazing & ventilators', qty: '', unit: 'sq.ft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-12', category: 'Electrical', desc: 'Concealed conduits, FRLS wiring, switches, DB, earthing (turnkey/point)', qty: '', unit: 'LS', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-13', category: 'Plumbing', desc: 'CPVC supply, SWR stacks, sanitaryware, chambers & RWH', qty: '', unit: 'LS', rate: '', status: STATUS.APPROVAL_REQUIRED },
  { id: 'BOQ-14', category: 'Railing', desc: 'Balcony toughened glass/MS railing (~24 Rft*) & stair handrail (~45 Rft*)', qty: '', unit: 'Rft', rate: '', status: STATUS.PROPOSED },
  { id: 'BOQ-15', category: 'Finishing', desc: 'WPC fins, sandstone piers, sconces, waterproofing, granite steps & terrace finish', qty: '', unit: 'LS', rate: '', status: STATUS.PROPOSED }
];

export const INITIAL_VERIFICATION_CHECKLIST = [
  { id: 'CHK-01', item: 'Site survey & plot boundary verification', discipline: 'Survey', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-02', item: 'Soil investigation & SBC report', discipline: 'Geotechnical', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-03', item: 'Foundation type, depth & footing design', discipline: 'Structural', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-04', item: 'Full structural calculations (G+2 + Mumty)', discipline: 'Structural', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-05', item: 'Column & beam sizing / reinforcement BBS', discipline: 'Structural', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-06', item: 'RCC slab & cantilever balcony design', discipline: 'Structural', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-07', item: 'Staircase waist slab, landing & headroom', discipline: 'Structural / Arch.', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-08', item: 'Wall thicknesses (incl. East Toilet niche) & lintels', discipline: 'Architectural', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-09', item: 'Electrical safety, load schedule & earthing', discipline: 'Electrical', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-10', item: 'Plumbing stack routing, venting & fixtures', discipline: 'Plumbing', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-11', item: 'Terrace, wet-area & plinth waterproofing', discipline: 'Construction', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-12', item: 'Surface drainage, sewer / septic & RWH pit', discipline: 'Civil / MEP', status: 'Pending', reviewer: '', date: '', remarks: '' },
  { id: 'CHK-13', item: 'Local municipal setbacks, FAR/FSI & bylaws', discipline: 'Regulatory', status: 'Pending', reviewer: '', date: '', remarks: '' }
];

export { formatFeetInches, ftToMm };
