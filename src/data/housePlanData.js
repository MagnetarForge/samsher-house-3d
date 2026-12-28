/**
 * Samsher Residence — Single Source of Truth (G+2, 38'-0" × 45'-0")
 *
 * Coordinate System (Plan Space, feet):
 *   x: 0.0 (West / Staircase edge)  -> 38.0 (East / Guest Bedroom edge)
 *   y: 0.0 (North / Front entrance) -> 45.0 (South / Rear edge)
 *
 * Three.js World Mapping (Y-up, right-handed):
 *   worldX = x - 19.0   (-19 = West/Left when facing Front, +19 = East/Right)
 *   worldZ = 22.5 - y   (+22.5 = North/Front facing road, -22.5 = South/Rear)
 *   worldY = elevation in feet (0.0 = Road / Ground Level)
 */

export const PROJECT_INFO = {
  name: 'Samsher Residence',
  tagline: 'Modern Minimalist G+2 Residential Concept',
  subtitle: 'Warm Contemporary · Natural Indian Residential Architecture',
  revision: 'Rev. 02',
  revisionDate: 'December 2026',
  projectCode: 'SR-G2-3845',
  baseRecordRef: 'Base Ground Floor Architectural Plan (Rev. 01, 38\'-0" × 45\'-0")',
  baseRecordNote:
    'Ground floor room geometry, column grid markers, staircase bay, and exterior opening locations are derived from the base architectural floor plan (Rev. 01). Confirm whether any subsequent drawing revision exists before site execution.',
  orientationNote:
    'Elevations and 3D model match the base plan as drawn (looking from the front entry edge: Staircase on Left / WEST, Guest Bedroom on Right / EAST). Note that the compass labels on the base plan place NORTH at the bottom (entry side) and WEST on the left, which is mirrored relative to standard map convention. Verify true magnetic/site north on the plot survey before construction.',
  width: 38.0,
  depth: 45.0,
  plinthAreaSqFt: 1710, // 38 × 45
  netBuiltUpGF: 1664, // deducting 10'-4" × 4'-6" open front recess
  netBuiltUpFF: 1680, // recessed balcony included as covered area
  netBuiltUpSF: 1680,
  mumtyAreaSqFt: 132, // approx 15'-8" × 8'-5"
  totalFloors: 'G + 2 + Mumty',
  orientation: 'North-Facing (Front Entry)',
  budgetTier: 'Economical / Practical Indian Residential',
  unitsNote: 'Feet & Inches (Primary) · Millimetres (Secondary)',
  clientNotice:
    'Architectural concept presentation illustrating spatial proportions, exterior aesthetics, and coordinated interior styling. Final construction drawings and structural design must be issued by qualified professionals after site verification.',
  disclaimer:
    'PRELIMINARY ARCHITECTURAL & ENGINEERING REFERENCE — NOT FOR CONSTRUCTION EXECUTION. Upper-floor layouts (FF & SF), nominal wall thicknesses, slab thicknesses, structural member sizes, reinforcement, footings, MEP routing, drainage, and municipal setbacks are preliminary assumptions and require review, calculation, and sign-off by a licensed architect and structural engineer prior to execution.'
};

export const LEVELS = {
  gl: 0.0,
  plinth: 2.5,          // +2'-6" above GL (4 entrance steps)
  floorHeight: 10.5,    // 10'-6" FFL to FFL (economical standard)
  slabThickness: 0.5,   // 6" RCC slab (assumed nominal)
  gfFFL: 2.5,           // +2'-6"
  ffFFL: 13.0,          // +13'-0"
  sfFFL: 23.5,          // +23'-6"
  terraceTop: 34.0,     // +34'-0"
  parapetHeight: 3.5,   // 3'-6" masonry parapet
  parapetTop: 37.5,     // +37'-6"
  mumtyHeight: 8.0,     // 8'-0" headroom above terrace slab
  mumtyTop: 42.0,       // +42'-0" (max total height 42'-6" with coping ≈ 12.95 m)
  extWallThick: 10 / 12, // 10" requested exterior wall thickness (visualization assumption)
  extWallDrawnInches: 10,
  intWallThick: 5 / 12,  // 5" requested internal partition wall thickness (visualization assumption)
  balconyProj: 1.5,     // 1'-6" modest economical cantilever projection beyond y=0
  verandaRecess: 4.5,   // 4'-6" recess behind outer North wall line
  chajjaProj: 1.5       // 1'-6" rain sunshade overhang
};

// Standard vertical datum heights relative to each floor's FFL
export const OPENINGS_DATUM = {
  windowSill: 3.0,
  livingSill: 2.5,
  kitchenSill: 3.5,
  ventSill: 5.5,
  lintel: 7.0,         // Unified lintel alignment datum across openings
  mainDoorHeight: 7.5,
  balconyDoorHeight: 7.0,
  roomDoorHeight: 7.0,
  toiletDoorHeight: 7.0
};

