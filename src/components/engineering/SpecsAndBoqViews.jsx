import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2, RotateCcw, Printer, FileSpreadsheet, FileCode2, AlertTriangle } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import {
  MATERIAL_SCHEDULE,
  ELECTRICAL_POINTS,
  PLUMBING_SYSTEMS,
  DRAWING_REGISTER,
  DOOR_SCHEDULE,
  WINDOW_SCHEDULE,
  VENTILATOR_SCHEDULE,
  STATUS
} from '../../data/engineeringData.js';
import { FLOOR_PLANS } from '../../data/housePlanData.js';
import { downloadCsv, downloadEngineeringDossier, triggerPrintLayout } from '../../utils/exportUtils.js';

export function MaterialScheduleView() {
  const [filter, setFilter] = useState('ALL');
  const rows = useMemo(() => {
    if (filter === 'ALL') return MATERIAL_SCHEDULE;
    return MATERIAL_SCHEDULE.filter((m) => m.status === filter);
  }, [filter]);

  const exportCsv = () =>
    downloadCsv(
      ['Material', 'Application', 'Specification', 'Unit', 'Est. Quantity', 'Economical Alternative', 'Status'],
      MATERIAL_SCHEDULE.map((m) => [m.name, m.application, m.spec, m.unit, m.qty, m.alt, m.status]),
      'samsher-residence-material-schedule.csv'
    );

  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Material Specifications Schedule</h2>
          <p className="eng-sub">Practical, locally available Indian residential materials with economical alternatives.</p>
        </div>
        <div className="eng-actions">
          <select className="unit-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All Statuses ({MATERIAL_SCHEDULE.length})</option>
            <option value={STATUS.PROPOSED}>Proposed</option>
            <option value={STATUS.APPROVAL_REQUIRED}>Approval Required</option>
          </select>
          <button type="button" className="icon-chip primary" onClick={exportCsv}><Download size={13} /> Export CSV</button>
        </div>
      </div>

      <section className="eng-card">
        <div className="table-scroll">
          <table className="eng-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Material</th>
                <th>Recommended Application</th>
                <th>Specification</th>
                <th>Unit</th>
                <th>Est. Quantity</th>
                <th>Economical Alternative</th>
                <th>Approval Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m, i) => (
                <tr key={m.name}>
                  <td className="mono">{String(i + 1).padStart(2, '0')}</td>
                  <td><strong>{m.name}</strong></td>
                  <td>{m.application}</td>
                  <td>{m.spec}</td>
                  <td className="mono">{m.unit}</td>
                  <td>{m.qty}</td>
                  <td>{m.alt}</td>
                  <td><StatusBadge status={m.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="info-note">*Approximate gross area indications are for preliminary budgeting only — final quantities require verified working drawing take-offs.</p>
      </section>
    </div>
  );
}

