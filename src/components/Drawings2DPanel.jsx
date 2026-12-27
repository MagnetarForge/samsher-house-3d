import React, { useState } from 'react';
import {
  Download,
  Ruler,
  Grid3x3,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  CheckCircle2,
  Printer,
  Tag
} from 'lucide-react';
import {
  FLOOR_PLANS,
  FACADE_OPENINGS,
  GROUND_INTERIOR_WALLS,
  COLUMNS,
  LEVELS,
  PROJECT_INFO,
  formatFeetInches,
  ftToMm
} from '../data/housePlanData.js';
import { downloadSvgElement, triggerPrintLayout } from '../utils/exportUtils.js';

const TABS = [
  { id: 'ground', label: 'Ground Floor', no: 'A-101', type: 'plan' },
  { id: 'first', label: 'First Floor', no: 'A-102', type: 'plan' },
  { id: 'second', label: 'Second Floor', no: 'A-103', type: 'plan' },
  { id: 'roof', label: 'Roof Plan', no: 'A-104', type: 'plan' },
  { id: 'elev-north', label: 'Front (N)', no: 'A-201', type: 'elev' },
  { id: 'elev-south', label: 'Rear (S)', no: 'A-202', type: 'elev' },
  { id: 'elev-west', label: 'Left (W)', no: 'A-203', type: 'elev' },
  { id: 'elev-east', label: 'Right (E)', no: 'A-204', type: 'elev' }
];

const ROOM_FILLS = {
  bed: '#F2ECE1',
  living: '#FAF7F0',
  kitchen: '#EDE4D3',
  bath: '#E2EBEF',
  stair: '#E5E3DD',
  entry: '#EFE9DE',
  porch: '#EAE4DA',
  balcony: '#E2ECE6',
  terrace: '#F0ECE4',
  utility: '#DED9CE',
  solar: '#D7E2EB'
};

function TitleBlockSVG({ x, y, w, h, drawingNo, title, scaleLabel, statusLabel }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width={w} height={h} fill="#FFFFFF" stroke="#25282C" strokeWidth="1.2" />
      <line x1={w * 0.42} y1="0" x2={w * 0.42} y2={h} stroke="#25282C" strokeWidth="0.9" />
      <line x1={w * 0.72} y1="0" x2={w * 0.72} y2={h} stroke="#25282C" strokeWidth="0.9" />
      <line x1={w * 0.72} y1={h * 0.5} x2={w} y2={h * 0.5} stroke="#25282C" strokeWidth="0.7" />
      <text x="10" y="18" fontSize="9" fontWeight="700" fill="#6E8272" fontFamily="IBM Plex Mono, monospace">
        {PROJECT_INFO.projectCode} · {PROJECT_INFO.revision} · {PROJECT_INFO.revisionDate.toUpperCase()}
      </text>
      <text x="10" y="36" fontSize="13.5" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">
        {PROJECT_INFO.name.toUpperCase()}
      </text>
      <text x="10" y="50" fontSize="8.8" fill="#5D5952" fontFamily="IBM Plex Mono, monospace">
        38'-0" × 45'-0" · G+2 + Mumty · {PROJECT_INFO.orientation}
      </text>

      <text x={w * 0.42 + 10} y="19" fontSize="8.5" fill="#6B655D" fontFamily="IBM Plex Mono, monospace">
        DRAWING TITLE
      </text>
      <text x={w * 0.42 + 10} y="37" fontSize="12" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">
        {title}
      </text>
      <text x={w * 0.42 + 10} y="50" fontSize="8.2" fill="#8A4F13" fontFamily="IBM Plex Mono, monospace">
        {statusLabel}
      </text>

      <text x={w * 0.72 + 10} y="16" fontSize="8" fill="#6B655D" fontFamily="IBM Plex Mono, monospace">
        DWG NO.
      </text>
      <text x={w * 0.72 + 58} y="22" fontSize="14" fontWeight="700" fill="#1E2124" fontFamily="IBM Plex Mono, monospace">
        {drawingNo}
      </text>
      <text x={w * 0.72 + 10} y="43" fontSize="8.2" fill="#3D4044" fontFamily="IBM Plex Mono, monospace">
        SCALE: {scaleLabel}
      </text>
    </g>
  );
}