/**
 * Preliminary structural column grid locations recorded from the base floor plan.
 * NOT APPROVED STRUCTURAL MEMBERS — subject to structural engineer design.
 * Coordinates in plan space (ft): { id, x1, x2, y1, y2, type }
 */
export const COLUMNS = [
  // Grid Row 1 (Front / North, y ~ 0)
  { id: 'C1', grid: 'A-1', x1: 0.0, x2: 1.25, y1: 0.0, y2: 0.84, type: 'red' },
  { id: 'C2', grid: 'B-1', x1: 14.83, x2: 15.67, y1: 0.0, y2: 1.25, type: 'red' },
  { id: 'C3', grid: 'C-1', x1: 25.99, x2: 26.83, y1: 0.0, y2: 1.25, type: 'red' },
  { id: 'C4', grid: 'D-1', x1: 37.16, x2: 38.0, y1: 0.0, y2: 1.25, type: 'red' },
  // Grid Row 2 (y ~ 8.84)
  { id: 'C5', grid: 'A-2', x1: 0.0, x2: 1.25, y1: 8.84, y2: 9.66, type: 'red' },
  { id: 'C6', grid: 'B-2', x1: 14.42, x2: 15.67, y1: 8.84, y2: 9.66, type: 'red' },
  { id: 'C7', grid: 'C-2', x1: 25.99, x2: 26.83, y1: 8.84, y2: 9.66, type: 'blue' },
  { id: 'C8', grid: 'D-2', x1: 37.16, x2: 38.0, y1: 8.84, y2: 9.66, type: 'blue' },
  // Grid Row 3 (y ~ 17.0)
  { id: 'C9', grid: 'C-3', x1: 25.99, x2: 26.83, y1: 17.0, y2: 18.24, type: 'red' },
  { id: 'C10', grid: 'D-3', x1: 37.16, x2: 38.0, y1: 17.0, y2: 18.24, type: 'red' },
  // Grid Row 4 (y ~ 19.6)
  { id: 'C11', grid: 'A-4', x1: 0.0, x2: 1.25, y1: 19.59, y2: 20.42, type: 'red' },
  { id: 'C12', grid: 'B-4', x1: 10.5, x2: 11.74, y1: 19.59, y2: 20.42, type: 'red' },
  // Grid Row 5 (y ~ 29.83)
  { id: 'C13', grid: 'A-5', x1: 0.0, x2: 0.83, y1: 29.83, y2: 31.09, type: 'red' },
  { id: 'C14', grid: 'B-5', x1: 10.5, x2: 11.74, y1: 29.83, y2: 30.67, type: 'red' },
  { id: 'C15', grid: 'C-5', x1: 25.99, x2: 27.25, y1: 29.83, y2: 30.67, type: 'red' },
  { id: 'C16', grid: 'D-5', x1: 37.16, x2: 38.0, y1: 29.83, y2: 31.09, type: 'red' },
  // Grid Row 6 (Rear / South, y ~ 45)
  { id: 'C17', grid: 'A-6', x1: 0.0, x2: 0.83, y1: 43.76, y2: 45.0, type: 'red' },
  { id: 'C18', grid: 'B-6', x1: 10.5, x2: 11.74, y1: 44.17, y2: 45.0, type: 'red' },
  { id: 'C19', grid: 'C-6', x1: 25.99, x2: 27.25, y1: 44.17, y2: 45.0, type: 'red' },
  { id: 'C20', grid: 'D-6', x1: 37.16, x2: 38.0, y1: 43.76, y2: 45.0, type: 'red' }
];

/**
 * Facade Openings — Shared by BOTH Three.js 3D Geometry AND 2D SVG Plans/Elevations.
 * Opening tags (`tag`) link directly to the Door, Window & Ventilator Schedule.
 */
