import {
  PROJECT_INFO,
  MATERIALS_PALETTE_MODERN,
  INTERIOR_STYLING_GUIDE
} from '../data/housePlanData.js';
import {
  DRAWING_REGISTER,
  EXTERNAL_WALL_SPECS,
  INTERNAL_WALL_SPECS,
  DOOR_SCHEDULE,
  WINDOW_SCHEDULE,
  VENTILATOR_SCHEDULE,
  FRONT_ELEVATION_SPECS,
  STAIRCASE_SPECS,
  STRUCTURAL_DOCS,
  MATERIAL_SCHEDULE,
  ELECTRICAL_POINTS,
  PLUMBING_SYSTEMS,
  formatFeetInches,
  ftToMm
} from '../data/engineeringData.js';

export function downloadSvgElement(svgId, filename) {
  const el = document.getElementById(svgId);
  if (!el) return false;
  const clone = el.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
  return true;
}

export function downloadCsv(headers, rows, filename) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
}

export function triggerPrintLayout(size = 'A3') {
  const prev = document.documentElement.getAttribute('data-print-size');
  document.documentElement.setAttribute('data-print-size', size);
  let styleEl = document.getElementById('dynamic-print-page');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamic-print-page';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@page { size: ${size} ${size === 'A3' ? 'landscape' : 'portrait'}; margin: 10mm; }`;
  window.print();
  window.setTimeout(() => {
    if (prev) document.documentElement.setAttribute('data-print-size', prev);
    else document.documentElement.removeAttribute('data-print-size');
  }, 500);
}

/**
 * Open a clean printable/downloadable Client Presentation Deck (PDF via browser print or HTML save).
 */
