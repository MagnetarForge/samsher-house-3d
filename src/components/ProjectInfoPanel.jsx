import React from 'react';
import { Palette, Home, Layers, Sparkles, Check, Download } from 'lucide-react';
import {
  PROJECT_INFO,
  LEVELS,
  MATERIALS_PALETTE_MODERN,
  INTERIOR_STYLING_GUIDE
} from '../data/housePlanData.js';

export default function ProjectInfoPanel({ onOpenEngineering, onExportClientDeck, onSwitchToCompare }) {
  const primarySwatches = MATERIALS_PALETTE_MODERN.filter((m) => m.group === 'Primary');
  const accentSwatches = MATERIALS_PALETTE_MODERN
    .filter((m) => m.group === 'Accent')
    .map((m) => {
      if (m.name === 'Muted Sage Green') {
        return {
          name: 'Warm Taupe Plaster',
          code: '#9C9184',
          role: 'Subtle interior headboard & media accent panels (no green exterior strip)',
          group: 'Accent',
          cost: 'Economical'
        };
      }
      if (m.name === 'Earthy Terracotta') {
        return {
          name: 'Matte Charcoal-Stone',
          code: '#5C5852',
          role: 'Contemporary entrance, balcony & terrace planter troughs (no brick tones)',
          group: 'Accent',
          cost: 'Low'
        };
      }
      return m;
    });

  return (
    <div className="client-guide">
      <div className="guide-hero">
        <div>
          <span className="eyebrow-xs">CLIENT DESIGN GUIDE · {PROJECT_INFO.revision}</span>
          <h2>{PROJECT_INFO.name} — Design Concept &amp; Material Direction</h2>
          <p>{PROJECT_INFO.subtitle}. Designed around balanced proportions, natural daylight, economical Indian construction materials, and welcoming warm neutral finishes.</p>
        </div>
        <div className="guide-hero-actions">
          <button type="button" className="btn-outline-studio" onClick={onSwitchToCompare}>
            View Modern 3D + 2D Drawings
          </button>
          <button type="button" className="btn-primary-studio" onClick={onExportClientDeck}>
            <Download size={15} /> Presentation PDF
          </button>
        </div>
      </div>

      {/* Exterior Colour Composition */}
      <section className="info-card">
        <h3><Palette size={16} /> Modern Minimalist Exterior Palette</h3>
        <div className="palette-split">
          <div>
            <h4 className="sub-label">Primary Palette (Massing &amp; Calm Surfaces)</h4>
            <div className="swatch-grid two">
              {primarySwatches.map((m) => (
                <div key={m.name} className="swatch-item">
                  <div className="swatch-box" style={{ backgroundColor: m.code }} />
                  <div>
                    <strong>{m.name}</strong>
                    <p>{m.role}</p>
                    <span className="swatch-cost">{m.cost}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="sub-label">Accent Palette (Architectural Composition)</h4>
            <div className="swatch-grid two">
              {accentSwatches.map((m) => (
                <div key={m.name} className="swatch-item">
                  <div className="swatch-box" style={{ backgroundColor: m.code }} />
                  <div>
                    <strong>{m.name}</strong>
                    <p>{m.role}</p>
                    <span className="swatch-cost">{m.cost}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Single selected design direction */}
      <section className="info-card">
        <h3><Sparkles size={16} /> Modern Aesthetic Design Direction</h3>
        <p className="muted-sm">A coordinated contemporary Indian residential presentation with warm ivory and light greige exterior surfaces, restrained walnut fins and soffits, crisp charcoal-framed glazing, and zero green painted exterior bands or exposed brick textures.</p>
        <div className="design-feature-grid">
          <div><strong>Exterior language</strong><span>Modern minimal · coordinated warm neutral palette</span></div>
          <div><strong>Staircase access</strong><span>Clear 4'-2" veranda passage; porch side closed per PDF</span></div>
          <div><strong>Wall modeling specs</strong><span>10" exterior · 5" interior · 10'-0" clear GF wall height</span></div>
          <div><strong>Interior styling</strong><span>Clear door swings; Parents' Bedroom wardrobe removed</span></div>
        </div>
      </section>

      {/* Coordinated Interior Design Upgrade */}
      <section className="info-card">
        <h3><Home size={16} /> Coordinated Interior Styling Across All Floors</h3>
        <div className="interior-guide-grid">
          {INTERIOR_STYLING_GUIDE.map((item) => (
            <article key={item.room} className="interior-card">
              <div className="ic-head">
                <h4>{item.room}</h4>
                <div className="ic-dots">
                  {item.palette.map((c) => <span key={c} style={{ backgroundColor: c }} />)}
                </div>
              </div>
              <p>{item.summary}</p>
              <ul>
                {item.features.map((f) => (
                  <li key={f}><Check size={12} /> <span>{f}</span></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Area Summary + Notice */}
      <div className="info-grid">
        <section className="info-card">
          <h3><Layers size={16} /> Floor Heights &amp; Area Statement</h3>
          <table className="area-table">
            <thead>
              <tr><th>Level</th><th>FFL Datum</th><th>Height</th><th>Est. Area</th></tr>
            </thead>
            <tbody>
              <tr><td>Ground Floor</td><td className="mono">+2'-6"</td><td className="mono">10'-6"</td><td className="mono">~{PROJECT_INFO.netBuiltUpGF} sq.ft.</td></tr>
              <tr><td>First Floor</td><td className="mono">+13'-0"</td><td className="mono">10'-6"</td><td className="mono">~{PROJECT_INFO.netBuiltUpFF} sq.ft.</td></tr>
              <tr><td>Second Floor</td><td className="mono">+23'-6"</td><td className="mono">10'-6"</td><td className="mono">~{PROJECT_INFO.netBuiltUpSF} sq.ft.</td></tr>
              <tr><td>Terrace / Parapet</td><td className="mono">+34'-0"</td><td className="mono">3'-6" wall</td><td className="mono">Open Roof</td></tr>
              <tr><td>Stair Mumty</td><td className="mono">+42'-0"</td><td className="mono">{LEVELS.mumtyHeight}'-0"</td><td className="mono">~{PROJECT_INFO.mumtyAreaSqFt} sq.ft.</td></tr>
            </tbody>
          </table>
        </section>

        <section className="info-card">
          <h3>For Civil Engineers &amp; Contractors</h3>
          <p className="eng-text">
            Looking for dimensioned floor plans, Roof Plan, wall specifications, door/window/ventilator schedules, staircase drawings, structural grid records, electrical/plumbing schematics, editable BOQ, and verification checklists?
          </p>
          <button type="button" className="btn-outline-studio" onClick={onOpenEngineering} style={{ marginTop: 10 }}>
            Open Engineer &amp; Construction Documentation →
          </button>
          <p className="info-note" style={{ marginTop: 14 }}>{PROJECT_INFO.clientNotice}</p>
        </section>
      </div>
    </div>
  );
}