export const FACADE_OPENINGS = {
  // NORTH / FRONT (y = 0, span x: 0 -> 38)
  north: [
    {
      id: 'n-stair',
      tag: 'SW1',
      label: 'Staircase Feature Window',
      room: 'Staircase',
      kind: 'stairwell',
      x1: 3.83,
      x2: 11.49,
      sill: 3.0,
      head: 8.5,
      verified: true
    },
    {
      id: 'n-guest',
      tag: 'W1',
      label: 'Guest Bedroom Front Window',
      room: 'Guest Bedroom / Study',
      kind: 'window',
      x1: 29.69,
      x2: 34.69,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    }
  ],
  // SOUTH / REAR (y = 45, span x: 0 -> 38)
  south: [
    {
      id: 's-bed1',
      tag: 'W1',
      label: 'Bedroom-1 Rear Window',
      room: 'Bedroom-1 / 3 / 5',
      kind: 'window',
      x1: 3.37,
      x2: 8.37,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    },
    {
      id: 's-kitchen',
      tag: 'W3',
      label: 'Kitchen Rear Window',
      room: 'Kitchen / Pantry',
      kind: 'window',
      x1: 17.03,
      x2: 20.04,
      sill: OPENINGS_DATUM.kitchenSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    },
    {
      id: 's-toilet',
      tag: 'V1',
      label: 'Rear Toilet Ventilator',
      room: 'Toilet (Rear)',
      kind: 'vent',
      x1: 22.82,
      x2: 24.90,
      sill: OPENINGS_DATUM.ventSill,
      head: OPENINGS_DATUM.lintel,
      chajja: true,
      verified: true
    },
    {
      id: 's-bed2',
      tag: 'W1',
      label: 'Bedroom-2 Rear Window',
      room: 'Bedroom-2 / 4 / 6',
      kind: 'window',
      x1: 29.38,
      x2: 34.38,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    }
  ],
  // WEST / LEFT (x = 0, span y: 0 -> 45)
  west: [
    {
      id: 'w-stair1',
      tag: 'SW2',
      label: 'Stair Side Window 1',
      room: 'Staircase (Lower Flight)',
      kind: 'stairwindow',
      y1: 1.33,
      y2: 3.92,
      sill: 2.0,
      head: 7.0,
      chajja: false,
      verified: true
    },
    {
      id: 'w-stair2',
      tag: 'SW3',
      label: 'Stair Side Window 2',
      room: 'Staircase (Upper Flight)',
      kind: 'stairwindow',
      y1: 5.75,
      y2: 8.34,
      sill: 4.5,
      head: 9.0,
      chajja: false,
      verified: true
    },
    {
      id: 'w-parents',
      tag: 'W1',
      label: 'Parents / Master Bedroom Window',
      room: 'Parents / Master Bedroom',
      kind: 'window',
      y1: 12.12,
      y2: 17.12,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    },
    {
      id: 'w-toilet1',
      tag: 'V2',
      label: 'Attached Toilet Ventilator',
      room: 'Attached Toilet',
      kind: 'vent',
      y1: 21.78,
      y2: 23.78,
      sill: OPENINGS_DATUM.ventSill,
      head: OPENINGS_DATUM.lintel,
      chajja: true,
      verified: true
    },
    {
      id: 'w-toilet2',
      tag: 'V2',
      label: 'Common Toilet Ventilator',
      room: 'Common Toilet',
      kind: 'vent',
      y1: 26.69,
      y2: 28.70,
      sill: OPENINGS_DATUM.ventSill,
      head: OPENINGS_DATUM.lintel,
      chajja: true,
      verified: true
    },
    {
      id: 'w-bed1',
      tag: 'W1',
      label: 'Bedroom-1 Side Window',
      room: 'Bedroom-1 / 3 / 5',
      kind: 'window',
      y1: 34.71,
      y2: 39.71,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    }
  ],
  // EAST / RIGHT (x = 38, span y: 0 -> 45)
  east: [
    {
      id: 'e-guest',
      tag: 'W2',
      label: 'Guest Bedroom Side Window',
      room: 'Guest Bedroom / Study',
      kind: 'window',
      y1: 4.83,
      y2: 8.83,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    },
    {
      id: 'e-toilet',
      tag: 'V2',
      label: 'Guest Toilet Ventilator',
      room: 'Guest Toilet',
      kind: 'vent',
      y1: 14.25,
      y2: 16.25,
      sill: OPENINGS_DATUM.ventSill,
      head: OPENINGS_DATUM.lintel,
      chajja: true,
      verified: true
    },
    {
      id: 'e-living',
      tag: 'W4',
      label: 'Living Hall Wide Window',
      room: 'Living / Drawing Hall',
      kind: 'window',
      y1: 21.04,
      y2: 27.04,
      sill: OPENINGS_DATUM.livingSill,
      head: OPENINGS_DATUM.lintel,
      panes: 3,
      chajja: true,
      verified: true
    },
    {
      id: 'e-bed2',
      tag: 'W1',
      label: 'Bedroom-2 Side Window',
      room: 'Bedroom-2 / 4 / 6',
      kind: 'window',
      y1: 34.82,
      y2: 39.83,
      sill: OPENINGS_DATUM.windowSill,
      head: OPENINGS_DATUM.lintel,
      panes: 2,
      chajja: true,
      verified: true
    }
  ]
};

/**
 * Ground Floor Interior Walls (Plan Coordinates, feet) — Base Plan Rev. 01
 */
