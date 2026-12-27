import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  BrickWall,
  DoorOpen,
  Building2,
  MoveUpRight,
  HardHat,
  Package,
  Zap,
  Calculator,
  ClipboardCheck,
  Download,
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';
import Drawings2DPanel from '../Drawings2DPanel.jsx';
import StatusBadge from './StatusBadge.jsx';
import {
  WallSpecsView,
  OpeningScheduleView,
  FrontElevationView,
  StaircaseTechView,
  StructuralDocsView
} from './TechnicalViews.jsx';
import {
  MaterialScheduleView,
  ServicesView,
  BoqView,
  ChecklistView,
  ExportCenterView
} from './SpecsAndBoqViews.jsx';
import {
  DRAWING_REGISTER,
  INITIAL_BOQ_ITEMS,
  INITIAL_VERIFICATION_CHECKLIST,
  STATUS
} from '../../data/engineeringData.js';
import { PROJECT_INFO } from '../../data/housePlanData.js';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview & Register', icon: LayoutDashboard },
  { id: 'drawings', label: 'Floor Plans & Elevations', icon: Compass },
  { id: 'walls', label: 'Wall Specifications', icon: BrickWall },
  { id: 'openings', label: 'Doors, Windows & Vents', icon: DoorOpen },
  { id: 'elevation', label: 'Front Elevation Details', icon: Building2 },
  { id: 'staircase', label: 'Staircase Drawings', icon: MoveUpRight },
  { id: 'structural', label: 'Structural Docs (S-101)', icon: HardHat },
  { id: 'materials', label: 'Material Specifications', icon: Package },
  { id: 'services', label: 'Electrical & Plumbing', icon: Zap },
  { id: 'boq', label: 'BOQ & Estimation', icon: Calculator },
  { id: 'checklist', label: 'Engineer Checklist', icon: ClipboardCheck },
  { id: 'exports', label: 'Export & Print Center', icon: Download }
];