function ServicesSchematicSVG({ mode }) {
  const scale = 8.4;
  const padL = 48;
  const padT = 36;
  const vbW = 38 * scale + padL * 2;
  const vbH = 45 * scale + padT + 60;
  const sx = (x) => padL + x * scale;
  const sy = (y) => padT + (45 - y) * scale;
  const rooms = FLOOR_PLANS.ground.rooms;

  return (
    <svg id={`svg-mep-${mode}`} viewBox={`0 0 ${vbW} ${vbH}`} className="drawing-svg" role="img" aria-label={`${mode} schematic`}>
      <rect x="0" y="0" width={vbW} height={vbH} fill="#FCFBF8" />
      <rect x="6" y="6" width={vbW - 12} height={vbH - 12} fill="none" stroke="#D5CFC4" strokeWidth="1" />
      {rooms.map((r, i) => (
        <g key={i}>
          <rect x={sx(r.x)} y={sy(r.y + r.h)} width={r.w * scale} height={r.h * scale} fill={r.cat === 'bath' || r.cat === 'kitchen' ? '#E8EFF2' : '#F6F3EC'} stroke="#BFB8AB" strokeWidth="0.9" />
          <text x={sx(r.x + r.w / 2)} y={sy(r.y + r.h / 2) - (mode === 'electrical' ? 12 : 0)} textAnchor="middle" fontSize="6.1" fill="#6B655D" fontFamily="IBM Plex Mono, monospace">{r.name}</text>
        </g>
      ))}
      <rect x={sx(0)} y={sy(45)} width={38 * scale} height={45 * scale} fill="none" stroke="#1E2124" strokeWidth="2.4" />

      {mode === 'electrical' ? (
        <g>
          <rect x={sx(15.6)} y={sy(18.6)} width="16" height="10" fill="#B54738" />
          <text x={sx(15.6) + 8} y={sy(18.6) - 4} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#B54738" fontFamily="IBM Plex Mono, monospace">DB</text>
          {[
            [6.2, 36.6], [16.4, 38.8], [31.6, 36.6], [18.9, 25.0], [31.6, 23.2], [8.0, 14.0], [31.6, 6.2]
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={sx(cx)} cy={sy(cy) + 6} r="6.5" fill="#FCFBF8" stroke="#C47B2B" strokeWidth="1.2" />
              <line x1={sx(cx) - 4} y1={sy(cy) + 6} x2={sx(cx) + 4} y2={sy(cy) + 6} stroke="#C47B2B" strokeWidth="1" />
              <text x={sx(cx)} y={sy(cy) + 18.5} textAnchor="middle" fontSize="5.4" fontWeight="600" fill="#8A4F13" fontFamily="IBM Plex Mono, monospace">F/L</text>
            </g>
          ))}
          {[[11.0, 34.0], [26.8, 34.0], [36.4, 24.0], [14.5, 11.0]].map(([ax, ay], idx) => (
            <rect key={`ac-${idx}`} x={sx(ax) - 5} y={sy(ay) - 4} width="10" height="8" fill="#3B5C84" />
          ))}
          <text x={vbW / 2} y={vbH - 28} textAnchor="middle" fontSize="7.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#3D3B36">
            M-101 · PRELIMINARY ELECTRICAL CONCEPT (GF)
          </text>
          <text x={vbW / 2} y={vbH - 16} textAnchor="middle" fontSize="6.6" fontFamily="IBM Plex Mono, monospace" fill="#6B655D">
            DB = Dist. Board · F/L = Fan &amp; Light · Blue = AC Point
          </text>
        </g>
      ) : (
        <g>
          {[
            { x: 25.35, y: 45.0, lbl: 'SWR-1', dx: 0, dy: -13 },
            { x: 38.0, y: 17.5, lbl: 'SWR-2', dx: -4, dy: -13 },
            { x: 0.0, y: 25.1, lbl: 'SWR-3', dx: 4, dy: -13 }
          ].map((st) => (
            <g key={st.lbl}>
              <circle cx={sx(st.x)} cy={sy(st.y)} r="6.5" fill="#2A5B84" stroke="#FFF" strokeWidth="1.2" />
              <text x={sx(st.x) + st.dx} y={sy(st.y) + st.dy} textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#2A5B84" fontFamily="IBM Plex Mono, monospace">{st.lbl}</text>
            </g>
          ))}
          <polyline points={`${sx(4.5)},${sy(40.5)} ${sx(4.5)},${sy(25.1)} ${sx(0.0)},${sy(25.1)}`} fill="none" stroke="#2D7E8A" strokeWidth="2" strokeDasharray="5 3" />
          <polyline points={`${sx(4.5)},${sy(40.5)} ${sx(23.7)},${sy(40.5)} ${sx(25.35)},${sy(45.0)}`} fill="none" stroke="#2D7E8A" strokeWidth="2" strokeDasharray="5 3" />
          <polyline points={`${sx(33.5)},${sy(15.5)} ${sx(38.0)},${sy(17.5)}`} fill="none" stroke="#2D7E8A" strokeWidth="2" strokeDasharray="5 3" />
          {[[25.35, 47.0], [-1.5, 25.1], [39.5, 17.5]].map(([ix, iy], i) => (
            <rect key={`ic-${i}`} x={sx(ix) - 5} y={sy(iy) - 5} width="10" height="10" fill="none" stroke="#5A6F5E" strokeWidth="1.6" />
          ))}
          <text x={vbW / 2} y={vbH - 28} textAnchor="middle" fontSize="7.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#3D3B36">
            M-102 · PRELIMINARY PLUMBING CONCEPT (GF)
          </text>
          <text x={vbW / 2} y={vbH - 16} textAnchor="middle" fontSize="6.6" fontFamily="IBM Plex Mono, monospace" fill="#6B655D">
            SWR = Vertical Stack · Square = Inspection Chamber
          </text>
        </g>
      )}
    </svg>
  );
}

