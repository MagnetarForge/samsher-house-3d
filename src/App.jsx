import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Camera,
  RotateCcw,
  Layers,
  Maximize2,
  Minimize2,
  Share2,
  Download,
  SlidersHorizontal,
  Box,
  Palette,
  HardHat,
  Sun,
  Sunset,
  CloudSun,
  Eye,
  EyeOff,
  Compass,
  Menu,
  X,
  ArrowUpDown,
  Grid3x3,
  Home,
  Columns2,
  Sofa,
  FileDown
} from 'lucide-react';
import SceneViewer, { getCameraPreset } from './components/SceneViewer.jsx';
import ProjectInfoPanel from './components/ProjectInfoPanel.jsx';
import EngineeringDashboard from './components/engineering/EngineeringDashboard.jsx';
import { CAMERA_PRESETS, PROJECT_INFO } from './data/housePlanData.js';
import { openClientPresentationReport } from './utils/exportUtils.js';

const EXTERIOR_VIEWS = [
  'front',
  'rear',
  'left',
  'right',
  'top',
  'bottom',
  'isometric',
  'perspective'
];

const INTERIOR_VIEWS = [
  'int-entrance',
  'int-veranda',
  'int-stair',
  'int-top-gf',
  'int-living',
  'int-master',
  'int-kitchen',
  'int-balcony'
];

const FLOOR_ITEMS = [
  { key: 'roof', label: 'Roof & Mumty', meta: '+34\'-0"' },
  { key: 'second', label: 'Second Floor', meta: 'FFL +23\'-6"' },
  { key: 'first', label: 'First Floor', meta: 'FFL +13\'-0"' },
  { key: 'ground', label: 'Ground Floor', meta: 'FFL +2\'-6"' }
];

