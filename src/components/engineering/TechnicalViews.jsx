import React, { useState } from 'react';
import { AlertTriangle, Download, Printer, ShieldAlert } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { ElevationSVG } from '../Drawings2DPanel.jsx';
import {
  EXTERNAL_WALL_SPECS,
  INTERNAL_WALL_SPECS,
  DOOR_SCHEDULE,
  WINDOW_SCHEDULE,
  VENTILATOR_SCHEDULE,
  FRONT_ELEVATION_SPECS,
  STAIRCASE_SPECS,
  STRUCTURAL_DOCS,
  STATUS
} from '../../data/engineeringData.js';
import {
  COLUMNS,
  formatFeetInches,
  ftToMm,
  formatDualDim
} from '../../data/housePlanData.js';
import { downloadCsv, downloadSvgElement, triggerPrintLayout } from '../../utils/exportUtils.js';

export function WallSpecsView() {
  const [unit, setUnit] = useState('both');
  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Wall Specifications Schedule</h2>
          <p className="eng-sub">External and internal masonry walls derived from Ground Floor geometry (clear height ≈ 10'-0").</p>
        </div>
        <select className="unit-select" value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="both">ft-in + mm</option>
          <option value="ft">ft-in only</option>
          <option value="mm">mm only</option>
        </select>
      </div>

      <div className="eng-notice warn">
        <AlertTriangle size={16} />
        <div>
          <strong>Thickness &amp; 3D Revision Notice:</strong> Requested <strong>10" (254 mm) external walls</strong>, <strong>5" (127 mm) internal partition walls</strong>, and <strong>10'-0" (3,048 mm) clear wall height</strong> shown below are <strong>initial visualization specifications</strong> requiring architect and structural engineer confirmation prior to construction. In the revised 3D model, <strong>IW-02A</strong> closes the main-entrance porch side of the staircase and <strong>IW-02B</strong> removes the obstructing veranda partition stub (consistent on GF/FF/SF), while the original 2D floor plan (A-101) remains untouched.
        </div>
      </div>

      <section className="eng-card">
        <h3>External Walls &amp; Terrace Parapet</h3>
        <div className="table-scroll">
          <table className="eng-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Location / Segment</th>
                <th>Length</th>
                <th>Height</th>
                <th>Nominal Thickness*</th>
                <th>Material &amp; Plaster</th>
                <th>Internal / External Finish</th>
                <th>Waterproofing</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {EXTERNAL_WALL_SPECS.map((w) => (
                <tr key={w.id}>
                  <td className="mono bold">{w.id}</td>
                  <td>{w.location}</td>
                  <td className="mono">{formatDualDim(w.lengthFt, unit)}</td>
                  <td className="mono">{formatDualDim(w.heightFt, unit)}</td>
                  <td>{w.assumedThick}<div className="muted-sm">{w.basePlanNote}</div></td>
                  <td>{w.material}<div className="muted-sm">{w.plaster}</div></td>
                  <td><strong>Int:</strong> {w.intFinish}<br /><strong>Ext:</strong> {w.extFinish}</td>
                  <td>{w.waterproofing}</td>
                  <td><StatusBadge status={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="eng-card">
        <h3>Internal Partition Walls (Ground Floor Reference — Repeated Conceptually on FF/SF)</h3>
        <div className="table-scroll">
          <table className="eng-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Location / Wall Segment</th>
                <th>Axis</th>
                <th>Length</th>
                <th>Height</th>
                <th>Nominal Thickness*</th>
                <th>Material &amp; Plaster</th>
                <th>Finish &amp; Wet-Area Req.</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {INTERNAL_WALL_SPECS.map((w) => (
                <tr key={w.id}>
                  <td className="mono bold">{w.id}</td>
                  <td>{w.location}</td>
                  <td>{w.orientation}</td>
                  <td className="mono">{formatDualDim(w.lengthFt, unit)}</td>
                  <td className="mono">{formatDualDim(w.heightFt, unit)}</td>
                  <td>{w.assumedThick}</td>
                  <td>{w.material}<div className="muted-sm">{w.plaster}</div></td>
                  <td>{w.intFinish}<div className="muted-sm">{w.waterproofing}</div></td>
                  <td><StatusBadge status={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function OpeningScheduleView() {
  const [tab, setTab] = useState('doors');
  const [unit, setUnit] = useState('both');

  const exportCurrentCsv = () => {
    if (tab === 'doors') {
      downloadCsv(
        ['ID', 'Room', 'Floor', 'Type', 'Width', 'Height', 'Frame', 'Shutter', 'Sill', 'Lintel', 'Position', 'Remarks', 'Status'],
        DOOR_SCHEDULE.map((d) => [d.id, d.room, d.floor, d.type, formatDualDim(d.widthFt, unit), formatDualDim(d.heightFt, unit), d.frame, d.shutter, d.sill, d.lintel, d.position, d.remarks, d.status]),
        'samsher-residence-door-schedule.csv'
      );
    } else {
      const list = tab === 'windows' ? WINDOW_SCHEDULE : VENTILATOR_SCHEDULE;
      downloadCsv(
        ['ID', 'Room', 'Facade', 'Type', 'Width', 'Height', 'Sill', 'Lintel', 'Frame', 'Shutter', 'Chajja', 'Position', 'Remarks', 'Status'],
        list.map((w) => [w.id, w.room, w.facade, w.type, formatDualDim(w.widthFt, unit), formatDualDim(w.heightFt, unit), formatDualDim(w.sillFt, unit), formatDualDim(w.lintelFt, unit), w.frame, w.shutter, w.chajja, w.position, w.remarks, w.status]),
        `samsher-residence-${tab}-schedule.csv`
      );
    }
  };

  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Door, Window &amp; Ventilator Schedule</h2>
          <p className="eng-sub">Unified schedule linked by opening IDs (MD1, D1–D7, W1–W4, SW1–SW3, V1–V2) directly to floor plans &amp; elevations.</p>
        </div>
        <div className="eng-actions">
          <select className="unit-select" value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="both">ft-in + mm</option>
            <option value="ft">ft-in only</option>
            <option value="mm">mm only</option>
          </select>
          <button type="button" className="icon-chip primary" onClick={exportCurrentCsv}>
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'doors' ? 'active' : ''}`} onClick={() => setTab('doors')}>
          Doors ({DOOR_SCHEDULE.length})
        </button>
        <button type="button" className={`sub-tab ${tab === 'windows' ? 'active' : ''}`} onClick={() => setTab('windows')}>
          Windows ({WINDOW_SCHEDULE.length})
        </button>
        <button type="button" className={`sub-tab ${tab === 'ventilators' ? 'active' : ''}`} onClick={() => setTab('ventilators')}>
          Ventilators ({VENTILATOR_SCHEDULE.length})
        </button>
      </div>

      {tab === 'doors' && (
        <section className="eng-card">
          <div className="table-scroll">
            <table className="eng-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Room / Floor</th>
                  <th>Opening Type</th>
                  <th>Width</th>
                  <th>Height</th>
                  <th>Frame / Shutter</th>
                  <th>Sill / Lintel</th>
                  <th>Position &amp; Remarks</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {DOOR_SCHEDULE.map((d) => (
                  <tr key={d.id}>
                    <td className="mono bold">{d.id}</td>
                    <td><strong>{d.room}</strong><div className="muted-sm">{d.floor}</div></td>
                    <td>{d.type}</td>
                    <td className="mono">{formatDualDim(d.widthFt, unit)}</td>
                    <td className="mono">{formatDualDim(d.heightFt, unit)}</td>
                    <td>{d.frame}<div className="muted-sm">{d.shutter}</div></td>
                    <td className="mono">{d.sill}<div className="muted-sm">L: {d.lintel}</div></td>
                    <td>{d.position}<div className="muted-sm">{d.remarks}</div></td>
                    <td><StatusBadge status={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(tab === 'windows' || tab === 'ventilators') && (
        <section className="eng-card">
          <div className="table-scroll">
            <table className="eng-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Room &amp; Facade</th>
                  <th>Opening Type</th>
                  <th>Width</th>
                  <th>Height</th>
                  <th>Sill / Lintel</th>
                  <th>Frame &amp; Shutter</th>
                  <th>Position &amp; Remarks</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(tab === 'windows' ? WINDOW_SCHEDULE : VENTILATOR_SCHEDULE).map((w) => (
                  <tr key={w.id}>
                    <td className="mono bold">{w.id}</td>
                    <td><strong>{w.room}</strong><div className="muted-sm">{w.facade} Facade (per floor)</div></td>
                    <td>{w.type}</td>
                    <td className="mono">{formatDualDim(w.widthFt, unit)}</td>
                    <td className="mono">{formatDualDim(w.heightFt, unit)}</td>
                    <td className="mono">S: {formatDualDim(w.sillFt, unit)}<br />L: {formatDualDim(w.lintelFt, unit)}</td>
                    <td>{w.frame}<div className="muted-sm">{w.shutter} · {w.chajja}</div></td>
                    <td>{w.position}<div className="muted-sm">{w.remarks}</div></td>
                    <td><StatusBadge status={w.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export function FrontElevationView() {
  const [finishStyle, setFinishStyle] = useState('modern');
  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Main Entrance &amp; Front Elevation Details (A-201)</h2>
          <p className="eng-sub">Dimensioned North elevation synchronized identically with the 3D building geometry.</p>
        </div>
        <div className="eng-actions">
          <select className="unit-select" value={finishStyle} onChange={(e) => setFinishStyle(e.target.value)}>
            <option value="modern">Modern Aesthetic Finish</option>
            
          </select>
          <button type="button" className="icon-chip" onClick={() => triggerPrintLayout('A3')}><Printer size={13} /> A3</button>
          <button type="button" className="icon-chip primary" onClick={() => downloadSvgElement('svg-elev-north', 'samsher-residence-a201-front-elevation.svg')}>
            <Download size={13} /> SVG
          </button>
        </div>
      </div>

      <section className="eng-card svg-card print-target">
        <ElevationSVG side="north" showDims showGrid finishStyle={finishStyle} />
      </section>

      <section className="eng-card">
        <h3>Elevation Component Specification Table</h3>
        <div className="table-scroll">
          <table className="eng-table">
            <thead>
              <tr>
                <th>Architectural Element</th>
                <th>Dimension / Specification</th>
                <th>Verification Status</th>
              </tr>
            </thead>
            <tbody>
              {FRONT_ELEVATION_SPECS.map((s) => (
                <tr key={s.label}>
                  <td><strong>{s.label}</strong></td>
                  <td>{s.value}</td>
                  <td><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function StaircaseTechView() {
  const s = STAIRCASE_SPECS;
  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Staircase Technical Drawings (A-301)</h2>
          <p className="eng-sub">Geometric dog-legged U-turn staircase inside the NW bay (14'-0" × 8'-0").</p>
        </div>
        <div className="eng-actions">
          <button type="button" className="icon-chip" onClick={() => triggerPrintLayout('A3')}><Printer size={13} /> A3</button>
          <button type="button" className="icon-chip primary" onClick={() => downloadSvgElement('svg-stair-detail', 'samsher-residence-a301-staircase.svg')}>
            <Download size={13} /> SVG
          </button>
        </div>
      </div>

      <div className="eng-notice warn">
        <ShieldAlert size={16} />
        <div><strong>Structural Disclaimer:</strong> {s.structuralWarning}</div>
      </div>

      <section className="eng-card svg-card print-target">
        <svg id="svg-stair-detail" viewBox="0 0 920 390" className="drawing-svg" role="img" aria-label="Staircase plan and section">
          <rect x="0" y="0" width="920" height="390" fill="#FCFBF8" />
          <rect x="10" y="10" width="900" height="370" fill="none" stroke="#25282C" strokeWidth="1.2" />

          {/* LEFT: PLAN VIEW */}
          <text x="210" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">STAIRCASE PLAN (TYPICAL FLOOR)</text>
          <g transform="translate(56, 86)">
            <rect x="0" y="0" width="308" height="176" fill="#EFEBE3" stroke="#1E2124" strokeWidth="3.5" />
            <rect x="0" y="0" width="76" height="176" fill="#E3DDD2" stroke="#25282C" strokeWidth="1.4" />
            {/* Central stringer gap */}
            <rect x="76" y="79" width="204" height="18" fill="#FCFBF8" stroke="#8C867B" strokeWidth="0.9" />
            {/* Flight 1 steps (top) */}
            {Array.from({ length: 11 }).map((_, i) => (
              <rect key={`f1-${i}`} x={76 + i * 18.5} y="0" width="18.5" height="79" fill="#F8F5EE" stroke="#3D3A35" strokeWidth="0.9" />
            ))}
            {/* Flight 2 steps (bottom) */}
            {Array.from({ length: 11 }).map((_, i) => (
              <rect key={`f2-${i}`} x={76 + i * 18.5} y="97" width="18.5" height="79" fill="#F8F5EE" stroke="#3D3A35" strokeWidth="0.9" />
            ))}
            {/* Direction arrows */}
            <line x1="276" y1="39" x2="36" y2="39" stroke="#785233" strokeWidth="1.6" />
            <line x1="36" y1="39" x2="36" y2="136" stroke="#785233" strokeWidth="1.6" />
            <line x1="36" y1="136" x2="270" y2="136" stroke="#785233" strokeWidth="1.6" />
            <polygon points="274,136 264,130 264,142" fill="#785233" />
            {/* Landing label badge rendered cleanly over arrow */}
            <rect x="6" y="68" width="64" height="40" rx="3" fill="#E3DDD2" stroke="#9C9589" strokeWidth="0.7" />
            <text x="38" y="81" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#2E2B26">LANDING</text>
            <text x="38" y="92" textAnchor="middle" fontSize="7.2" fontFamily="IBM Plex Mono, monospace" fill="#5D5952">3'-5" W</text>
            <text x="38" y="103" textAnchor="middle" fontSize="7.2" fontFamily="IBM Plex Mono, monospace" fill="#5D5952">+5'-3"</text>

            <text x="175" y="31" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#785233">FLIGHT 1: STEPS 1–11 (UP ←)</text>
            <text x="175" y="156" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#785233">FLIGHT 2: STEPS 12–22 (UP →)</text>

            <line x1="0" y1="196" x2="308" y2="196" stroke="#333" strokeWidth="1" />
            <line x1="0" y1="190" x2="0" y2="202" stroke="#333" strokeWidth="1" />
            <line x1="308" y1="190" x2="308" y2="202" stroke="#333" strokeWidth="1" />
            <text x="154" y="212" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">14'-0" (4,267 mm) WELL</text>

            <line x1="326" y1="0" x2="326" y2="176" stroke="#333" strokeWidth="1" />
            <line x1="320" y1="0" x2="332" y2="0" stroke="#333" strokeWidth="1" />
            <line x1="320" y1="176" x2="332" y2="176" stroke="#333" strokeWidth="1" />
            <text x="342" y="88" textAnchor="middle" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace" transform="rotate(90 342 88)">8'-0" (2,438 mm)</text>
            {/* Clear East-side open passage from Veranda / Lobby (y=4'-8.5" to 8'-10") */}
            <rect x="303" y="100" width="10" height="70" fill="#FCFBF8" stroke="none" />
            <rect x="190" y="-22" width="118" height="16" rx="3" fill="#F2EFE8" stroke="#9C9589" strokeWidth="0.7" />
            <text x="249" y="-11" textAnchor="middle" fontSize="6.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#4E4A44">CLOSED WALL (PORCH SIDE)</text>
            <rect x="184" y="220" width="124" height="16" rx="3" fill="#E8F0EA" stroke="#5C7160" strokeWidth="0.8" />
            <text x="246" y="231" textAnchor="middle" fontSize="6.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#3B5C47">← OPEN: VERANDA (4'-2")</text>
          </g>

          <line x1="440" y1="30" x2="440" y2="330" stroke="#D5CFC4" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* RIGHT: SECTIONAL ELEVATION */}
          <text x="675" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">TYPICAL SECTION (GEOMETRIC ONLY)</text>
          <g transform="translate(490, 74)">
            <rect x="0" y="220" width="330" height="12" fill="#B8B1A6" stroke="#1E2124" strokeWidth="1.2" />
            <rect x="195" y="10" width="135" height="12" fill="#B8B1A6" stroke="#1E2124" strokeWidth="1.2" />
            <text x="336" y="229" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#1E2124">FFL ±0'-0"</text>
            <text x="336" y="20" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#1E2124">+10'-6"</text>

            <rect x="0" y="115" width="70" height="10" fill="#9E978B" stroke="#1E2124" strokeWidth="1.2" />
            <text x="35" y="138" textAnchor="middle" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="#3B3832">MID-LANDING</text>
            <text x="35" y="149" textAnchor="middle" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="#5D5952">(+5'-3")</text>

            <path d={
              Array.from({ length: 11 }).map((_, i) => {
                const x1 = 235 - i * 15;
                const y1 = 220 - i * 9.55;
                return `${i === 0 ? 'M' : 'L'} ${x1} ${y1} L ${x1} ${y1 - 9.55}`;
              }).join(' ') + ' L 70 115 L 70 125 L 245 220 Z'
            } fill="#DFD8CA" stroke="#25282C" strokeWidth="1.1" />

            <path d={
              Array.from({ length: 11 }).map((_, i) => {
                const x1 = 70 + i * 15;
                const y1 = 115 - i * 9.55;
                return `${i === 0 ? 'M' : 'L'} ${x1} ${y1} L ${x1} ${y1 - 9.55}`;
              }).join(' ') + ' L 235 10 L 235 20 L 70 125 Z'
            } fill="#EAE4D9" stroke="#25282C" strokeWidth="1.1" opacity="0.92" />

            <text x="160" y="256" textAnchor="middle" fontSize="8.2" fontFamily="IBM Plex Mono, monospace" fill="#8A4F13">
              WAIST SLAB THICKNESS &amp; STEEL: PENDING STRUCTURAL DESIGN
            </text>

            <line x1="-18" y1="10" x2="-18" y2="220" stroke="#333" strokeWidth="1" />
            <line x1="-24" y1="10" x2="-12" y2="10" stroke="#333" strokeWidth="1" />
            <line x1="-24" y1="220" x2="-12" y2="220" stroke="#333" strokeWidth="1" />
            <text x="-28" y="115" textAnchor="middle" fontSize="8.8" fontWeight="600" fontFamily="IBM Plex Mono, monospace" transform="rotate(-90 -28 115)">10'-6" (3,200 mm)</text>
          </g>

          <text x="24" y="366" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#5B5750">
            DWG: A-301 · REV. 02 · {s.totalRisers} RISERS × {s.riserHeightIn}" ({s.riserHeightMm} mm) · TREAD ~{s.treadDepthIn}" ({s.treadDepthMm} mm) · HANDRAIL: 3'-0" (PROPOSED) · NTS
          </text>
        </svg>
      </section>

      <div className="eng-two-col">
        <section className="eng-card">
          <h3>Geometric Parameters</h3>
          <dl className="spec-list">
            <div><dt>Stairwell Clear Area</dt><dd>{s.wellWidthFt}'-0" × {s.wellDepthFt}'-0" ({ftToMm(s.wellWidthFt)} × {ftToMm(s.wellDepthFt)} mm)</dd></div>
            <div><dt>Floor-to-Floor Height</dt><dd>{formatFeetInches(s.floorToFloorFt)} ({ftToMm(s.floorToFloorFt)} mm)</dd></div>
            <div><dt>Number of Risers</dt><dd>{s.totalRisers} total ({s.risersPerFlight} per flight)</dd></div>
            <div><dt>Riser Height</dt><dd>{s.riserHeightIn}" ({s.riserHeightMm} mm)</dd></div>
            <div><dt>Tread Depth (approx.)</dt><dd>{s.treadDepthIn}" ({s.treadDepthMm} mm)</dd></div>
            <div><dt>Flight Width</dt><dd>{formatFeetInches(s.flightWidthFt)} ({ftToMm(s.flightWidthFt)} mm)</dd></div>
            <div><dt>Mid-Landing</dt><dd>{formatFeetInches(s.midLandingWidthFt)} × {formatFeetInches(s.midLandingDepthFt)} @ +{formatFeetInches(s.midLandingElevFt)}</dd></div>
            <div><dt>Handrail Height (Proposed)</dt><dd>{s.handrailHeightIn}" (915 mm)</dd></div>
          </dl>
          <p className="info-note"><strong>Direction:</strong> {s.direction}</p>
          <p className="info-note"><strong>Headroom:</strong> {s.headroomNote}</p>
        </section>

        <section className="eng-card">
          <h3>Recommended Finishes (Proposed)</h3>
          <ul className="check-list">
            {s.materials.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
          <div style={{ marginTop: 12 }}>
            <StatusBadge status={STATUS.APPROVAL_REQUIRED} />
          </div>
        </section>
      </div>
    </div>
  );
}

export function StructuralDocsView({ engineerInfo, setEngineerInfo }) {
  const scale = 9.2;
  const padL = 70;
  const padT = 56;
  const vbW = 38 * scale + padL * 2;
  const vbH = 45 * scale + padT + 74;
  const sx = (x) => padL + x * scale;
  const sy = (y) => padT + (45 - y) * scale;

  const updateField = (k, v) => setEngineerInfo((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Structural Engineering Documentation (S-101)</h2>
          <p className="eng-sub">Preliminary grid reference and required engineering design packages — strictly uncalculated until engineer sign-off.</p>
        </div>
        <div className="eng-actions">
          <button type="button" className="icon-chip" onClick={() => triggerPrintLayout('A3')}><Printer size={13} /> A3</button>
          <button type="button" className="icon-chip primary" onClick={() => downloadSvgElement('svg-struct-grid', 'samsher-residence-s101-prelim-grid.svg')}>
            <Download size={13} /> SVG
          </button>
        </div>
      </div>

      <div className="eng-notice danger">
        <ShieldAlert size={18} />
        <div>
          <strong>PRELIMINARY — NOT FOR CONSTRUCTION:</strong> Column markers below reflect geometric positions recorded from the base floor plan only. No structural calculations, reinforcement steel quantities, column sizes, footing dimensions, or concrete grades are assumed or approved here. All structural members must be engineered and signed off by a qualified licensed structural engineer.
        </div>
      </div>

      <section className="eng-card svg-card print-target">
        <svg id="svg-struct-grid" viewBox={`0 0 ${vbW} ${vbH}`} className="drawing-svg" role="img" aria-label="Preliminary column grid S-101">
          <rect x="0" y="0" width={vbW} height={vbH} fill="#FCFBF8" />
          <rect x="8" y="8" width={vbW - 16} height={vbH - 16} fill="none" stroke="#25282C" strokeWidth="1.2" />

          {/* Building Outline */}
          <rect x={sx(0)} y={sy(45)} width={38 * scale} height={45 * scale} fill="#F7F5F0" stroke="#78746C" strokeWidth="1.2" strokeDasharray="5 3" />

          {/* Grid Axes */}
          {[
            { x: 0.4, lbl: 'A' },
            { x: 11.1, lbl: 'B1' },
            { x: 15.1, lbl: 'B2' },
            { x: 26.4, lbl: 'C' },
            { x: 37.6, lbl: 'D' }
          ].map((g) => (
            <g key={`sa-${g.lbl}`}>
              <line x1={sx(g.x)} y1={padT - 18} x2={sx(g.x)} y2={sy(0) + 18} stroke="#B8B1A6" strokeWidth="0.8" strokeDasharray="4 3" />
              <circle cx={sx(g.x)} cy={padT - 26} r="9" fill="#FFF" stroke="#B54738" strokeWidth="1" />
              <text x={sx(g.x)} y={padT - 23} textAnchor="middle" fontSize="8" fontWeight="700" fill="#B54738" fontFamily="IBM Plex Mono, monospace">{g.lbl}</text>
            </g>
          ))}
          {[
            { y: 0.5, lbl: '1' },
            { y: 9.2, lbl: '2' },
            { y: 17.6, lbl: '3' },
            { y: 20.0, lbl: '4' },
            { y: 30.3, lbl: '5' },
            { y: 44.5, lbl: '6' }
          ].map((g) => (
            <g key={`sr-${g.lbl}`}>
              <line x1={padL - 20} y1={sy(g.y)} x2={sx(38) + 20} y2={sy(g.y)} stroke="#B8B1A6" strokeWidth="0.8" strokeDasharray="4 3" />
              <circle cx={padL - 28} cy={sy(g.y)} r="9" fill="#FFF" stroke="#B54738" strokeWidth="1" />
              <text x={padL - 28} y={sy(g.y) + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill="#B54738" fontFamily="IBM Plex Mono, monospace">{g.lbl}</text>
            </g>
          ))}

          {/* Column Marker Boxes */}
          {COLUMNS.map((c) => {
            const cx = sx((c.x1 + c.x2) / 2);
            const cy = sy((c.y1 + c.y2) / 2);
            return (
              <g key={c.id}>
                <rect
                  x={sx(c.x1)}
                  y={sy(c.y2)}
                  width={(c.x2 - c.x1) * scale}
                  height={(c.y2 - c.y1) * scale}
                  fill={c.type === 'blue' ? '#2A5B84' : '#B54738'}
                  stroke="#1E2124"
                  strokeWidth="0.8"
                />
                <text x={cx} y={cy - 10} textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#1E2124" fontFamily="IBM Plex Mono, monospace">{c.id}</text>
              </g>
            );
          })}

          <text x={vbW / 2} y={vbH - 36} textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#8A3A28" fontFamily="IBM Plex Mono, monospace">
            S-101 · PRELIMINARY COLUMN MARKER POSITIONS ONLY (20 MARKERS: 18 PRIMARY + 2 SECONDARY)
          </text>
          <text x={vbW / 2} y={vbH - 22} textAnchor="middle" fontSize="8" fill="#5D5952" fontFamily="IBM Plex Mono, monospace">
            SIZES, CONCRETE GRADE, STEEL BBS, FOOTINGS &amp; BEAMS: PENDING LICENSED STRUCTURAL ENGINEER DESIGN
          </text>
        </svg>
      </section>

      <div className="eng-card-grid">
        {STRUCTURAL_DOCS.map((doc) => (
          <section key={doc.category} className="eng-card">
            <div className="card-head-inline">
              <h3>{doc.category}</h3>
              <StatusBadge status={doc.status} />
            </div>
            <div className="muted-sm mono" style={{ marginBottom: 6 }}>Ref: {doc.drawingRef}</div>
            <p className="eng-text">{doc.summary}</p>
            <ul className="check-list compact">
              {doc.pendingItems.map((it) => <li key={it}>{it}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <section className="eng-card">
        <h3>Engineer Inputs &amp; Sign-Off Record (Editable — Saved Locally)</h3>
        <p className="eng-sub" style={{ marginBottom: 12 }}>Leave blank until provided by the appointed licensed structural engineer.</p>
        <div className="eng-form-grid">
          <label>
            <span>Structural Engineer Name</span>
            <input value={engineerInfo.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Pending assignment" />
          </label>
          <label>
            <span>License / Registration No.</span>
            <input value={engineerInfo.regNo} onChange={(e) => updateField('regNo', e.target.value)} placeholder="Pending" />
          </label>
          <label>
            <span>Soil SBC (kN/m² or t/m²)</span>
            <input value={engineerInfo.sbc} onChange={(e) => updateField('sbc', e.target.value)} placeholder="Pending soil report" />
          </label>
          <label>
            <span>Specified Concrete Grade</span>
            <input value={engineerInfo.concreteGrade} onChange={(e) => updateField('concreteGrade', e.target.value)} placeholder="Pending calculation" />
          </label>
          <label>
            <span>Specified Steel Grade</span>
            <input value={engineerInfo.steelGrade} onChange={(e) => updateField('steelGrade', e.target.value)} placeholder="Pending calculation" />
          </label>
          <label>
            <span>Footing Type &amp; Depth</span>
            <input value={engineerInfo.footingSpec} onChange={(e) => updateField('footingSpec', e.target.value)} placeholder="Pending soil report" />
          </label>
        </div>
        <label className="eng-textarea-label">
          <span>Engineer Review Notes / Conditions</span>
          <textarea rows="3" value={engineerInfo.notes} onChange={(e) => updateField('notes', e.target.value)} placeholder="Record structural review conditions, seismic zone notes, or revision requests…" />
        </label>
      </section>
    </div>
  );
}