export const GROUND_INTERIOR_WALLS = [
  { id: 'IW-01', x1: 0.83, y1: 9.05, x2: 15.24, y2: 9.05, thick: 5 / 12, label: 'Staircase / Parents Bed partition' },
  // IW-02 is intentionally split to create a clear, door-free passage
  // from the veranda into the staircase lobby (3'-6" clear opening).
  { id: 'IW-02A', x1: 15.45, y1: 0.84, x2: 15.45, y2: 3.25, thick: 5 / 12, label: 'Staircase / Veranda East wall — front return' },
  { id: 'IW-02B', x1: 15.45, y1: 6.75, x2: 15.45, y2: 18.24, thick: 5 / 12, label: 'Staircase / Veranda East wall — rear return' },
  { id: 'IW-03', x1: 15.67, y1: 4.70, x2: 17.83, y2: 4.70, thick: 5 / 12, label: 'Recessed Entry Wall (West wing)' },
  { id: 'IW-04', x1: 23.83, y1: 4.70, x2: 25.99, y2: 4.70, thick: 5 / 12, label: 'Recessed Entry Wall (East wing)' },
  { id: 'IW-05', x1: 26.20, y1: 0.84, x2: 26.20, y2: 13.99, thick: 5 / 12, label: 'Veranda / Guest Bedroom wall' },
  { id: 'IW-06', x1: 15.67, y1: 18.03, x2: 17.83, y2: 18.03, thick: 5 / 12, label: 'Veranda / Dining Wall (West wing)' },
  { id: 'IW-07', x1: 23.83, y1: 18.03, x2: 25.99, y2: 18.03, thick: 5 / 12, label: 'Veranda / Dining Wall (East wing)' },
  { id: 'IW-08', x1: 30.08, y1: 13.03, x2: 37.16, y2: 13.03, thick: 5 / 12, label: 'Guest Toilet North wet wall' },
  { id: 'IW-09', x1: 30.08, y1: 18.03, x2: 37.16, y2: 18.03, thick: 5 / 12, label: 'Guest Toilet South wet wall' },
  { id: 'IW-10', x1: 30.28, y1: 15.75, x2: 30.28, y2: 18.03, thick: 5 / 12, label: 'Guest Toilet West wall (door gap)' },
  { id: 'IW-11', x1: 0.83, y1: 20.21, x2: 4.33, y2: 20.21, thick: 5 / 12, label: 'Parents Bed / Toilet wall (West)' },
  { id: 'IW-12', x1: 6.83, y1: 20.21, x2: 11.74, y2: 20.21, thick: 5 / 12, label: 'Parents Bed / Toilet wall (East)' },
  { id: 'IW-13', x1: 0.83, y1: 25.12, x2: 10.04, y2: 25.12, thick: 5 / 12, label: 'Attached / Common Toilet divider' },
  { id: 'IW-14', x1: 10.04, y1: 20.21, x2: 10.04, y2: 26.92, thick: 5 / 12, label: 'West Toilet block East wall' },
  { id: 'IW-15', x1: 0.83, y1: 30.04, x2: 11.74, y2: 30.04, thick: 5 / 12, label: 'Mid divider — Bed-1 / Toilet' },
  { id: 'IW-16', x1: 26.83, y1: 30.04, x2: 37.16, y2: 30.04, thick: 5 / 12, label: 'Mid divider — Living / Bed-2' },
  { id: 'IW-17', x1: 11.53, y1: 34.46, x2: 13.75, y2: 34.46, thick: 5 / 12, label: 'Kitchen front wall (West)' },
  { id: 'IW-18', x1: 16.75, y1: 34.46, x2: 26.41, y2: 34.46, thick: 5 / 12, label: 'Kitchen & Rear Toilet front wall' },
  { id: 'IW-19', x1: 11.53, y1: 34.26, x2: 11.53, y2: 44.17, thick: 5 / 12, label: 'Bedroom-1 / Kitchen partition' },
  { id: 'IW-20', x1: 21.29, y1: 34.67, x2: 21.29, y2: 44.17, thick: 5 / 12, label: 'Kitchen / Rear Toilet wet wall' },
  { id: 'IW-21', x1: 26.20, y1: 34.46, x2: 26.20, y2: 38.17, thick: 5 / 12, label: 'Rear Toilet / Bed-2 wall (North)' },
  { id: 'IW-22', x1: 26.20, y1: 40.67, x2: 26.20, y2: 44.17, thick: 5 / 12, label: 'Rear Toilet / Bed-2 wall (South)' },
  { id: 'CTR-01', x1: 16.75, y1: 42.17, x2: 19.08, y2: 42.17, thick: 0.25, height: 2.8, isCounter: true, label: 'Kitchen counter ledge' }
];

/**
 * Architectural Room Data — Ground, First, Second Floors & Roof Plan
 */