const LS_BOQ = 'samsher_eng_boq_v2';
const LS_CHK = 'samsher_eng_chk_v2';
const LS_ENG = 'samsher_eng_info_v2';

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function EngineeringDashboard() {
  const [active, setActive] = useState('overview');
  const [drawingTab, setDrawingTab] = useState('ground');
  const [navOpen, setNavOpen] = useState(false);

  const [boqItems, setBoqItems] = useState(() => loadJson(LS_BOQ, INITIAL_BOQ_ITEMS));
  const [checklist, setChecklist] = useState(() => loadJson(LS_CHK, INITIAL_VERIFICATION_CHECKLIST));
  const [engineerInfo, setEngineerInfo] = useState(() =>
    loadJson(LS_ENG, { name: '', regNo: '', sbc: '', concreteGrade: '', steelGrade: '', footingSpec: '', notes: '' })
  );

  useEffect(() => {
    try { window.localStorage.setItem(LS_BOQ, JSON.stringify(boqItems)); } catch {}
  }, [boqItems]);
  useEffect(() => {
    try { window.localStorage.setItem(LS_CHK, JSON.stringify(checklist)); } catch {}
  }, [checklist]);
  useEffect(() => {
    try { window.localStorage.setItem(LS_ENG, JSON.stringify(engineerInfo)); } catch {}
  }, [engineerInfo]);

  const navigate = (sectionId, optionalDwgTab) => {
    if (optionalDwgTab) setDrawingTab(optionalDwgTab);
    setActive(sectionId);
    setNavOpen(false);
  };

  const availCount = DRAWING_REGISTER.filter((d) => d.status === STATUS.AVAILABLE).length;
  const propCount = DRAWING_REGISTER.filter((d) => d.status === STATUS.PROPOSED).length;
  const reqCount = DRAWING_REGISTER.filter((d) => d.status === STATUS.APPROVAL_REQUIRED).length;
  const verifiedChk = checklist.filter((c) => c.status === 'Verified by Engineer').length;

  return (
    <div className="eng-shell">
      <aside className={`eng-sidebar ${navOpen ? 'open' : ''}`} aria-label="Engineering Documentation Navigation">
        <div className="eng-side-head">
          <div>
            <span className="eyebrow-xs">TECHNICAL WORKSPACE</span>
            <strong>{PROJECT_INFO.projectCode} · {PROJECT_INFO.revision}</strong>
          </div>
          <button type="button" className="eng-close-btn" onClick={() => setNavOpen(false)} aria-label="Close technical menu">
            <X size={16} />
          </button>
        </div>

        <nav className="eng-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              id={`eng-nav-${id}`}
              className={`eng-nav-btn ${active === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="eng-side-legend">
          <span className="eyebrow-xs">STATUS LEGEND</span>
          <div className="legend-row"><StatusBadge status={STATUS.AVAILABLE} /></div>
          <div className="legend-row"><StatusBadge status={STATUS.PROPOSED} /></div>
          <div className="legend-row"><StatusBadge status={STATUS.APPROVAL_REQUIRED} /></div>
        </div>
      </aside>

      {navOpen && <div className="sidebar-backdrop" onClick={() => setNavOpen(false)} />}

      <div className="eng-content">
        <div className="eng-mobile-bar">
          <button type="button" className="icon-chip" onClick={() => setNavOpen(true)}>
            <Menu size={15} /> <span>Documentation Menu</span>
          </button>
          <span className="mono muted-sm">{NAV_ITEMS.find((n) => n.id === active)?.label}</span>
        </div>

        {active === 'overview' && (
          <div className="eng-view">
            <div className="eng-head-row">
              <div>
                <span className="eyebrow-xs">SECTION B · ENGINEER &amp; CONSTRUCTION DOCUMENTATION</span>
                <h2>Project Documentation Control &amp; Drawing Register</h2>
                <p className="eng-sub">{PROJECT_INFO.name} · 38'-0" × 45'-0" · {PROJECT_INFO.totalFloors} · {PROJECT_INFO.revisionDate}</p>
              </div>
              <button type="button" className="btn-primary-studio" onClick={() => navigate('exports')}>
                <Download size={15} /> Export Package
              </button>
            </div>

            <div className="eng-notice danger">
              <AlertTriangle size={18} />
              <div>
                <strong>MANDATORY ENGINEERING VERIFICATION NOTICE:</strong> {PROJECT_INFO.disclaimer}
              </div>
            </div>

            <div className="kpi-strip">
              <div className="kpi-box">
                <span>Available Base Drawings</span>
                <strong>{availCount} Sheet</strong>
              </div>
              <div className="kpi-box">
                <span>Proposed Concept Sheets</span>
                <strong>{propCount} Sheets</strong>
              </div>
              <div className="kpi-box">
                <span>Engineer Approval Req.</span>
                <strong>{reqCount} Sheets</strong>
              </div>
              <div className="kpi-box highlight">
                <span>Checklist Sign-Offs</span>
                <strong>{verifiedChk} / {checklist.length}</strong>
              </div>
            </div>

            <div className="eng-two-col">
              <section className="eng-card">
                <h3>Document Record &amp; Orientation Note</h3>
                <dl className="spec-list">
                  <div><dt>Project Code</dt><dd className="mono">{PROJECT_INFO.projectCode}</dd></div>
                  <div><dt>Base Reference</dt><dd>{PROJECT_INFO.baseRecordRef}</dd></div>
                  <div><dt>Revision / Date</dt><dd>{PROJECT_INFO.revision} · {PROJECT_INFO.revisionDate}</dd></div>
                  <div><dt>Units</dt><dd>{PROJECT_INFO.unitsNote}</dd></div>
                  <div><dt>Plinth Footprint</dt><dd>38'-0" × 45'-0" (1,710 sq.ft.)</dd></div>
                  <div><dt>Building Height</dt><dd>+42'-0" Mumty (+42'-6" w/ coping ≈ 12.95 m)</dd></div>
                </dl>
                <p className="info-note"><strong>Orientation Note:</strong> {PROJECT_INFO.orientationNote}</p>
              </section>

              <section className="eng-card">
                <h3>Quick Technical Access</h3>
                <div className="quick-grid">
                  <button type="button" className="q-tile" onClick={() => navigate('drawings', 'ground')}><strong>A-101 · Floor Plans</strong><span>GF, FF, SF, Roof &amp; Elevations</span></button>
                  <button type="button" className="q-tile" onClick={() => navigate('walls')}><strong>Wall Specs</strong><span>External &amp; Internal Walls</span></button>
                  <button type="button" className="q-tile" onClick={() => navigate('openings')}><strong>Openings Schedule</strong><span>Doors, Windows &amp; Vents</span></button>
                  <button type="button" className="q-tile" onClick={() => navigate('staircase')}><strong>A-301 · Staircase</strong><span>Plan &amp; Section Detail</span></button>
                  <button type="button" className="q-tile" onClick={() => navigate('structural')}><strong>S-101 · Structural</strong><span>Grid &amp; Engineer Sign-Off</span></button>
                  <button type="button" className="q-tile" onClick={() => navigate('boq')}><strong>BOQ &amp; Checklist</strong><span>15 Items · 13 Sign-Offs</span></button>
                </div>
              </section>
            </div>

            <section className="eng-card">
              <h3>Master Drawing Register</h3>
              <div className="table-scroll">
                <table className="eng-table">
                  <thead>
                    <tr>
                      <th>Drawing No.</th>
                      <th>Title</th>
                      <th>Discipline</th>
                      <th>Scale Status</th>
                      <th>Revision</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DRAWING_REGISTER.map((d) => (
                      <tr key={d.no}>
                        <td className="mono bold">{d.no}</td>
                        <td><strong>{d.title}</strong></td>
                        <td>{d.discipline}</td>
                        <td className="mono">{d.scale}</td>
                        <td className="mono">{d.rev}</td>
                        <td><StatusBadge status={d.status} /></td>
                        <td>
                          <button
                            type="button"
                            className="text-link"
                            onClick={() => {
                              if (['ground', 'first', 'second', 'roof', 'elev-north', 'elev-south', 'elev-west', 'elev-east'].includes(d.tabId)) {
                                navigate('drawings', d.tabId);
                              } else {
                                navigate(d.tabId);
                              }
                            }}
                          >
                            Open →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {active === 'drawings' && (
          <div className="eng-drawings-wrap">
            <Drawings2DPanel key={drawingTab} initialTab={drawingTab} compact />
          </div>
        )}

        {active === 'walls' && <WallSpecsView />}
        {active === 'openings' && <OpeningScheduleView />}
        {active === 'elevation' && <FrontElevationView />}
        {active === 'staircase' && <StaircaseTechView />}
        {active === 'structural' && <StructuralDocsView engineerInfo={engineerInfo} setEngineerInfo={setEngineerInfo} />}
        {active === 'materials' && <MaterialScheduleView />}
        {active === 'services' && <ServicesView />}
        {active === 'boq' && (
          <BoqView
            boqItems={boqItems}
            setBoqItems={setBoqItems}
            onReset={() => setBoqItems(INITIAL_BOQ_ITEMS)}
          />
        )}
        {active === 'checklist' && <ChecklistView checklist={checklist} setChecklist={setChecklist} />}
        {active === 'exports' && (
          <ExportCenterView
            boqItems={boqItems}
            checklist={checklist}
            engineerInfo={engineerInfo}
            onNavigate={navigate}
          />
        )}
      </div>
    </div>
  );
}