export function FloorPlanSVG({ planId, showDims = true, showGrid = true, showTags = true, unitMode = 'ft' }) {
  const plan = FLOOR_PLANS[planId];
  const isRoof = planId === 'roof';
  const scale = 10.6;
  const padL = 96;
  const padR = 96;
  const padT = 92;
  const titleH = 60;
  const W = 38 * scale;
  const D = 45 * scale;
  const vbW = W + padL + padR;
  const vbH = D + padT + 98 + titleH;
  const sx = (x) => padL + x * scale;
  const sy = (y) => padT + (45 - y) * scale;

  const fmt = (ft) => {
    if (unitMode === 'mm') return `${ftToMm(ft)} mm`;
    if (unitMode === 'both') return `${formatFeetInches(ft)} (${ftToMm(ft)})`;
    return formatFeetInches(ft);
  };

  return (
    <svg
      id={`svg-${planId}`}
      viewBox={`0 0 ${vbW} ${vbH}`}
      className="drawing-svg"
      role="img"
      aria-label={plan.label}
    >
      <rect x="0" y="0" width={vbW} height={vbH} fill="#FCFBF8" />
      <rect x="10" y="10" width={vbW - 20} height={vbH - 20} fill="none" stroke="#2B2F35" strokeWidth="1.2" />

      {/* Outer Structural Grid */}
      {showGrid && (
        <g stroke="#CFC8BC" strokeWidth="0.75" strokeDasharray="4 4">
          {[
            { x: 0, lbl: 'A' },
            { x: 15.24, lbl: 'B' },
            { x: 26.2, lbl: 'C' },
            { x: 38, lbl: 'D' }
          ].map((g) => (
            <g key={`gx-${g.lbl}`}>
              <line x1={sx(g.x)} y1={padT - 42} x2={sx(g.x)} y2={sy(0) + 32} />
              <circle cx={sx(g.x)} cy={padT - 48} r="8" fill="#FCFBF8" stroke="#6E8272" strokeWidth="1" strokeDasharray="none" />
              <text x={sx(g.x)} y={padT - 44.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#465749" stroke="none" fontFamily="IBM Plex Mono, monospace">{g.lbl}</text>
            </g>
          ))}
          {[
            { y: 0, lbl: '1' },
            { y: 9.05, lbl: '2' },
            { y: 18.03, lbl: '3' },
            { y: 30.04, lbl: '5' },
            { y: 45, lbl: '6' }
          ].map((g) => (
            <g key={`gy-${g.lbl}`}>
              <line x1={padL - 44} y1={sy(g.y)} x2={sx(38) + 36} y2={sy(g.y)} />
              <circle cx={padL - 52} cy={sy(g.y)} r="8" fill="#FCFBF8" stroke="#6E8272" strokeWidth="1" strokeDasharray="none" />
              <text x={padL - 52} y={sy(g.y) + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#465749" stroke="none" fontFamily="IBM Plex Mono, monospace">{g.lbl}</text>
            </g>
          ))}
        </g>
      )}

      {/* Room fills */}
      {plan.rooms.map((r, i) => (
        <rect
          key={i}
          x={sx(r.x)}
          y={sy(r.y + r.h)}
          width={r.w * scale}
          height={r.h * scale}
          fill={ROOM_FILLS[r.cat] || '#FAF8F4'}
          stroke="#C2BBB0"
          strokeWidth="0.7"
        />
      ))}

      {/* Roof-specific slope arrows, solar panels & tank symbol */}
      {isRoof && (
        <g>
          <g stroke="#5B6E5F" strokeWidth="1.2" fill="none" strokeDasharray="5 3">
            <line x1={sx(18)} y1={sy(26)} x2={sx(25)} y2={sy(44)} />
            <line x1={sx(12)} y1={sy(22)} x2={sx(1.5)} y2={sy(25)} />
            <line x1={sx(28)} y1={sy(16)} x2={sx(36.5)} y2={sy(17)} />
          </g>
          {[[25.35, 44.6], [37.4, 17.5], [0.6, 25.1]].map(([rx, ry], idx) => (
            <g key={`rw-${idx}`}>
              <circle cx={sx(rx)} cy={sy(ry)} r="5.5" fill="#7EA2B3" stroke="#1E2124" strokeWidth="1.2" />
              <text x={sx(rx)} y={sy(ry) - 8} textAnchor="middle" fontSize="7" fontFamily="IBM Plex Mono, monospace" fill="#1E2124">RWP</text>
            </g>
          ))}
          {/* Overhead Tank circle */}
          <circle cx={sx(4.5)} cy={sy(40.5)} r={2.0 * scale} fill="#C6CFD4" stroke="#25282C" strokeWidth="1.4" />
          <text x={sx(4.5)} y={sy(40.5) + 3} textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#1E2124">OHT</text>
          {/* Solar panels */}
          {[0, 1, 2].map((i) => (
            <rect key={`sol-${i}`} x={sx(23.5 + i * 4.0)} y={sy(38.5)} width={3.4 * scale} height={5.0 * scale} fill="#36526E" stroke="#1E2124" strokeWidth="1" opacity="0.9" />
          ))}
        </g>
      )}

      {/* Non-roof details: Staircase, Interior walls, Doors, Openings, Columns */}
      {!isRoof && (
        <>
          {Array.from({ length: 11 }).map((_, idx) => {
            const px = 4.33 + idx * 0.68;
            return (
              <g key={`st-${idx}`} stroke="#57534C" strokeWidth="0.9">
                <line x1={sx(px)} y1={sy(0.84)} x2={sx(px)} y2={sy(4.41)} />
                <line x1={sx(px)} y1={sy(5.25)} x2={sx(px)} y2={sy(8.84)} />
              </g>
            );
          })}
          <line x1={sx(12.2)} y1={sy(2.6)} x2={sx(2.2)} y2={sy(2.6)} stroke="#785233" strokeWidth="1.3" />
          <line x1={sx(2.2)} y1={sy(2.6)} x2={sx(2.2)} y2={sy(7.0)} stroke="#785233" strokeWidth="1.3" />
          <line x1={sx(2.2)} y1={sy(7.0)} x2={sx(11.8)} y2={sy(7.0)} stroke="#785233" strokeWidth="1.3" />
          <polygon points={`${sx(12.0)},${sy(7.0)} ${sx(11.2)},${sy(7.4)} ${sx(11.2)},${sy(6.6)}`} fill="#785233" />
          <text x={sx(7.5)} y={sy(1.4)} textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#785233">UP (1→22)</text>

          {planId === 'ground' && (
            <g stroke="#4D4A44" strokeWidth="1.1" fill="#ECE7DC">
              {[0, 0.9, 1.8, 2.7].map((d, i) => (
                <rect key={`step-${i}`} x={sx(15.67)} y={sy(-d)} width={(25.99 - 15.67) * scale} height={0.9 * scale} />
              ))}
              <text x={sx(20.83)} y={sy(-4.5)} textAnchor="middle" fontSize="8.8" fontFamily="IBM Plex Mono, monospace" fill="#4E4A44">
                ↑ UP (4 STEPS TO +2'-6" PLINTH)
              </text>
            </g>
          )}

          {planId !== 'ground' && (
            <rect
              x={sx(15.24)}
              y={sy(0)}
              width={(26.41 - 15.24) * scale}
              height={LEVELS.balconyProj * scale}
              fill="#E2ECE6"
              stroke="#3B5C47"
              strokeWidth="1.6"
            />
          )}

          <g stroke="#34383C" strokeWidth="2.8" strokeLinecap="square">
            {GROUND_INTERIOR_WALLS.filter((w) => !w.isCounter).map((w, i) => (
              <line key={i} x1={sx(w.x1)} y1={sy(w.y1)} x2={sx(w.x2)} y2={sy(w.y2)} />
            ))}
          </g>

          {showTags && (
            <g fontSize="6.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#785233" textAnchor="middle">
              <text x={sx(20.83)} y={sy(4.1)}>{planId === 'ground' ? 'MD1' : 'BD1'}</text>
              <text x={sx(20.83)} y={sy(17.5)}>D1</text>
              <text x={sx(15.25)} y={sy(34.0)}>D2</text>
              <text x={sx(5.58)} y={sy(19.6)}>D4</text>
              <text x={sx(10.6)} y={sy(28.3)}>D5</text>
              <text x={sx(27.05)} y={sy(39.4)}>D6</text>
            </g>
          )}

          {COLUMNS.map((c, i) => (
            <rect
              key={i}
              x={sx(c.x1)}
              y={sy(c.y2)}
              width={(c.x2 - c.x1) * scale}
              height={(c.y2 - c.y1) * scale}
              fill={c.type === 'blue' ? '#2A5B84' : '#B54738'}
              opacity="0.88"
            />
          ))}
        </>
      )}

      {/* Exterior Wall Perimeter */}
      <g stroke="#1E2124" strokeWidth={isRoof ? '4.2' : '5.5'} strokeLinecap="square" fill="none">
        <line x1={sx(0)} y1={sy(45)} x2={sx(38)} y2={sy(45)} />
        <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(45)} />
        <line x1={sx(38)} y1={sy(0)} x2={sx(38)} y2={sy(45)} />
        <line x1={sx(0)} y1={sy(0)} x2={sx(isRoof ? 38 : 15.67)} y2={sy(0)} />
        {!isRoof && <line x1={sx(25.99)} y1={sy(0)} x2={sx(38)} y2={sy(0)} />}
      </g>

      {/* Window / Vent markers & IDs */}
      {!isRoof && (
        <g>
          {FACADE_OPENINGS.north.map((o) => (
            <g key={o.id}>
              <rect x={sx(o.x1)} y={sy(0) - 3.5} width={(o.x2 - o.x1) * scale} height="7" fill="#7EA2B3" stroke="#1E2124" strokeWidth="1" />
              {showTags && <text x={sx((o.x1 + o.x2) / 2)} y={sy(0) + 14} textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#2A5B84" fontFamily="IBM Plex Mono, monospace">{o.tag}</text>}
            </g>
          ))}
          {FACADE_OPENINGS.south.map((o) => (
            <g key={o.id}>
              <rect x={sx(o.x1)} y={sy(45) - 3.5} width={(o.x2 - o.x1) * scale} height="7" fill={o.kind === 'vent' ? '#C5D5DC' : '#7EA2B3'} stroke="#1E2124" strokeWidth="1" />
              {showTags && <text x={sx((o.x1 + o.x2) / 2)} y={sy(45) - 8} textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#2A5B84" fontFamily="IBM Plex Mono, monospace">{o.tag}</text>}
            </g>
          ))}
          {FACADE_OPENINGS.west.map((o) => (
            <g key={o.id}>
              <rect x={sx(0) - 3.5} y={sy(o.y2)} width="7" height={(o.y2 - o.y1) * scale} fill={o.kind === 'vent' ? '#C5D5DC' : '#7EA2B3'} stroke="#1E2124" strokeWidth="1" />
              {showTags && <text x={sx(0) - 10} y={sy((o.y1 + o.y2) / 2) + 2} textAnchor="end" fontSize="6.4" fontWeight="700" fill="#2A5B84" fontFamily="IBM Plex Mono, monospace">{o.tag}</text>}
            </g>
          ))}
          {FACADE_OPENINGS.east.map((o) => (
            <g key={o.id}>
              <rect x={sx(38) - 3.5} y={sy(o.y2)} width="7" height={(o.y2 - o.y1) * scale} fill={o.kind === 'vent' ? '#C5D5DC' : '#7EA2B3'} stroke="#1E2124" strokeWidth="1" />
              {showTags && <text x={sx(38) + 10} y={sy((o.y1 + o.y2) / 2) + 2} textAnchor="start" fontSize="6.4" fontWeight="700" fill="#2A5B84" fontFamily="IBM Plex Mono, monospace">{o.tag}</text>}
            </g>
          ))}
        </g>
      )}

      {/* Room Labels & Dimensions */}
      {plan.rooms.map((r, i) => {
        const cx = sx(r.x + r.w / 2);
        const cy = sy(r.y + r.h / 2);
        const fontSz = r.w < 6 || r.h < 5 ? 7.6 : 9.2;
        if (isRoof && r.cat === 'utility') {
          return (
            <g key={`lbl-${i}`} textAnchor="middle">
              <text x={cx} y={sy(r.y) + 11} fontSize="6.8" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">{r.name}</text>
              <text x={cx} y={sy(r.y) + 20} fontSize="6.2" fill="#545049" fontFamily="IBM Plex Mono, monospace">{r.dim}</text>
            </g>
          );
        }
        if (isRoof && r.cat === 'solar') {
          return (
            <g key={`lbl-${i}`} textAnchor="middle">
              <text x={cx} y={sy(r.y) + 11} fontSize="6.8" fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">{r.name}</text>
              <text x={cx} y={sy(r.y) + 20} fontSize="6.2" fill="#545049" fontFamily="IBM Plex Mono, monospace">{r.dim}</text>
            </g>
          );
        }
        return (
          <g key={`lbl-${i}`} textAnchor="middle">
            <text x={cx} y={cy - 3} fontSize={fontSz} fontWeight="700" fill="#1E2124" fontFamily="Plus Jakarta Sans, sans-serif">
              {r.name}
            </text>
            <text x={cx} y={cy + 8.5} fontSize={fontSz - 1} fill="#545049" fontFamily="IBM Plex Mono, monospace">
              {unitMode === 'mm' ? `${ftToMm(r.w)}×${ftToMm(r.h)}mm` : r.dim}
            </text>
          </g>
        );
      })}

      {/* Compass / North Arrow */}
      <g transform={`translate(${vbW - 48}, ${padT - 10})`}>
        <circle cx="0" cy="0" r="16" fill="#FFFFFF" stroke="#6E8272" strokeWidth="1.2" />
        <polygon points="0,12 -5,2 5,2" fill="#1E2124" />
        <line x1="0" y1="-11" x2="0" y2="11" stroke="#1E2124" strokeWidth="1.3" />
        <text x="0" y="27" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#6E8272" fontFamily="IBM Plex Mono, monospace">N (ENTRY)</text>
      </g>

      {/* Overall & Orientation Dimensions */}
      {showDims && (
        <g stroke="#4A4640" strokeWidth="1" fill="#1E2124" fontFamily="IBM Plex Mono, monospace" fontSize="9.8">
          <line x1={sx(0)} y1={padT - 20} x2={sx(38)} y2={padT - 20} />
          <line x1={sx(0)} y1={padT - 26} x2={sx(0)} y2={padT - 14} />
          <line x1={sx(38)} y1={padT - 26} x2={sx(38)} y2={padT - 14} />
          <text x={sx(19)} y={padT - 24} textAnchor="middle" stroke="none" fontWeight="600">
            {fmt(38.0)}
          </text>

          <line x1={padL - 22} y1={sy(45)} x2={padL - 22} y2={sy(0)} />
          <line x1={padL - 28} y1={sy(45)} x2={padL - 16} y2={sy(45)} />
          <line x1={padL - 28} y1={sy(0)} x2={padL - 16} y2={sy(0)} />
          <text x={padL - 27} y={sy(22.5)} textAnchor="middle" stroke="none" fontWeight="600" transform={`rotate(-90 ${padL - 27} ${sy(22.5)})`}>
            {fmt(45.0)}
          </text>
        </g>
      )}

      {/* Compass Edge Text */}
      <g fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#6E8272" textAnchor="middle">
        <text x={sx(19)} y={sy(0) + 72}>NORTH (FRONT — ROAD / ENTRY SIDE)</text>
        <text x={sx(19)} y={padT - 66}>SOUTH (REAR)</text>
      </g>

      {/* Legend Strip */}
      <g transform={`translate(22, ${vbH - titleH - 22})`} fontSize="7.4" fontFamily="IBM Plex Mono, monospace" fill="#4B4843">
        <rect x="0" y="-7" width="12" height="5" fill="#1E2124" />
        <text x="16" y="-2">Ext. Wall (9" nom.*)</text>
        <rect x="115" y="-6" width="12" height="3" fill="#34383C" />
        <text x="131" y="-2">Int. Wall (4.5" nom.*)</text>
        <rect x="236" y="-7" width="10" height="6" fill="#7EA2B3" stroke="#1E2124" strokeWidth="0.6" />
        <text x="250" y="-2">Window / Vent</text>
        <rect x="322" y="-7" width="8" height="7" fill="#B54738" />
        <text x="334" y="-2">Prelim. Column Grid</text>
        <text x={vbW - 44} y="-2" textAnchor="end" fill="#8A4F13">*Nominal thicknesses pending engineer verification</text>
      </g>

      <TitleBlockSVG
        x={18}
        y={vbH - titleH - 12}
        w={vbW - 36}
        h={titleH - 4}
        drawingNo={plan.drawingNo}
        title={plan.label}
        scaleLabel="NTS on screen · 1:100 @ A3"
        statusLabel={plan.statusType === 'verified' ? 'AVAILABLE — BASE PLAN REF.' : 'PROPOSED — PENDING APPROVAL'}
      />
    </svg>
  );
}

export function ElevationSVG({ side, showDims = true, showGrid = true, finishStyle = 'modern' }) {
  const isModern = finishStyle === 'modern';
  const isNS = side === 'north' || side === 'south';
  const totalW = isNS ? 38 : 45;
  const maxH = 44.5;
  const scale = 11.4;
  const padL = 148;
  const padR = 46;
  const padT = 36;
  const titleH = 60;
  const padB = 56 + titleH;
  const vbW = totalW * scale + padL + padR;
  const vbH = maxH * scale + padT + padB;

  const ex = (u) => padL + u * scale;
  const ey = (h) => padT + (maxH - h) * scale;

  const getOps = () => {
    if (side === 'north') return FACADE_OPENINGS.north.map((o) => ({ ...o, u1: o.x1, u2: o.x2 }));
    if (side === 'south') return FACADE_OPENINGS.south.map((o) => ({ ...o, u1: 38 - o.x2, u2: 38 - o.x1 }));
    if (side === 'west') return FACADE_OPENINGS.west.map((o) => ({ ...o, u1: 45 - o.y2, u2: 45 - o.y1 }));
    return FACADE_OPENINGS.east.map((o) => ({ ...o, u1: o.y1, u2: o.y2 }));
  };

  const ops = getOps();
  const levelMarks = [
    { h: 0, label: 'GL ±0\'-0"' },
    { h: 2.5, label: 'PLINTH +2\'-6"' },
    { h: 13.0, label: 'FF FFL +13\'-0"' },
    { h: 23.5, label: 'SF FFL +23\'-6"' },
    { h: 34.0, label: 'TERRACE +34\'-0"' },
    { h: 37.5, label: 'PARAPET +37\'-6"' },
    { h: 42.0, label: 'MUMTY +42\'-0"' }
  ];

  const mumtyBox = {
    north: { u1: 0, u2: 15.67 },
    south: { u1: 38 - 15.67, u2: 38 },
    west: { u1: 45 - 9.2, u2: 45 },
    east: { u1: 0, u2: 9.2 }
  }[side];

  const dwgNo = { north: 'A-201', south: 'A-202', west: 'A-203', east: 'A-204' }[side];
  const wallFill = isModern ? '#EFEAE0' : '#ECE6DA';
  const greigeFill = isModern ? '#B8B1A6' : '#ACA59B';
  const woodFill = isModern ? '#6E472B' : '#9A6B43';
  const plinthFill = isModern ? '#3E4248' : '#5D6064';

  return (
    <svg id={`svg-elev-${side}`} viewBox={`0 0 ${vbW} ${vbH}`} className="drawing-svg" role="img" aria-label={`${side} elevation`}>
      <rect x="0" y="0" width={vbW} height={vbH} fill="#FCFBF8" />
      <rect x="10" y="10" width={vbW - 20} height={vbH - 20} fill="none" stroke="#25282C" strokeWidth="1.2" />
      <rect x={ex(-1.5)} y={ey(44)} width={(totalW + 3) * scale} height={44 * scale} fill="#EEF2F3" />
      <line x1={ex(-2.5)} y1={ey(0)} x2={ex(totalW + 2.5)} y2={ey(0)} stroke="#2B2D2F" strokeWidth="2.4" />

      {showGrid && (
        <g stroke="#6E8272" strokeWidth="0.85" strokeDasharray="4 4" opacity="0.65">
          {ops.map((o) => (
            <React.Fragment key={`vg-${o.id}`}>
              <line x1={ex(o.u1)} y1={ey(0)} x2={ex(o.u1)} y2={ey(39)} />
              <line x1={ex(o.u2)} y1={ey(0)} x2={ex(o.u2)} y2={ey(39)} />
            </React.Fragment>
          ))}
        </g>
      )}

      {/* Staircase Mumty */}
      <rect x={ex(mumtyBox.u1)} y={ey(42.0)} width={(mumtyBox.u2 - mumtyBox.u1) * scale} height={8.0 * scale} fill={side === 'north' || side === 'west' ? greigeFill : wallFill} stroke="#222" strokeWidth="1.3" />
      <rect x={ex(mumtyBox.u1 - 0.9)} y={ey(42.55)} width={(mumtyBox.u2 - mumtyBox.u1 + 1.8) * scale} height={0.55 * scale} fill={isModern ? '#F5F0E6' : wallFill} stroke="#222" strokeWidth="1.2" />

      {/* Main massing */}
      <rect x={ex(0)} y={ey(34.0)} width={totalW * scale} height={(34.0 - 2.5) * scale} fill={wallFill} stroke="#222" strokeWidth="1.4" />
      <rect x={ex(0)} y={ey(37.5)} width={totalW * scale} height={3.5 * scale} fill={wallFill} stroke="#222" strokeWidth="1.3" />

      {side === 'north' && (
        <>
          <rect x={ex(0)} y={ey(37.5)} width={15.67 * scale} height={(37.5 - 2.5) * scale} fill={greigeFill} stroke="#222" strokeWidth="1.2" />
          {isModern && [1.0, 1.65, 2.3, 2.95, 12.25, 12.9, 13.55, 14.2].map((fx) => (
            <rect key={`fin-${fx}`} x={ex(fx)} y={ey(34.0)} width={0.2 * scale} height={31.5 * scale} fill={woodFill} />
          ))}
          {isModern && <rect x={ex(26.0)} y={ey(37.1)} width={12.0 * scale} height={0.4 * scale} fill="#6E8272" />}
        </>
      )}
      {side === 'west' && (
        <rect x={ex(45 - 9.05)} y={ey(37.5)} width={9.05 * scale} height={(37.5 - 2.5) * scale} fill={greigeFill} stroke="#222" strokeWidth="1.2" />
      )}

      {/* Slate Plinth */}
      <rect x={ex(0)} y={ey(2.5)} width={totalW * scale} height={2.5 * scale} fill={plinthFill} stroke="#222" strokeWidth="1.4" />

      {/* Slab bands */}
      {[13.0, 23.5, 34.0].map((fh) => (
        <rect key={`band-${fh}`} x={ex(0)} y={ey(fh)} width={totalW * scale} height={0.48 * scale} fill={isModern ? '#F5F0E6' : '#B6AFA4'} stroke="#3C3B38" strokeWidth="0.9" />
      ))}

      {/* Front recessed entrance & balconies */}
      {side === 'north' && (
        <g>
          <rect x={ex(15.67)} y={ey(12.0)} width={10.32 * scale} height={9.5 * scale} fill={isModern ? '#D8CCB8' : '#C6B59C'} stroke="#222" strokeWidth="1.2" />
          <rect x={ex(15.67)} y={ey(12.0)} width={10.32 * scale} height={0.9 * scale} fill={woodFill} />
          <rect x={ex(17.83)} y={ey(10.0)} width={6.0 * scale} height={7.5 * scale} fill="#5C3B22" stroke="#1E1E1E" strokeWidth="1.2" />
          <line x1={ex(20.83)} y1={ey(10.0)} x2={ex(20.83)} y2={ey(2.5)} stroke="#2B180C" strokeWidth="1.2" />
          {[0, 0.62, 1.25, 1.88].map((sh, i) => (
            <rect key={`es-${i}`} x={ex(15.3)} y={ey(sh + 0.62)} width={11.06 * scale} height={0.62 * scale} fill="#8E8B85" stroke="#333" strokeWidth="0.8" />
          ))}
          {[13.0, 23.5].map((ffl) => (
            <g key={`bal-${ffl}`}>
              <rect x={ex(15.67)} y={ey(ffl + 9.4)} width={10.32 * scale} height={9.4 * scale} fill="#CFC8BD" stroke="#222" strokeWidth="1.1" />
              {isModern && <rect x={ex(15.67)} y={ey(ffl + 9.4)} width={10.32 * scale} height={1.8 * scale} fill="#6E8272" />}
              <rect x={ex(15.67)} y={ey(ffl + 9.4)} width={10.32 * scale} height={0.85 * scale} fill={woodFill} />
              <rect x={ex(17.83)} y={ey(ffl + 7.4)} width={6.0 * scale} height={7.4 * scale} fill="#6F94A6" stroke="#2B2F36" strokeWidth="1.8" />
              <line x1={ex(20.83)} y1={ey(ffl + 7.4)} x2={ex(20.83)} y2={ey(ffl)} stroke="#2B2F36" strokeWidth="1.8" />
              <rect x={ex(15.4)} y={ey(ffl + 3.25)} width={10.86 * scale} height={3.25 * scale} fill="rgba(165,205,220,0.45)" stroke="#2B2F36" strokeWidth="1.5" />
              {isModern && <rect x={ex(15.35)} y={ey(ffl + 3.35)} width={10.96 * scale} height={0.22 * scale} fill={woodFill} />}
              <rect x={ex(15.2)} y={ey(ffl)} width={11.25 * scale} height={0.6 * scale} fill={isModern ? '#F5F0E6' : '#B6AFA4'} stroke="#222" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}

      {/* Windows & Ventilators */}
      {[2.5, 13.0, 23.5].map((ffl, fi) => (
        <g key={`fl-op-${fi}`}>
          {ops.map((o) => {
            const x = ex(o.u1);
            const w = (o.u2 - o.u1) * scale;
            const yTop = ey(ffl + o.head);
            const h = (o.head - o.sill) * scale;
            return (
              <g key={`${fi}-${o.id}`}>
                {o.chajja && <rect x={x - 5} y={yTop - 5} width={w + 10} height={4.5} fill="#8E8980" stroke="#222" strokeWidth="0.8" />}
                <rect x={x} y={yTop} width={w} height={h} fill={o.kind === 'vent' ? '#C5D3DA' : '#6E93A6'} stroke="#2B2F36" strokeWidth="2" />
                {o.kind === 'window' && <line x1={x + w / 2} y1={yTop} x2={x + w / 2} y2={yTop + h} stroke="#2B2F36" strokeWidth="1.4" />}
                {o.kind === 'stairwell' && (
                  <>
                    <line x1={x + w / 3} y1={yTop} x2={x + w / 3} y2={yTop + h} stroke="#2B2F36" strokeWidth="1.4" />
                    <line x1={x + (2 * w) / 3} y1={yTop} x2={x + (2 * w) / 3} y2={yTop + h} stroke="#2B2F36" strokeWidth="1.4" />
                    <line x1={x} y1={yTop + h * 0.52} x2={x + w} y2={yTop + h * 0.52} stroke="#2B2F36" strokeWidth="1.4" />
                  </>
                )}
              </g>
            );
          })}
        </g>
      ))}

      {showDims && (
        <g fontSize="8.8" fontFamily="IBM Plex Mono, monospace" fill="#3E3B36">
          {levelMarks.map((lm) => (
            <g key={lm.label}>
              <line x1={padL - 20} y1={ey(lm.h)} x2={ex(0)} y2={ey(lm.h)} stroke="#8A8479" strokeWidth="0.9" strokeDasharray="2 2" />
              <text x={padL - 25} y={ey(lm.h) + 3} textAnchor="end">{lm.label}</text>
            </g>
          ))}
          <line x1={ex(0)} y1={ey(0) + 22} x2={ex(totalW)} y2={ey(0) + 22} stroke="#333" strokeWidth="1" />
          <line x1={ex(0)} y1={ey(0) + 17} x2={ex(0)} y2={ey(0) + 27} stroke="#333" strokeWidth="1" />
          <line x1={ex(totalW)} y1={ey(0) + 17} x2={ex(totalW)} y2={ey(0) + 27} stroke="#333" strokeWidth="1" />
          <text x={ex(totalW / 2)} y={ey(0) + 36} textAnchor="middle" fontWeight="600" fontSize="9.8">
            {totalW}'-0" ({ftToMm(totalW).toLocaleString()} mm) · {side.toUpperCase()} ELEVATION ({isModern ? 'MODERN FINISH' : 'ORIGINAL FINISH'})
          </text>
        </g>
      )}

      <TitleBlockSVG
        x={18}
        y={vbH - titleH - 12}
        w={vbW - 36}
        h={titleH - 4}
        drawingNo={dwgNo}
        title={`${side.charAt(0).toUpperCase() + side.slice(1)} Elevation`}
        scaleLabel="NTS on screen · 1:100 @ A3"
        statusLabel="PROPOSED CONCEPT — VERIFY BEFORE EXECUTION"
      />
    </svg>
  );
}

export default function Drawings2DPanel({ initialTab = 'ground', compact = false }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showDims, setShowDims] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showTags, setShowTags] = useState(true);
  const [unitMode, setUnitMode] = useState('ft');
  const [elevFinish, setElevFinish] = useState('modern');
  const [zoom, setZoom] = useState(1);

  const tabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];
  const isPlan = tabMeta.type === 'plan';
  const planData = isPlan ? FLOOR_PLANS[activeTab] : null;

  const handleDownload = () => {
    downloadSvgElement(`svg-${activeTab}`, `samsher-residence-${tabMeta.no.toLowerCase()}-${activeTab}.svg`);
  };

  return (
    <div className={`drawings-panel ${compact ? 'compact' : ''}`}>
      <div className="drawings-toolbar">
        <div className="drawings-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`d-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(t.id); setZoom(1); }}
            >
              <span className="dwg-code">{t.no}</span> {t.label}
            </button>
          ))}
        </div>

        <div className="drawings-actions">
          {isPlan ? (
            <>
              <button type="button" className={`icon-chip ${showTags ? 'active' : ''}`} onClick={() => setShowTags((v) => !v)} title="Toggle Door/Window ID Tags">
                <Tag size={13} /> <span>IDs</span>
              </button>
              <select
                className="unit-select"
                value={unitMode}
                onChange={(e) => setUnitMode(e.target.value)}
                aria-label="Drawing unit display"
              >
                <option value="ft">ft-in</option>
                <option value="mm">mm</option>
                <option value="both">ft-in + mm</option>
              </select>
            </>
          ) : (
            <select
              className="unit-select"
              value={elevFinish}
              onChange={(e) => setElevFinish(e.target.value)}
              aria-label="Elevation finish preview"
            >
              <option value="modern">Modern Finish</option>
              
            </select>
          )}
          <button type="button" className={`icon-chip ${showDims ? 'active' : ''}`} onClick={() => setShowDims((v) => !v)}>
            <Ruler size={13} /> <span>Dims</span>
          </button>
          <button type="button" className={`icon-chip ${showGrid ? 'active' : ''}`} onClick={() => setShowGrid((v) => !v)}>
            <Grid3x3 size={13} /> <span>Grid</span>
          </button>
          <button type="button" className="icon-chip" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} title="Zoom Out">
            <ZoomOut size={13} />
          </button>
          <button type="button" className="icon-chip" onClick={() => setZoom((z) => Math.min(2.0, +(z + 0.15).toFixed(2)))} title="Zoom In">
            <ZoomIn size={13} />
          </button>
          <button type="button" className="icon-chip" onClick={() => triggerPrintLayout('A3')} title="Print A3 Landscape PDF">
            <Printer size={13} /> <span>A3</span>
          </button>
          <button type="button" className="icon-chip" onClick={() => triggerPrintLayout('A4')} title="Print A4 Portrait PDF">
            <Printer size={13} /> <span>A4</span>
          </button>
          <button type="button" className="icon-chip primary" onClick={handleDownload} title="Download Editable Vector SVG">
            <Download size={13} /> <span>SVG</span>
          </button>
        </div>
      </div>

      <div className={`status-banner ${isPlan && planData.statusType === 'verified' ? 'verified' : 'proposed'}`}>
        {isPlan && planData.statusType === 'verified' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
        <span>
          <strong>{isPlan ? planData.status : `CONCEPT ELEVATION (${tabMeta.no}) — Aligned to 3D Model`}</strong>
          {isPlan && ` · ${planData.areaLabel}`}
          {isPlan && planData.statusType === 'proposed' && ' (*Nominal dimensions projected from GF grid; verify on site)'}
        </span>
      </div>

      <div className="drawings-stage print-target">
        <div className="drawings-zoom-wrap" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
          {isPlan ? (
            <FloorPlanSVG planId={activeTab} showDims={showDims} showGrid={showGrid} showTags={showTags} unitMode={unitMode} />
          ) : (
            <ElevationSVG side={activeTab.replace('elev-', '')} showDims={showDims} showGrid={showGrid} finishStyle={elevFinish} />
          )}
        </div>
      </div>

      <div className="drawings-footer">
        <span>{PROJECT_INFO.disclaimer}</span>
      </div>
    </div>
  );
}