export const FLOOR_PLANS = {
  ground: {
    id: 'ground',
    drawingNo: 'A-101',
    label: 'Ground Floor Plan',
    status: 'AVAILABLE — Base Architectural Plan (Rev. 01)',
    statusType: 'verified',
    areaLabel: "1,710 sq.ft. plinth · ~1,664 sq.ft. net covered (38'-0\" × 45'-0\")",
    rooms: [
      { name: 'BEDROOM-1', dim: '10\'-6" × 13\'-11"', x: 0.83, y: 30.26, w: 10.7, h: 13.91, cat: 'bed' },
      { name: 'KITCHEN', dim: '9\'-9" × 9\'-6"', x: 11.53, y: 34.67, w: 9.76, h: 9.5, cat: 'kitchen' },
      { name: 'TOILET', dim: '4\'-6" × 9\'-6"', x: 21.29, y: 34.67, w: 4.91, h: 9.5, cat: 'bath' },
      { name: 'BEDROOM-2', dim: '10\'-9" × 13\'-11"', x: 26.2, y: 30.26, w: 10.96, h: 13.91, cat: 'bed' },
      { name: 'COMMON TOILET', dim: '9\'-0" × 4\'-6"', x: 0.83, y: 25.12, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'ATTACHED TOILET', dim: '9\'-0" × 4\'-6"', x: 0.83, y: 20.21, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'DINING HALL', dim: '14\'-3" × 16\'-0"', x: 11.74, y: 18.24, w: 14.46, h: 16.0, cat: 'living' },
      { name: 'LIVING HALL', dim: '11\'-2" × 12\'-0"', x: 26.2, y: 18.24, w: 10.96, h: 11.8, cat: 'living' },
      { name: 'PARENTS BEDROOM', dim: '14\'-5" × 10\'-9"', x: 0.83, y: 9.25, w: 14.41, h: 10.75, cat: 'bed' },
      { name: 'TOILET (GUEST)', dim: '7\'-1" × 4\'-7"', x: 30.08, y: 13.24, w: 7.08, h: 4.59, cat: 'bath' },
      { name: 'GUEST BEDROOM', dim: '10\'-9" × 12\'-0"', x: 26.2, y: 0.84, w: 10.96, h: 12.19, cat: 'bed' },
      { name: 'STAIRCASE', dim: '14\'-0" × 8\'-0"', x: 0.83, y: 0.84, w: 14.41, h: 8.0, cat: 'stair' },
      { name: 'VERANDA', dim: '10\'-4" × 12\'-11"', x: 15.67, y: 4.7, w: 10.32, h: 13.33, cat: 'entry' },
      { name: 'RECESS PORCH', dim: '10\'-4" × 4\'-6"', x: 15.67, y: 0.0, w: 10.32, h: 4.7, cat: 'porch' }
    ]
  },
  first: {
    id: 'first',
    drawingNo: 'A-102',
    label: 'First Floor Plan',
    status: 'PROPOSED PRELIMINARY — Pending Approval',
    statusType: 'proposed',
    areaLabel: 'Approx. 1,680 sq.ft. covered (aligned to GF column grid)',
    rooms: [
      { name: 'BEDROOM-3', dim: '10\'-6" × 13\'-11"*', x: 0.83, y: 30.26, w: 10.7, h: 13.91, cat: 'bed' },
      { name: 'KITCHEN / PANTRY', dim: '9\'-9" × 9\'-6"*', x: 11.53, y: 34.67, w: 9.76, h: 9.5, cat: 'kitchen' },
      { name: 'TOILET', dim: '4\'-6" × 9\'-6"*', x: 21.29, y: 34.67, w: 4.91, h: 9.5, cat: 'bath' },
      { name: 'BEDROOM-4', dim: '10\'-9" × 13\'-11"*', x: 26.2, y: 30.26, w: 10.96, h: 13.91, cat: 'bed' },
      { name: 'COMMON TOILET', dim: '9\'-0" × 4\'-6"*', x: 0.83, y: 25.12, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'ATTACHED TOILET', dim: '9\'-0" × 4\'-6"*', x: 0.83, y: 20.21, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'FAMILY LOUNGE', dim: '14\'-3" × 16\'-0"*', x: 11.74, y: 18.24, w: 14.46, h: 16.0, cat: 'living' },
      { name: 'LIVING HALL', dim: '11\'-2" × 12\'-0"*', x: 26.2, y: 18.24, w: 10.96, h: 11.8, cat: 'living' },
      { name: 'MASTER BEDROOM', dim: '14\'-5" × 10\'-9"*', x: 0.83, y: 9.25, w: 14.41, h: 10.75, cat: 'bed' },
      { name: 'TOILET (GUEST)', dim: '7\'-1" × 4\'-7"*', x: 30.08, y: 13.24, w: 7.08, h: 4.59, cat: 'bath' },
      { name: 'STUDY / BEDROOM', dim: '10\'-9" × 12\'-0"*', x: 26.2, y: 0.84, w: 10.96, h: 12.19, cat: 'bed' },
      { name: 'STAIRCASE', dim: '14\'-0" × 8\'-0"', x: 0.83, y: 0.84, w: 14.41, h: 8.0, cat: 'stair' },
      { name: 'SIT-OUT / LOBBY', dim: '10\'-4" × 12\'-11"*', x: 15.67, y: 4.7, w: 10.32, h: 13.33, cat: 'entry' },
      { name: 'FRONT BALCONY', dim: '10\'-4" × 6\'-0"*', x: 15.67, y: -1.5, w: 10.32, h: 6.2, cat: 'balcony' }
    ]
  },
  second: {
    id: 'second',
    drawingNo: 'A-103',
    label: 'Second Floor Plan',
    status: 'PROPOSED PRELIMINARY — Pending Approval',
    statusType: 'proposed',
    areaLabel: 'Approx. 1,680 sq.ft. covered (aligned to GF & FF grid)',
    rooms: [
      { name: 'BEDROOM-5', dim: '10\'-6" × 13\'-11"*', x: 0.83, y: 30.26, w: 10.7, h: 13.91, cat: 'bed' },
      { name: 'KITCHEN / UTILITY', dim: '9\'-9" × 9\'-6"*', x: 11.53, y: 34.67, w: 9.76, h: 9.5, cat: 'kitchen' },
      { name: 'TOILET', dim: '4\'-6" × 9\'-6"*', x: 21.29, y: 34.67, w: 4.91, h: 9.5, cat: 'bath' },
      { name: 'BEDROOM-6', dim: '10\'-9" × 13\'-11"*', x: 26.2, y: 30.26, w: 10.96, h: 13.91, cat: 'bed' },
      { name: 'COMMON TOILET', dim: '9\'-0" × 4\'-6"*', x: 0.83, y: 25.12, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'ATTACHED TOILET', dim: '9\'-0" × 4\'-6"*', x: 0.83, y: 20.21, w: 9.2, h: 4.7, cat: 'bath' },
      { name: 'MULTI-PURPOSE HALL', dim: '14\'-3" × 16\'-0"*', x: 11.74, y: 18.24, w: 14.46, h: 16.0, cat: 'living' },
      { name: 'DRAWING HALL', dim: '11\'-2" × 12\'-0"*', x: 26.2, y: 18.24, w: 10.96, h: 11.8, cat: 'living' },
      { name: 'BEDROOM-7', dim: '14\'-5" × 10\'-9"*', x: 0.83, y: 9.25, w: 14.41, h: 10.75, cat: 'bed' },
      { name: 'TOILET (GUEST)', dim: '7\'-1" × 4\'-7"*', x: 30.08, y: 13.24, w: 7.08, h: 4.59, cat: 'bath' },
      { name: 'HOME OFFICE / BED', dim: '10\'-9" × 12\'-0"*', x: 26.2, y: 0.84, w: 10.96, h: 12.19, cat: 'bed' },
      { name: 'STAIRCASE (UP)', dim: '14\'-0" × 8\'-0"', x: 0.83, y: 0.84, w: 14.41, h: 8.0, cat: 'stair' },
      { name: 'UPPER LOBBY', dim: '10\'-4" × 12\'-11"*', x: 15.67, y: 4.7, w: 10.32, h: 13.33, cat: 'entry' },
      { name: 'FRONT BALCONY', dim: '10\'-4" × 6\'-0"*', x: 15.67, y: -1.5, w: 10.32, h: 6.2, cat: 'balcony' }
    ]
  },
  roof: {
    id: 'roof',
    drawingNo: 'A-104',
    label: 'Roof / Terrace Plan',
    status: 'PROPOSED PRELIMINARY — Pending Approval',
    statusType: 'proposed',
    areaLabel: "Approx. 1,578 sq.ft. open terrace + ~132 sq.ft. stair mumty (FFL +34'-0\")",
    rooms: [
      { name: 'OPEN TERRACE', dim: 'Slope to rainwater outlets*', x: 0.6, y: 9.2, w: 36.8, h: 35.2, cat: 'terrace' },
      { name: 'STAIR MUMTY (ROOF)', dim: '15\'-8" × 9\'-2"*', x: 0.0, y: 0.0, w: 15.67, h: 9.2, cat: 'stair' },
      { name: 'FRONT CANOPY OVERHANG', dim: '10\'-4" × 1\'-6"*', x: 15.67, y: -1.5, w: 10.32, h: 1.5, cat: 'balcony' },
      { name: 'OVERHEAD TANK STAND', dim: '5\'-0" × 5\'-0" (Concept)', x: 2.0, y: 38.0, w: 5.0, h: 5.0, cat: 'utility' },
      { name: 'SOLAR PV RACK (3-PANEL)', dim: 'Concept Zone (Verify Load)', x: 23.2, y: 33.25, w: 12.0, h: 5.5, cat: 'solar' }
    ]
  }
};