export default function App() {
  const viewerRef = useRef(null);

  // Two distinct top-level experiences: 'client' | 'engineering'
  const [experience, setExperience] = useState('client');
  // Client sub-view: '3d' | 'concept'
  const [clientTab, setClientTab] = useState('3d');

  // Design style & comparison state
  const [designMode, setDesignMode] = useState('modern'); // fixed to the Modern Aesthetic presentation
  const [compareMode, setCompareMode] = useState('none'); // 'none' | 'side-by-side' (3D + 2D presentation)

  const [activeView, setActiveView] = useState({ id: 'perspective', seq: 0 });
  const [floorsVisible, setFloorsVisible] = useState({
    ground: true,
    first: true,
    second: true,
    roof: true
  });
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [showContext, setShowContext] = useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [showInteriors, setShowInteriors] = useState(true);
  const [lightingMood, setLightingMood] = useState('morning');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showHint, setShowHint] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__samsherToast);
    window.__samsherToast = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSelectView = (viewId) => {
    const preset = getCameraPreset(viewId);
    setExperience('client');
    setClientTab('3d');
    if (preset?.floors) {
      setFloorsVisible(preset.floors);
      setExplodeAmount(0);
      setDesignMode('modern');
    }
    setActiveView((prev) => ({ id: viewId, seq: prev.seq + 1 }));
    if (window.innerWidth < 960) setSidebarOpen(false);
  };

  const handleReset = () => {
    setFloorsVisible({ ground: true, first: true, second: true, roof: true });
    setExplodeAmount(0);
    setShowContext(true);
    setShowInteriors(true);
    setLightingMood('morning');
    setCompareMode('none');
    setDesignMode('modern');
    setActiveView((prev) => ({ id: 'perspective', seq: prev.seq + 1 }));
    setExperience('client');
    setClientTab('3d');
    showToast('Presentation view restored');
  };

  const toggleFloor = (key) => {
    setFloorsVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!Object.values(next).some(Boolean)) {
        showToast('At least one floor must stay visible');
        return prev;
      }
      return next;
    });
  };

  const restoreAllFloors = () => {
    setFloorsVisible({ ground: true, first: true, second: true, roof: true });
    setExplodeAmount(0);
    if (activeView.id.startsWith('int-')) {
      setActiveView((prev) => ({ id: 'perspective', seq: prev.seq + 1 }));
    }
    showToast('Complete building restored');
  };

  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      showToast('Fullscreen unavailable in this preview frame');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const payload = {
      title: `${PROJECT_INFO.name} — Architectural Presentation`,
      text: `${PROJECT_INFO.tagline} (38'-0" × 45'-0", G+2, North-Facing).`,
      url
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast('Presentation link copied to clipboard');
    } catch {
      showToast('Copy URL from browser address bar to share');
    }
  };

  const handleScreenshot = async (forceComparison = false) => {
    if (experience !== 'client' || clientTab !== '3d') {
      setExperience('client');
      setClientTab('3d');
      showToast('Switched to 3D view — click Export again to save image');
      return;
    }
    const presetLabel = getCameraPreset(activeView.id)?.label || 'Perspective View';
    try {
      const dataUrl = await viewerRef.current?.captureScreenshot(presetLabel, forceComparison);
      if (!dataUrl) throw new Error('Unable to capture image right now');
      const a = document.createElement('a');
      a.href = dataUrl;
      const suffix = forceComparison || compareMode !== 'none' ? 'modern-3d-2d' : 'modern';
      a.download = `samsher-residence-${activeView.id}-${suffix}.png`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => a.remove(), 1000);
      showToast(forceComparison ? 'Saved Modern 3D / 2D drawing comparison (PNG)' : `Saved ${presetLabel} (PNG)`);
    } catch (error) {
      showToast(error?.message || 'PNG export failed. Please try again.');
    }
  };

  const handleExportClientDeck = async () => {
    // Open the print window during the original click gesture so popup blockers do not reject it.
    const reportWindow = window.open('', '_blank', 'width=1100,height=800');
    if (!reportWindow) {
      showToast('Allow pop-ups for this site, then try the PDF export again');
      return;
    }
    reportWindow.document.write('<!doctype html><title>Preparing presentation…</title><p style="font:16px system-ui;padding:32px">Preparing your architectural presentation…</p>');
    const presetLabel = getCameraPreset(activeView.id)?.label || 'Perspective View';
    try {
      const compareUrl = await viewerRef.current?.captureScreenshot(presetLabel, true);
      const currentUrl = await viewerRef.current?.captureScreenshot(presetLabel, false);
      if (!currentUrl || !compareUrl) throw new Error('Could not capture the 3D and 2D views');
      const ok = openClientPresentationReport({
        heroModernDataUrl: currentUrl,
        compareDataUrl: compareUrl,
        interiorDataUrl: null,
        heroOrigDataUrl: null,
        targetWindow: reportWindow
      });
      if (!ok) throw new Error('Could not prepare the presentation window');
      showToast('Client Presentation ready — choose Print / Save as PDF');
    } catch (error) {
      reportWindow.close();
      showToast(error?.message || 'PDF export failed. Please try again.');
    }
  };

  const anyHidden = !Object.values(floorsVisible).every(Boolean) || explodeAmount > 0;

  return (
    <div className="app-shell">
      {/* Studio Loading Curtain */}
      {loading && (
        <div className="loading-curtain" role="status" aria-live="polite">
          <div className="loading-card">
            <div className="loading-mark">
              <Home size={24} />
            </div>
            <span className="eyebrow-xs">ARCHITECTURAL PRESENTATION STUDIO</span>
            <h1>{PROJECT_INFO.name}</h1>
            <p>Preparing interactive 3D architecture, interiors &amp; technical documentation…</p>
            <div className="loading-bar"><span /></div>
            <span className="loading-meta">38'-0" × 45'-0" · G+2 + Mumty · {PROJECT_INFO.revision}</span>
          </div>
        </div>
      )}

      {/* Top Studio Header */}
      <header className="top-header">
        <div className="brand-group">
          {experience === 'client' && clientTab === '3d' && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle presentation controls"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
          <div className="brand-icon" aria-hidden="true">
            <Compass size={17} />
          </div>
          <div className="brand-text">
            <h1>{PROJECT_INFO.name}</h1>
            <p>38' × 45' · G+2 · {PROJECT_INFO.revision}</p>
          </div>
        </div>

        {/* Two Separate Main Experiences */}
        <nav className="experience-switcher" aria-label="Main Sections">
          <button
            type="button"
            id="exp-client"
            className={`exp-btn ${experience === 'client' ? 'active' : ''}`}
            onClick={() => setExperience('client')}
          >
            <Box size={15} />
            <span>Client Presentation</span>
          </button>
          <button
            type="button"
            id="exp-engineering"
            className={`exp-btn eng ${experience === 'engineering' ? 'active' : ''}`}
            onClick={() => setExperience('engineering')}
          >
            <HardHat size={15} />
            <span>Engineer &amp; Construction Docs</span>
          </button>
        </nav>

        <div className="header-actions">
          {experience === 'client' && (
            <>
              <button type="button" className="hdr-btn" onClick={() => handleScreenshot(false)} title="Save high-resolution PNG">
                <Download size={14} /> <span className="hide-sm">PNG</span>
              </button>
              <button type="button" className="hdr-btn" onClick={handleExportClientDeck} title="Export Client Presentation PDF">
                <FileDown size={14} /> <span className="hide-sm">PDF</span>
              </button>
            </>
          )}
          <button type="button" className="hdr-btn hide-sm" onClick={handleShare} title="Share presentation">
            <Share2 size={14} />
          </button>
          <button type="button" className="hdr-btn" onClick={handleFullscreen} title="Toggle fullscreen">
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </header>

      {/* Main Content Workspace */}
      <div className="workspace">
        {/* SECTION A: CLIENT PRESENTATION */}
        <div className={`exp-layer ${experience === 'client' ? 'visible' : 'hidden'}`}>
          {/* Left Presentation Controls Sidebar */}
          <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${clientTab !== '3d' ? 'collapsed-desktop' : ''}`} aria-label="Client Presentation Controls">
            <div className="sidebar-scroll">
              {/* Sub-view switcher inside Client Presentation */}
              <div className="client-subnav">
                <button
                  type="button"
                  id="tab-client-3d"
                  className={`csub-btn ${clientTab === '3d' ? 'active' : ''}`}
                  onClick={() => setClientTab('3d')}
                >
                  <Box size={14} /> 3D Showcase
                </button>
                <button
                  type="button"
                  id="tab-client-concept"
                  className={`csub-btn ${clientTab === 'concept' ? 'active' : ''}`}
                  onClick={() => setClientTab('concept')}
                >
                  <Palette size={14} /> Concept &amp; Palette
                </button>
              </div>

              {/* Camera Views */}
              <section className="ctrl-section">
                <div className="ctrl-head">
                  <span className="ctrl-title"><Camera size={13} /> Exterior Views</span>
                  <button type="button" className="text-link" onClick={handleReset} title="Reset camera & building">
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>
                <div className="view-grid">
                  {EXTERIOR_VIEWS.map((id) => {
                    const preset = CAMERA_PRESETS[id];
                    const isActive = activeView.id === id && clientTab === '3d';
                    return (
                      <button
                        key={id}
                        id={`btn-view-${id}`}
                        type="button"
                        className={`view-btn ${isActive ? 'active' : ''}`}
                        onClick={() => handleSelectView(id)}
                        title={preset.label}
                      >
                        {preset.short}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Interior Showcase Views */}
              <section className="ctrl-section">
                <div className="ctrl-head">
                  <span className="ctrl-title"><Sofa size={13} /> Interior Showcase</span>
                </div>
                <div className="view-grid">
                  {INTERIOR_VIEWS.map((id) => {
                    const preset = getCameraPreset(id);
                    const isActive = activeView.id === id && clientTab === '3d';
                    return (
                      <button
                        key={id}
                        id={`btn-view-${id}`}
                        type="button"
                        className={`view-btn interior ${isActive ? 'active' : ''}`}
                        onClick={() => handleSelectView(id)}
                        title={preset.label}
                      >
                        {preset.short}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Floor Visibility */}
              <section className="ctrl-section">
                <div className="ctrl-head">
                  <span className="ctrl-title"><Layers size={13} /> Floor Visibility</span>
                  {anyHidden && (
                    <button type="button" className="text-link" onClick={restoreAllFloors}>
                      Restore All
                    </button>
                  )}
                </div>
                <div className="floor-list">
                  {FLOOR_ITEMS.map(({ key, label, meta }) => {
                    const on = floorsVisible[key];
                    return (
                      <button
                        key={key}
                        id={`btn-floor-${key}`}
                        type="button"
                        className={`floor-row ${on ? 'on' : 'off'}`}
                        onClick={() => toggleFloor(key)}
                        aria-pressed={on}
                      >
                        <span className="floor-info">
                          <strong>{label}</strong>
                          <small>{meta}</small>
                        </span>
                        <span className="floor-eye">
                          {on ? <Eye size={14} /> : <EyeOff size={14} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Exploded View */}
              <section className="ctrl-section">
                <div className="ctrl-head">
                  <span className="ctrl-title"><ArrowUpDown size={13} /> Exploded View</span>
                  <span className="mono-val">{Math.round((explodeAmount / 14) * 100)}%</span>
                </div>
                <input
                  id="slider-explode"
                  type="range"
                  min="0"
                  max="14"
                  step="0.5"
                  value={explodeAmount}
                  onChange={(e) => {
                    setClientTab('3d');
                    setExplodeAmount(parseFloat(e.target.value));
                  }}
                  className="range-slider"
                  aria-label="Separate building floors vertically"
                />
                <div className="btn-pair">
                  <button
                    id="btn-explode-toggle"
                    type="button"
                    className={`mini-btn ${explodeAmount > 0 ? 'active' : ''}`}
                    onClick={() => {
                      setClientTab('3d');
                      setExplodeAmount((v) => (v > 0 ? 0 : 10));
                    }}
                  >
                    {explodeAmount > 0 ? 'Collapse' : 'Explode'}
                  </button>
                  <button id="btn-restore-building" type="button" className="mini-btn" onClick={restoreAllFloors}>
                    Restore
                  </button>
                </div>
              </section>

              {/* Scene & Sunlight */}
              <section className="ctrl-section">
                <div className="ctrl-head">
                  <span className="ctrl-title"><SlidersHorizontal size={13} /> Atmosphere &amp; Layers</span>
                </div>
                <div className="mood-row" role="group" aria-label="Lighting mood">
                  <button type="button" className={`mood-btn ${lightingMood === 'morning' ? 'active' : ''}`} onClick={() => setLightingMood('morning')}>
                    <CloudSun size={13} /> Morning
                  </button>
                  <button type="button" className={`mood-btn ${lightingMood === 'afternoon' ? 'active' : ''}`} onClick={() => setLightingMood('afternoon')}>
                    <Sun size={13} /> Noon
                  </button>
                  <button type="button" className={`mood-btn ${lightingMood === 'dusk' ? 'active' : ''}`} onClick={() => setLightingMood('dusk')}>
                    <Sunset size={13} /> Dusk
                  </button>
                </div>

                <label className="toggle-row">
                  <span>Modern Interior Styling</span>
                  <input type="checkbox" checked={showInteriors} onChange={(e) => setShowInteriors(e.target.checked)} />
                </label>
                <label className="toggle-row">
                  <span>Site, Compound &amp; Trees</span>
                  <input type="checkbox" checked={showContext} onChange={(e) => setShowContext(e.target.checked)} />
                </label>
                <label className="toggle-row">
                  <span><Grid3x3 size={12} style={{ verticalAlign: -1 }} /> Alignment Guides</span>
                  <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} />
                </label>
              </section>

              <div className="sidebar-export-box">
                <button type="button" className="mini-btn full" onClick={() => handleScreenshot(true)}>
                  <Columns2 size={13} /> Export Comparison PNG
                </button>
                <button type="button" className="mini-btn full" onClick={handleExportClientDeck}>
                  <FileDown size={13} /> Client Presentation PDF
                </button>
              </div>
            </div>
          </aside>

          {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

          {/* Client Stage */}
          <main className="main-stage">
            <div className={`stage-pane ${clientTab === '3d' ? 'visible' : 'hidden'}`}>
              <SceneViewer
                ref={viewerRef}
                activeView={activeView}
                floorsVisible={floorsVisible}
                explodeAmount={explodeAmount}
                showContext={showContext}
                showGuides={showGuides}
                showInteriors={showInteriors}
                lightingMood={lightingMood}
                designMode={designMode}
                compareMode={compareMode}
                isActive={experience === 'client' && clientTab === '3d'}
                onReady={() => setLoading(false)}
              />

              {/* Top Floating Design Switcher Bar */}
              <div className="hud-top-bar">
                <div className="hud-badge">
                  <span className="dot" />
                  <strong>{getCameraPreset(activeView.id)?.label}</strong>
                  {explodeAmount > 0 && <span className="tag">Exploded</span>}
                </div>

                <div className="design-switcher" role="group" aria-label="Design comparison switcher">
                  <button
                    type="button"
                    id="mode-modern"
                    className={`ds-btn ${compareMode === 'none' && designMode === 'modern' ? 'active' : ''}`}
                    onClick={() => { setCompareMode('none'); setDesignMode('modern'); }}
                  >
                    Modern 3D
                  </button>
                  <button
                    type="button"
                    id="mode-3d-2d"
                    className={`ds-btn ${compareMode === 'side-by-side' ? 'active' : ''}`}
                    onClick={() => setCompareMode((m) => (m === 'side-by-side' ? 'none' : 'side-by-side'))}
                    title="View the Modern 3D model and 2D floor plan together"
                  >
                    <Columns2 size={13} /> <span>3D &amp; 2D View</span>
                  </button>
                </div>

                <div className="compass-chip" title="Front entry orientation">
                  <span className="n-arrow">N ▲</span>
                  <small>Entry</small>
                </div>
              </div>

              {showHint && (
                <div className="hud-hint">
                  <span>Drag to orbit · Scroll to zoom · Right-drag to pan · Compare Modern 3D with the 2D floor plan above</span>
                  <button type="button" onClick={() => setShowHint(false)} aria-label="Dismiss hint">
                    <X size={13} />
                  </button>
                </div>
              )}

              <div className="hud-bottom-bar">
                <span className="hud-legal">
                  {PROJECT_INFO.name} · 3D Model Refined per Architectural PDF · Original 2D Floor Plan Preserved
                </span>
                <div className="hud-jump-row">
                  <button type="button" className="hud-jump" onClick={() => setClientTab('concept')}>
                    <Palette size={13} /> Concept &amp; Interiors
                  </button>
                  <button type="button" className="hud-jump dark" onClick={() => setExperience('engineering')}>
                    <HardHat size={13} /> Technical Docs →
                  </button>
                </div>
              </div>
            </div>

            {clientTab === 'concept' && (
              <div className="stage-pane overlay visible">
                <div className="guide-back-strip">
                  <button type="button" className="icon-chip" onClick={() => setClientTab('3d')}>
                    ← Back to 3D Showcase
                  </button>
                </div>
                <ProjectInfoPanel
                  onOpenEngineering={() => setExperience('engineering')}
                  onExportClientDeck={handleExportClientDeck}
                  onSwitchToCompare={() => {
                    setClientTab('3d');
                    setCompareMode('side-by-side');
                  }}
                />
              </div>
            )}
          </main>
        </div>

        {/* SECTION B: ENGINEER & CONSTRUCTION DOCUMENTATION */}
        {experience === 'engineering' && (
          <div className="exp-layer eng-layer visible">
            <EngineeringDashboard />
          </div>
        )}
      </div>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