export function ServicesView() {
  const [sub, setSub] = useState('electrical');
  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Electrical &amp; Plumbing Documentation</h2>
          <p className="eng-sub">Preliminary conceptual layouts distinguishing schematic planning from licensed installation drawings.</p>
        </div>
        <div className="sub-tabs" style={{ margin: 0 }}>
          <button type="button" className={`sub-tab ${sub === 'electrical' ? 'active' : ''}`} onClick={() => setSub('electrical')}>Electrical (M-101)</button>
          <button type="button" className={`sub-tab ${sub === 'plumbing' ? 'active' : ''}`} onClick={() => setSub('plumbing')}>Plumbing (M-102)</button>
        </div>
      </div>

      <div className="eng-notice warn">
        <AlertTriangle size={16} />
        <div><strong>Preliminary Schematic Only:</strong> These diagrams indicate conceptual zone planning and vertical stack alignment. Wire gauges, breaker ratings, load balancing, pipe diameters, invert levels, and municipal connections require licensed MEP contractor drawings before execution.</div>
      </div>

      <div className="eng-two-col">
        <section className="eng-card svg-card">
          <ServicesSchematicSVG mode={sub} />
        </section>

        <section className="eng-card">
          {sub === 'electrical' ? (
            <>
              <h3>Preliminary Electrical Point Schedule (Per Typical Floor)</h3>
              <div className="table-scroll">
                <table className="eng-table">
                  <thead>
                    <tr>
                      <th>Room / Zone</th>
                      <th>Lights</th>
                      <th>Fans</th>
                      <th>Sockets</th>
                      <th>AC Point</th>
                      <th>Switchboard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ELECTRICAL_POINTS.map((e) => (
                      <tr key={e.room}>
                        <td><strong>{e.room}</strong></td>
                        <td>{e.lights}</td>
                        <td>{e.fans}</td>
                        <td>{e.sockets}</td>
                        <td>{e.ac}</td>
                        <td>{e.switchboard}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="info-note">Earthing: Dual chemical/copper plate earthing pits recommended with RCCB/ELCB protection on wet-area &amp; main DB circuits (pending electrician load sheet).</p>
            </>
          ) : (
            <>
              <h3>Preliminary Plumbing &amp; Drainage Systems</h3>
              <div className="table-scroll">
                <table className="eng-table">
                  <thead>
                    <tr>
                      <th>System</th>
                      <th>Scope</th>
                      <th>Preliminary Specification</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PLUMBING_SYSTEMS.map((p) => (
                      <tr key={p.system}>
                        <td><strong>{p.system}</strong></td>
                        <td>{p.scope}</td>
                        <td>{p.spec}</td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export function BoqView({ boqItems, setBoqItems, onReset }) {
  const [contingencyPct, setContingencyPct] = useState(5);

  const updateItem = (idx, field, value) => {
    setBoqItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const addItem = () => {
    const nextNo = String(boqItems.length + 1).padStart(2, '0');
    setBoqItems((prev) => [
      ...prev,
      { id: `BOQ-${nextNo}`, category: 'Custom Item', desc: '', qty: '', unit: 'nos', rate: '', status: STATUS.PROPOSED }
    ]);
  };

  const removeItem = (idx) => setBoqItems((prev) => prev.filter((_, i) => i !== idx));

  const totals = useMemo(() => {
    let subtotal = 0;
    let filledCount = 0;
    boqItems.forEach((b) => {
      const q = parseFloat(b.qty);
      const r = parseFloat(b.rate);
      if (!Number.isNaN(q) && !Number.isNaN(r) && q > 0 && r >= 0) {
        subtotal += q * r;
        filledCount += 1;
      }
    });
    const contingency = (subtotal * (Number(contingencyPct) || 0)) / 100;
    return { subtotal, contingency, grand: subtotal + contingency, filledCount };
  }, [boqItems, contingencyPct]);

  const exportBoqCsv = () =>
    downloadCsv(
      ['Item No', 'Category', 'Description', 'Quantity', 'Unit', 'Rate (INR)', 'Amount (INR)', 'Status'],
      boqItems.map((b) => {
        const q = parseFloat(b.qty);
        const r = parseFloat(b.rate);
        const amt = !Number.isNaN(q) && !Number.isNaN(r) && q > 0 && r >= 0 ? (q * r).toFixed(2) : '';
        return [b.id, b.category, b.desc, b.qty, b.unit, b.rate, amt, b.status];
      }),
      'samsher-residence-boq.csv'
    );

  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Bill of Quantities &amp; Estimation Dashboard</h2>
          <p className="eng-sub">Editable contractor/engineer BOQ — no quantities or prices are fabricated. Enter verified values for instant ₹ calculations.</p>
        </div>
        <div className="eng-actions">
          <button type="button" className="icon-chip" onClick={addItem}><Plus size={13} /> Add Row</button>
          <button type="button" className="icon-chip" onClick={onReset}><RotateCcw size={13} /> Reset</button>
          <button type="button" className="icon-chip primary" onClick={exportBoqCsv}><Download size={13} /> CSV</button>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-box">
          <span>Priced Items</span>
          <strong>{totals.filledCount} / {boqItems.length}</strong>
        </div>
        <div className="kpi-box">
          <span>Calculated Subtotal</span>
          <strong>{totals.subtotal > 0 ? `₹ ${totals.subtotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : 'Pending inputs'}</strong>
        </div>
        <div className="kpi-box">
          <span>Contingency ({contingencyPct}%)</span>
          <strong>{totals.contingency > 0 ? `₹ ${totals.contingency.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : '—'}</strong>
        </div>
        <div className="kpi-box highlight">
          <span>Estimated Total</span>
          <strong>{totals.grand > 0 ? `₹ ${totals.grand.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : 'Pending inputs'}</strong>
        </div>
      </div>

      <section className="eng-card">
        <div className="table-scroll">
          <table className="eng-table boq-table">
            <thead>
              <tr>
                <th>Item No.</th>
                <th>Category</th>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Rate (₹)</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {boqItems.map((b, i) => {
                const q = parseFloat(b.qty);
                const r = parseFloat(b.rate);
                const valid = !Number.isNaN(q) && !Number.isNaN(r) && q > 0 && r >= 0;
                return (
                  <tr key={b.id + '-' + i}>
                    <td className="mono bold">{b.id}</td>
                    <td>
                      <input className="cell-input" value={b.category} onChange={(e) => updateItem(i, 'category', e.target.value)} />
                    </td>
                    <td>
                      <input className="cell-input wide" value={b.desc} placeholder="Item description" onChange={(e) => updateItem(i, 'desc', e.target.value)} />
                    </td>
                    <td>
                      <input className="cell-input num" type="number" min="0" step="any" value={b.qty} placeholder="Pending" onChange={(e) => updateItem(i, 'qty', e.target.value)} />
                    </td>
                    <td>
                      <input className="cell-input short" value={b.unit} onChange={(e) => updateItem(i, 'unit', e.target.value)} />
                    </td>
                    <td>
                      <input className="cell-input num" type="number" min="0" step="any" value={b.rate} placeholder="₹ Rate" onChange={(e) => updateItem(i, 'rate', e.target.value)} />
                    </td>
                    <td className="mono bold">{valid ? `₹ ${(q * r).toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : 'Pending'}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      <button type="button" className="icon-del" onClick={() => removeItem(i)} title="Delete row"><Trash2 size={13} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="boq-footer">
          <label className="cont-label">
            <span>Contingency Allowance (%)</span>
            <input type="number" min="0" max="30" step="0.5" value={contingencyPct} onChange={(e) => setContingencyPct(e.target.value)} className="cell-input short" />
          </label>
          <span className="muted-sm">All changes persist automatically in your browser.</span>
        </div>
      </section>
    </div>
  );
}

export function ChecklistView({ checklist, setChecklist }) {
  const verified = checklist.filter((c) => c.status === 'Verified by Engineer').length;
  const inReview = checklist.filter((c) => c.status === 'In Review').length;

  const update = (idx, field, val) => {
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, [field]: val } : c)));
  };

  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Engineer Verification Checklist</h2>
          <p className="eng-sub">Pre-construction sign-off tracker. No unverified item is ever marked approved automatically.</p>
        </div>
        <div className="chk-summary">
          <span className="eng-badge available">{verified} Verified</span>
          <span className="eng-badge proposed">{inReview} In Review</span>
          <span className="eng-badge required">{checklist.length - verified - inReview} Pending</span>
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${Math.round((verified / checklist.length) * 100)}%` }} />
      </div>

      <section className="eng-card">
        <div className="table-scroll">
          <table className="eng-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Verification Item</th>
                <th>Discipline</th>
                <th>Status</th>
                <th>Reviewer</th>
                <th>Date</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {checklist.map((c, i) => (
                <tr key={c.id}>
                  <td className="mono bold">{c.id}</td>
                  <td><strong>{c.item}</strong></td>
                  <td>{c.discipline}</td>
                  <td>
                    <select className="unit-select" value={c.status} onChange={(e) => update(i, 'status', e.target.value)}>
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Verified by Engineer">Verified by Engineer</option>
                    </select>
                  </td>
                  <td><input className="cell-input" value={c.reviewer} placeholder="Name / Lic." onChange={(e) => update(i, 'reviewer', e.target.value)} /></td>
                  <td><input className="cell-input" type="date" value={c.date} onChange={(e) => update(i, 'date', e.target.value)} /></td>
                  <td><input className="cell-input wide" value={c.remarks} placeholder="Add inspection note…" onChange={(e) => update(i, 'remarks', e.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ExportCenterView({ boqItems, checklist, engineerInfo, onNavigate }) {
  return (
    <div className="eng-view">
      <div className="eng-head-row">
        <div>
          <h2>Technical Export &amp; Print Center</h2>
          <p className="eng-sub">Download editable vector drawings, tabular CSV schedules, A3/A4 print sheets, or the complete technical dossier.</p>
        </div>
      </div>

      <div className="eng-card-grid">
        <section className="eng-card">
          <h3><FileCode2 size={16} /> Complete Documentation Package</h3>
          <p className="eng-text">Exports a self-contained HTML dossier (printable directly to PDF) containing the Drawing Register, Wall Specs, Door/Window/Ventilator Schedules, Front Elevation &amp; Staircase data, Structural Docs, Materials, Electrical/Plumbing, editable BOQ snapshot, and Checklist.</p>
          <button
            type="button"
            className="btn-primary-studio"
            onClick={() => downloadEngineeringDossier({ boqItems, checklist, engineerInfo })}
          >
            <Download size={15} /> Download Complete Technical Dossier
          </button>
        </section>

        <section className="eng-card">
          <h3><Printer size={16} /> A3 &amp; A4 Print Layouts</h3>
          <p className="eng-text">Configure page size for clean browser PDF output of the active drawing sheet or engineering table with headers, margins, and crisp vector resolution.</p>
          <div className="eng-actions">
            <button type="button" className="btn-outline-studio" onClick={() => triggerPrintLayout('A3')}>Print A3 Landscape</button>
            <button type="button" className="btn-outline-studio" onClick={() => triggerPrintLayout('A4')}>Print A4 Portrait</button>
          </div>
        </section>

        <section className="eng-card">
          <h3><FileSpreadsheet size={16} /> CSV Schedule Exports</h3>
          <div className="export-link-list">
            <button type="button" className="link-row" onClick={() => downloadCsv(['ID', 'Room', 'Floor', 'Width(ft)', 'Height(ft)', 'Frame', 'Shutter', 'Status'], DOOR_SCHEDULE.map((d) => [d.id, d.room, d.floor, d.widthFt ?? 'Pending', d.heightFt, d.frame, d.shutter, d.status]), 'samsher-residence-doors.csv')}>Door Schedule (CSV) <Download size={13} /></button>
            <button type="button" className="link-row" onClick={() => downloadCsv(['ID', 'Room', 'Facade', 'Width(ft)', 'Height(ft)', 'Sill(ft)', 'Lintel(ft)', 'Status'], [...WINDOW_SCHEDULE, ...VENTILATOR_SCHEDULE].map((w) => [w.id, w.room, w.facade, w.widthFt, w.heightFt, w.sillFt, w.lintelFt, w.status]), 'samsher-residence-windows-vents.csv')}>Windows &amp; Ventilators (CSV) <Download size={13} /></button>
            <button type="button" className="link-row" onClick={() => downloadCsv(['Material', 'Application', 'Spec', 'Unit', 'Qty', 'Alternative', 'Status'], MATERIAL_SCHEDULE.map((m) => [m.name, m.application, m.spec, m.unit, m.qty, m.alt, m.status]), 'samsher-residence-materials.csv')}>Material Schedule (CSV) <Download size={13} /></button>
            <button type="button" className="link-row" onClick={() => downloadCsv(['Item', 'Category', 'Desc', 'Qty', 'Unit', 'Rate', 'Status'], boqItems.map((b) => [b.id, b.category, b.desc, b.qty, b.unit, b.rate, b.status]), 'samsher-residence-boq.csv')}>Editable BOQ Snapshot (CSV) <Download size={13} /></button>
          </div>
        </section>

        <section className="eng-card">
          <h3>Dimensioned Vector Drawings (SVG)</h3>
          <p className="eng-text">Open any drawing below to toggle Dimensions, Structural Grid, Opening IDs, and download editable vector SVGs directly.</p>
          <div className="export-link-list">
            {DRAWING_REGISTER.slice(0, 8).map((d) => (
              <button key={d.no} type="button" className="link-row" onClick={() => onNavigate('drawings', d.tabId)}>
                <span><span className="mono bold">{d.no}</span> · {d.title}</span>
                <span className="muted-sm">Open →</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