export const MATERIALS_PALETTE_ORIGINAL = [
  { name: 'Warm Ivory Exterior Emulsion', code: '#EBE5D8', role: 'Primary exterior walls', group: 'Primary', cost: 'Economical' },
  { name: 'Soft Warm Greige Texture', code: '#ADA69C', role: 'Staircase tower box, slab bands & chajjas', group: 'Primary', cost: 'Economical' },
  { name: 'Split-Face Slate Plinth Stone', code: '#5E6063', role: 'Ground plinth band (+0\' to +2\'-6")', group: 'Accent', cost: 'Low (limited area)' },
  { name: 'Warm Dholpur / Sandstone', code: '#C4AE90', role: 'Entrance flanking piers', group: 'Accent', cost: 'Moderate' },
  { name: 'Teak WPC Fluted Soffit', code: '#9A6B43', role: 'Veranda & balcony ceilings', group: 'Accent', cost: 'Moderate' },
  { name: 'Matte Charcoal Aluminium', code: '#2B2F36', role: 'Window frames, grills & railing posts', group: 'Accent', cost: 'Standard' }
];

export const MATERIALS_PALETTE_MODERN = [
  { name: 'Warm Ivory', code: '#EFEAE0', role: 'Primary massing & upper floor wall planes (heat-reflective matte emulsion)', group: 'Primary', cost: 'Economical' },
  { name: 'Soft Cream', code: '#F5F0E6', role: 'Interior walls, soffit reveals & parapet upper cap fascia', group: 'Primary', cost: 'Economical' },
  { name: 'Sand Beige', code: '#D8CCB8', role: 'Natural sandstone entrance piers & recessed porch backing', group: 'Primary', cost: 'Moderate (limited area)' },
  { name: 'Light Greige', code: '#B8B1A6', role: 'Staircase tower frame, horizontal slab bands & rain canopies', group: 'Primary', cost: 'Economical' },
  { name: 'Muted Sage Green', code: '#6E8272', role: 'Subtle balcony feature band, recessed niche & interior accent walls', group: 'Accent', cost: 'Economical' },
  { name: 'Natural Walnut Wood', code: '#6E472B', role: 'Vertical façade fins, fluted soffit slats, door & interior millwork', group: 'Accent', cost: 'Moderate (WPC/laminate)' },
  { name: 'Charcoal Grey', code: '#2B2F35', role: 'Slim window frames, canopy drip fascia, railings & sconce housings', group: 'Accent', cost: 'Standard' },
  { name: 'Earthy Terracotta', code: '#B56B4E', role: 'Tasteful courtyard & balcony planter troughs (warm natural accent)', group: 'Accent', cost: 'Low' }
];