export function openClientPresentationReport({ heroModernDataUrl, heroOrigDataUrl, compareDataUrl, interiorDataUrl, targetWindow }) {
  const win = targetWindow || window.open('', '_blank', 'width=1100,height=800');
  if (!win) return false;
  const swatchesHtml = (list) =>
    list
      .map(
        (m) => `
      <div class="sw">
        <span class="chip" style="background:${m.code}"></span>
        <div><strong>${m.name}</strong><small>${m.role}</small></div>
      </div>`
      )
      .join('');

  const interiorsHtml = INTERIOR_STYLING_GUIDE.map(
    (r) => `
    <div class="int-card">
      <h4>${r.room}</h4>
      <p>${r.summary}</p>
      <div class="dots">${r.palette.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
      <ul>${r.features.map((f) => `<li>${f}</li>`).join('')}</ul>
    </div>`
  ).join('');

  win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${PROJECT_INFO.name} — Client Presentation</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", system-ui, sans-serif; color: #1E2124; background: #F9F7F3; margin: 0; padding: 24px; }
  .page { background: #fff; border: 1px solid #DFD9CE; border-radius: 10px; padding: 28px; margin-bottom: 20px; page-break-after: always; }
  .page:last-child { page-break-after: auto; }
  .eyebrow { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #6E8272; font-weight: 700; }
  h1 { font-size: 30px; margin: 6px 0 4px; letter-spacing: -0.02em; }
  h2 { font-size: 18px; margin: 0 0 12px; border-bottom: 1px solid #E5E0D6; padding-bottom: 6px; }
  .meta { font-size: 12px; color: #625D55; margin-bottom: 18px; }
  .hero-img { width: 100%; max-height: 440px; object-fit: contain; border-radius: 8px; border: 1px solid #E5E0D6; background: #EBEEF0; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .sw-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .sw { display: flex; gap: 10px; align-items: center; padding: 6px; border: 1px solid #ECE7DD; border-radius: 6px; }
  .chip { width: 28px; height: 28px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.12); flex-shrink: 0; }
  .sw strong { display: block; font-size: 12px; }
  .sw small { font-size: 10.5px; color: #625D55; }
  .int-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .int-card { border: 1px solid #E6E1D7; border-radius: 8px; padding: 10px; background: #FCFAF6; }
  .int-card h4 { margin: 0 0 4px; font-size: 13px; color: #1E2124; }
  .int-card p { margin: 0 0 6px; font-size: 11px; color: #524E47; line-height: 1.4; }
  .int-card ul { margin: 0; padding-left: 14px; font-size: 10.5px; color: #524E47; }
  .dots { display: flex; gap: 5px; margin-bottom: 6px; }
  .dots span { width: 14px; height: 14px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.12); }
  .note { font-size: 10.5px; color: #6A645B; margin-top: 12px; border-top: 1px solid #ECE7DD; padding-top: 8px; }
  .print-btn { position: fixed; top: 14px; right: 14px; background: #1E2124; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }
  @media print { .print-btn { display: none; } body { background: #fff; padding: 0; } .page { border: none; padding: 0; } }
</style>
</head>
<body>
<button class="print-btn" onclick="(async()=>{const imgs=[...document.images];await Promise.all(imgs.map(i=>i.decode?i.decode().catch(()=>{}):Promise.resolve()));window.print()})()">Print / Save as PDF</button>
<div class="page">
  <div class="eyebrow">Client Architectural Presentation · ${PROJECT_INFO.revision}</div>
  <h1>${PROJECT_INFO.name}</h1>
  <div class="meta">${PROJECT_INFO.subtitle} · 38'-0" × 45'-0" · ${PROJECT_INFO.totalFloors} · ${PROJECT_INFO.orientation} · ${PROJECT_INFO.revisionDate}</div>
  ${heroModernDataUrl ? `<img class="hero-img" src="${heroModernDataUrl}" alt="Modern Exterior View" />` : '<p>Capture a 3D view before exporting to embed imagery.</p>'}
  <p class="note">${PROJECT_INFO.clientNotice}</p>
</div>
${compareDataUrl ? `<div class="page">
  <h2>3D &amp; 2D View · Coordinated Drawing Comparison</h2>
  <img class="hero-img" style="max-height:520px" src="${compareDataUrl}" alt="Modern 3D model and actual ground-floor 2D plan comparison" />
  <p class="note">The 2D panel reproduces the ground-floor plan drawing shown in the interactive viewer. Verify all dimensions and construction details against signed architectural and structural drawings.</p>
</div>` : ''}
<div class="page">
  <h2>Modern 3D Material Palette</h2>
  <div class="sw-grid">${swatchesHtml(MATERIALS_PALETTE_MODERN)}</div>
</div>
<div class="page">
  <h2>Coordinated Interior Design Concept</h2>
  ${interiorDataUrl ? `<img class="hero-img" style="max-height:240px;margin-bottom:12px" src="${interiorDataUrl}" alt="Interior Cutaway" />` : ''}
  <div class="int-grid">${interiorsHtml}</div>
  <p class="note">${PROJECT_INFO.disclaimer}</p>
</div>

</body></html>`);
  win.document.close();
  return true;
}

/**
 * Download complete self-contained Engineering Technical Documentation Package (HTML, print-to-PDF ready).
 */
export function downloadEngineeringDossier({ boqItems, checklist, engineerInfo }) {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const fmtDim = (ft) => (ft === null || ft === undefined ? 'Pending verification' : `${formatFeetInches(ft)} (${ftToMm(ft)} mm)`);

  const boqRows = boqItems
    .map((b) => {
      const q = parseFloat(b.qty);
      const r = parseFloat(b.rate);
      const amt = !Number.isNaN(q) && !Number.isNaN(r) && q > 0 && r >= 0 ? `₹ ${(q * r).toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : 'Pending';
      return `<tr><td>${esc(b.id)}</td><td>${esc(b.category)}</td><td>${esc(b.desc)}</td><td>${esc(b.qty || 'Pending')}</td><td>${esc(b.unit)}</td><td>${esc(b.rate ? '₹ ' + r.toLocaleString('en-IN') : 'Pending')}</td><td>${amt}</td><td>${esc(b.status)}</td></tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${PROJECT_INFO.name} — Technical Documentation Dossier (${PROJECT_INFO.revision})</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #1E2124; margin: 0; padding: 24px; font-size: 11px; line-height: 1.45; }
  h1 { margin: 0 0 4px; font-size: 22px; }
  h2 { font-size: 14px; margin: 22px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #6E8272; text-transform: uppercase; letter-spacing: 0.06em; color: #1E2124; }
  .banner { border: 1.5px solid #B56B4E; background: #FDF4F0; color: #7C3D25; padding: 10px 12px; border-radius: 6px; margin: 12px 0 16px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10px; }
  th, td { border: 1px solid #D5CFC4; padding: 5px 7px; text-align: left; vertical-align: top; }
  th { background: #EFECE5; font-weight: 700; }
  .meta-box { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; background: #F7F5F0; border: 1px solid #D5CFC4; padding: 10px; border-radius: 6px; }
  .meta-box div strong { display: block; font-size: 9px; text-transform: uppercase; color: #666; }
  .pb { page-break-before: always; }
</style>
</head>
<body>
  <h1>${PROJECT_INFO.name} — Engineering &amp; Construction Documentation Dossier</h1>
  <div class="meta-box">
    <div><strong>Project Code</strong>${PROJECT_INFO.projectCode}</div>
    <div><strong>Revision / Date</strong>${PROJECT_INFO.revision} · ${PROJECT_INFO.revisionDate}</div>
    <div><strong>Footprint / Floors</strong>38'-0" × 45'-0" · ${PROJECT_INFO.totalFloors}</div>
    <div><strong>Units</strong>Feet-Inches &amp; Millimetres (mm)</div>
  </div>
  <div class="banner"><strong>IMPORTANT VERIFICATION NOTICE:</strong> ${esc(PROJECT_INFO.disclaimer)}</div>

  <h2>1. Drawing Register</h2>
  <table><thead><tr><th>Drawing No.</th><th>Title</th><th>Discipline</th><th>Scale</th><th>Rev</th><th>Status</th></tr></thead>
  <tbody>${DRAWING_REGISTER.map((d) => `<tr><td>${d.no}</td><td>${esc(d.title)}</td><td>${d.discipline}</td><td>${esc(d.scale)}</td><td>${d.rev}</td><td>${d.status}</td></tr>`).join('')}</tbody></table>

  <h2>2. External Wall Specifications</h2>
  <table><thead><tr><th>ID</th><th>Location</th><th>Length</th><th>Height</th><th>Assumed Thickness</th><th>Material / Plaster</th><th>Finish &amp; Waterproofing</th><th>Status</th></tr></thead>
  <tbody>${EXTERNAL_WALL_SPECS.map((w) => `<tr><td>${w.id}</td><td>${esc(w.location)}</td><td>${fmtDim(w.lengthFt)}</td><td>${fmtDim(w.heightFt)}</td><td>${esc(w.assumedThick)}</td><td>${esc(w.material)} / ${esc(w.plaster)}</td><td>${esc(w.extFinish)} · ${esc(w.waterproofing)}</td><td>${w.status}</td></tr>`).join('')}</tbody></table>

  <h2>3. Internal Wall Specifications</h2>
  <table><thead><tr><th>ID</th><th>Location</th><th>Length</th><th>Height</th><th>Assumed Thickness</th><th>Finish &amp; Waterproofing</th><th>Status</th></tr></thead>
  <tbody>${INTERNAL_WALL_SPECS.map((w) => `<tr><td>${w.id}</td><td>${esc(w.location)}</td><td>${fmtDim(w.lengthFt)}</td><td>${fmtDim(w.heightFt)}</td><td>${esc(w.assumedThick)}</td><td>${esc(w.intFinish)} · ${esc(w.waterproofing)}</td><td>${w.status}</td></tr>`).join('')}</tbody></table>

  <div class="pb"></div>
  <h2>4. Door Schedule</h2>
  <table><thead><tr><th>ID</th><th>Room / Floor</th><th>Width</th><th>Height</th><th>Frame &amp; Shutter</th><th>Sill / Lintel</th><th>Remarks</th><th>Status</th></tr></thead>
  <tbody>${DOOR_SCHEDULE.map((d) => `<tr><td>${d.id}</td><td>${esc(d.room)} (${esc(d.floor)})</td><td>${fmtDim(d.widthFt)}</td><td>${fmtDim(d.heightFt)}</td><td>${esc(d.frame)} / ${esc(d.shutter)}</td><td>${esc(d.sill)} / ${esc(d.lintel)}</td><td>${esc(d.remarks)}</td><td>${d.status}</td></tr>`).join('')}</tbody></table>

  <h2>5. Window &amp; Ventilator Schedule</h2>
  <table><thead><tr><th>ID</th><th>Room / Facade</th><th>Width</th><th>Height</th><th>Sill / Lintel</th><th>Frame &amp; Shutter</th><th>Status</th></tr></thead>
  <tbody>${[...WINDOW_SCHEDULE, ...VENTILATOR_SCHEDULE].map((w) => `<tr><td>${esc(w.id)}</td><td>${esc(w.room)} (${w.facade})</td><td>${fmtDim(w.widthFt)}</td><td>${fmtDim(w.heightFt)}</td><td>${fmtDim(w.sillFt)} / ${fmtDim(w.lintelFt)}</td><td>${esc(w.frame)} / ${esc(w.shutter)}</td><td>${w.status}</td></tr>`).join('')}</tbody></table>

  <h2>6. Front Elevation &amp; Staircase Parameters</h2>
  <table><thead><tr><th>Front Elevation Item</th><th>Specification</th><th>Status</th></tr></thead>
  <tbody>${FRONT_ELEVATION_SPECS.map((s) => `<tr><td>${esc(s.label)}</td><td>${esc(s.value)}</td><td>${s.status}</td></tr>`).join('')}</tbody></table>
  <p><strong>Staircase:</strong> Well ${STAIRCASE_SPECS.wellWidthFt}'-0" × ${STAIRCASE_SPECS.wellDepthFt}'-0", Floor-to-Floor ${formatFeetInches(STAIRCASE_SPECS.floorToFloorFt)}, ${STAIRCASE_SPECS.totalRisers} risers × ${STAIRCASE_SPECS.riserHeightIn}" (${STAIRCASE_SPECS.riserHeightMm} mm), tread ~${STAIRCASE_SPECS.treadDepthIn}" (${STAIRCASE_SPECS.treadDepthMm} mm). ${esc(STAIRCASE_SPECS.structuralWarning)}</p>

  <div class="pb"></div>
  <h2>7. Structural Engineering Documentation &amp; Engineer Inputs</h2>
  <table><thead><tr><th>Category</th><th>Ref</th><th>Summary</th><th>Pending Items</th><th>Status</th></tr></thead>
  <tbody>${STRUCTURAL_DOCS.map((s) => `<tr><td>${esc(s.category)}</td><td>${esc(s.drawingRef)}</td><td>${esc(s.summary)}</td><td>${esc(s.pendingItems.join('; '))}</td><td>${s.status}</td></tr>`).join('')}</tbody></table>
  <p><strong>Engineer Sign-Off Inputs:</strong> Name: ${esc(engineerInfo?.name || 'Pending')} | Reg/License: ${esc(engineerInfo?.regNo || 'Pending')} | Soil SBC: ${esc(engineerInfo?.sbc || 'Pending')} | Concrete Grade: ${esc(engineerInfo?.concreteGrade || 'Pending')} | Steel Grade: ${esc(engineerInfo?.steelGrade || 'Pending')}</p>

  <h2>8. Material Schedule</h2>
  <table><thead><tr><th>Material</th><th>Application</th><th>Specification</th><th>Unit</th><th>Est. Qty</th><th>Economical Alt.</th><th>Status</th></tr></thead>
  <tbody>${MATERIAL_SCHEDULE.map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.application)}</td><td>${esc(m.spec)}</td><td>${m.unit}</td><td>${esc(m.qty)}</td><td>${esc(m.alt)}</td><td>${m.status}</td></tr>`).join('')}</tbody></table>

  <div class="pb"></div>
  <h2>9. Preliminary Electrical &amp; Plumbing Summary</h2>
  <table><thead><tr><th>Room / Zone</th><th>Lights</th><th>Fans</th><th>Sockets</th><th>AC</th><th>Switchboard</th></tr></thead>
  <tbody>${ELECTRICAL_POINTS.map((e) => `<tr><td>${esc(e.room)}</td><td>${esc(e.lights)}</td><td>${esc(e.fans)}</td><td>${esc(e.sockets)}</td><td>${esc(e.ac)}</td><td>${esc(e.switchboard)}</td></tr>`).join('')}</tbody></table>
  <table><thead><tr><th>Plumbing System</th><th>Scope</th><th>Preliminary Specification</th><th>Status</th></tr></thead>
  <tbody>${PLUMBING_SYSTEMS.map((p) => `<tr><td>${esc(p.system)}</td><td>${esc(p.scope)}</td><td>${esc(p.spec)}</td><td>${p.status}</td></tr>`).join('')}</tbody></table>

  <h2>10. Bill of Quantities (Editable Snapshot)</h2>
  <table><thead><tr><th>Item</th><th>Category</th><th>Description</th><th>Qty</th><th>Unit</th><th>Rate (₹)</th><th>Amount (₹)</th><th>Status</th></tr></thead>
  <tbody>${boqRows}</tbody></table>

  <h2>11. Engineer Verification Checklist</h2>
  <table><thead><tr><th>ID</th><th>Check Item</th><th>Discipline</th><th>Status</th><th>Reviewer</th><th>Date</th><th>Remarks</th></tr></thead>
  <tbody>${checklist.map((c) => `<tr><td>${c.id}</td><td>${esc(c.item)}</td><td>${esc(c.discipline)}</td><td>${esc(c.status)}</td><td>${esc(c.reviewer || '—')}</td><td>${esc(c.date || '—')}</td><td>${esc(c.remarks || '—')}</td></tr>`).join('')}</tbody></table>
</body></html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `samsher-residence-technical-dossier-${PROJECT_INFO.revision.replace(/\s+/g, '').toLowerCase()}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