export const MATERIALS_PALETTE = MATERIALS_PALETTE_MODERN;

export const INTERIOR_STYLING_GUIDE = [
  {
    room: 'Living Room',
    summary: 'Neutral beige L-shaped sofa paired with a natural walnut coffee table and a minimalist TV console framed against a muted sage-green accent wall.',
    palette: ['#F5F0E6', '#6E8272', '#6E472B', '#D8CCB8'],
    features: ['Vitrified sand-beige floor tiles (matte)', 'Subtle perimeter tray ceiling with warm LED coves', 'Unobstructed east 3-pane window daylight']
  },
  {
    room: 'Dining Area',
    summary: 'Spacious central 14\'-3" × 16\'-0" family dining hall anchored by a 6-seater walnut dining table, cream upholstered chairs, and warm pendant drop lighting.',
    palette: ['#EFEAE0', '#6E472B', '#2B2F35', '#D8CCB8'],
    features: ['Direct connectivity to recessed veranda & kitchen', 'Low sideboard console along clear circulation edge', 'Warm 3000K recessed downlights']
  },
  {
    room: 'Bedrooms',
    summary: 'Calm warm-ivory rooms with sage-green upholstered headboard feature walls, natural walnut side tables, and sleek floor-to-ceiling wardrobes positioned clear of windows.',
    palette: ['#F5F0E6', '#6E8272', '#6E472B', '#B8B1A6'],
    features: ['Full cross-ventilation windows preserved', 'Integrated linen wardrobe niches', 'Soft indirect bedside reading sconces']
  },
  {
    room: 'Kitchen',
    summary: 'Practical Indian L-shaped layout with dark granite countertop, matte walnut lower cabinetry, soft-cream upper wall cabinets, and crisp tiled backsplash.',
    palette: ['#F5F0E6', '#6E472B', '#3B3E42', '#D8CCB8'],
    features: ['Dedicated chimney & sink wall clear of window', 'Easy-clean anti-skid neutral floor tile', 'Under-cabinet warm LED task strip']
  },
  {
    room: 'Bathrooms',
    summary: 'Refined spa-inspired compact wet areas with warm greige large-format wall tiles, floating walnut vanity counter, frameless glass shower partition, and mirror lighting.',
    palette: ['#B8B1A6', '#EFEAE0', '#6E472B', '#2B2F35'],
    features: ['Anti-skid matte ceramic flooring', 'Clear high-level louver ventilator', 'Dry/wet zone separation']
  },
  {
    room: 'Staircase',
    summary: 'Airy dog-legged stairwell flooded with natural light from the triple-pane North feature window and West landing windows, finished with warm stone treads and slim charcoal railings.',
    palette: ['#D8CCB8', '#6E472B', '#2B2F35', '#B8B1A6'],
    features: ['22 comfortable risers per floor (approx. 5.73")', 'Slim walnut handrail cap over MS balusters', 'Indirect step-wash wall lights at landing']
  },
  {
    room: 'Balcony & Veranda',
    summary: 'Welcoming recessed outdoor retreats with fluted walnut soffits, slim charcoal-and-glass railings, natural lounge chairs, and earthy terracotta planters.',
    palette: ['#6E472B', '#6E8272', '#B56B4E', '#2B2F35'],
    features: ['Recessed depth provides natural rain & sun shade', 'Low-maintenance matte stone flooring', 'Up/down architectural facade sconces']
  }
];

export const CAMERA_PRESETS = {
  perspective: {
    id: 'perspective',
    label: 'Perspective',
    short: 'Hero 3/4',
    pos: [58, 36, 78],
    target: [0, 17.5, 0],
    up: [0, 1, 0],
    fov: 38,
    group: 'exterior'
  },
  front: {
    id: 'front',
    label: 'Front View (North)',
    short: 'Front (N)',
    pos: [0, 19.5, 86],
    target: [0, 18.5, 0],
    up: [0, 1, 0],
    fov: 34,
    group: 'exterior'
  },
  rear: {
    id: 'rear',
    label: 'Rear View (South)',
    short: 'Rear (S)',
    pos: [0, 19.5, -86],
    target: [0, 18.5, 0],
    up: [0, 1, 0],
    fov: 34,
    group: 'exterior'
  },
  left: {
    id: 'left',
    label: 'Left View (West)',
    short: 'Left (W)',
    pos: [-88, 19.5, 0],
    target: [0, 18.5, 0],
    up: [0, 1, 0],
    fov: 34,
    group: 'exterior'
  },
  right: {
    id: 'right',
    label: 'Right View (East)',
    short: 'Right (E)',
    pos: [88, 19.5, 0],
    target: [0, 18.5, 0],
    up: [0, 1, 0],
    fov: 34,
    group: 'exterior'
  },
  top: {
    id: 'top',
    label: 'Top View',
    short: 'Top',
    pos: [0, 128, 0.01],
    target: [0, 14, 0],
    up: [0, 0, -1],
    fov: 38,
    group: 'exterior'
  },
  bottom: {
    id: 'bottom',
    label: 'Bottom View',
    short: 'Bottom',
    pos: [0, -86, 16],
    target: [0, 6, 0],
    up: [0, 0, 1],
    fov: 38,
    group: 'exterior'
  },
  isometric: {
    id: 'isometric',
    label: 'Isometric View',
    short: 'Isometric',
    pos: [86, 68, 86],
    target: [0, 18, 0],
    up: [0, 1, 0],
    fov: 28,
    group: 'exterior'
  },
  // Interior cutaway presets (auto-isolate floor visibility when selected)
  'int-living': {
    id: 'int-living',
    label: 'GF Living & Dining Cutaway',
    short: 'Living / Dining',
    pos: [22, 30, 10],
    target: [4, 4.5, -2],
    up: [0, 1, 0],
    fov: 40,
    group: 'interior',
    floors: { ground: true, first: false, second: false, roof: false }
  },
  'int-master': {
    id: 'int-master',
    label: 'FF Master Suite & Lounge',
    short: 'Master Suite',
    pos: [-24, 39, 14],
    target: [-3, 15.5, 4],
    up: [0, 1, 0],
    fov: 40,
    group: 'interior',
    floors: { ground: true, first: true, second: false, roof: false }
  },
  'int-kitchen': {
    id: 'int-kitchen',
    label: 'GF Kitchen & Rear Suites',
    short: 'Kitchen / Beds',
    pos: [0, 32, -38],
    target: [0, 4.5, -14],
    up: [0, 1, 0],
    fov: 40,
    group: 'interior',
    floors: { ground: true, first: false, second: false, roof: false }
  },
  'int-balcony': {
    id: 'int-balcony',
    label: 'Entrance & Balcony Detail',
    short: 'Entry / Balcony',
    pos: [16, 17, 46],
    target: [1.5, 14.5, 20],
    up: [0, 1, 0],
    fov: 36,
    group: 'interior',
    floors: { ground: true, first: true, second: true, roof: true }
  }
};

export const UNVERIFIED_ITEMS = [
  'Column reinforcement, footing sizes/depths, concrete grades, and soil bearing capacity (requires geotechnical report & licensed structural engineer).',
  'Municipal setbacks, plot boundary wall offsets, permissible FSI / FAR, and maximum building height norms under local building bye-laws.',
  'First Floor & Second Floor interior room assignments (proposed preliminary layouts aligned vertically to the Ground Floor grid).',
  'Requested visualization wall thicknesses: 10" external / 5" internal. Confirm the East Guest Toilet wall detail and all masonry specifications with the architect/structural engineer.',
  'Overhead water tank capacity, septic tank / soak pit or municipal sewer tie-in, rainwater harvesting pit, and site drainage levels.',
  'Electrical load schedule, distribution board sizing, earthing pit locations, AC outdoor ledges, solar PV dead/wind loading, and roof waterproofing slope.'
];

export function formatFeetInches(val) {
  const neg = val < 0;
  const abs = Math.abs(val);
  let ft = Math.floor(abs);
  let inc = Math.round((abs - ft) * 12);
  if (inc === 12) {
    ft += 1;
    inc = 0;
  }
  return `${neg ? '-' : ''}${ft}'-${inc}"`;
}

export function ftToMm(ft) {
  return Math.round(ft * 304.8);
}

export function formatDualDim(ft, unitMode = 'both') {
  if (ft === null || ft === undefined || Number.isNaN(ft)) return 'Pending verification';
  const fi = formatFeetInches(ft);
  const mm = `${ftToMm(ft).toLocaleString()} mm`;
  if (unitMode === 'ft') return fi;
  if (unitMode === 'mm') return mm;
  return `${fi} (${mm})`;
}
