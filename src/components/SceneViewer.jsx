import React, { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createArchitecturalMaterials } from '../three/textures.js';
import { buildHouseModel } from '../three/buildHouseModel.js';
import { FloorPlanSVG } from './Drawings2DPanel.jsx';
import { CAMERA_PRESETS, PROJECT_INFO } from '../data/housePlanData.js';
import { MoveHorizontal } from 'lucide-react';

const LIGHTING_MOODS = {
  morning: {
    sky: 0xebeef0,
    fog: 0xebeef0,
    sunColor: 0xfff3de,
    sunInt: 2.35,
    sunPos: [58, 72, 62],
    hemiSky: 0xd9e6f0,
    hemiGround: 0xa19480,
    hemiInt: 1.08,
    fillInt: 0.45,
    exposure: 1.06
  },
  afternoon: {
    sky: 0xe2e9f0,
    fog: 0xe2e9f0,
    sunColor: 0xffffff,
    sunInt: 2.55,
    sunPos: [-60, 88, 48],
    hemiSky: 0xdae8f5,
    hemiGround: 0x918677,
    hemiInt: 1.0,
    fillInt: 0.4,
    exposure: 1.05
  },
  dusk: {
    sky: 0x2a3545,
    fog: 0x334052,
    sunColor: 0xffb370,
    sunInt: 1.38,
    sunPos: [-74, 24, 52],
    hemiSky: 0x5c728f,
    hemiGround: 0x453b31,
    hemiInt: 0.72,
    fillInt: 0.52,
    exposure: 1.02
  }
};

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 3D-only camera presets extending housePlanData.js CAMERA_PRESETS without
 * altering the shared 2D floor plan source file.
 */
export const EXTRA_CAMERA_PRESETS = {
  front: {
    id: 'front',
    label: 'Front View (North)',
    short: 'Front (N)',
    pos: [0, 21.5, 96],
    target: [0, 20.5, 0],
    up: [0, 1, 0],
    fov: 36,
    group: 'exterior'
  },
  'int-entrance': {
    id: 'int-entrance',
    label: 'Main Entrance View (Closed Stair Side)',
    short: 'Main Entry',
    pos: [2.8, 8.2, 34.0],
    target: [-1.2, 6.8, 19.2],
    up: [0, 1, 0],
    fov: 48,
    group: 'interior',
    floors: { ground: true, first: true, second: true, roof: true }
  },
  'int-veranda': {
    id: 'int-veranda',
    label: 'Veranda to Staircase View',
    short: 'Veranda',
    pos: [5.4, 8.4, 10.6],
    target: [-4.5, 6.8, 15.8],
    up: [0, 1, 0],
    fov: 56,
    group: 'interior',
    floors: { ground: true, first: false, second: false, roof: false }
  },
  'int-stair': {
    id: 'int-stair',
    label: 'Staircase Entrance & Lobby',
    short: 'Stair Access',
    pos: [0.6, 8.2, 15.7],
    target: [-11.5, 6.6, 17.5],
    up: [0, 1, 0],
    fov: 58,
    group: 'interior',
    floors: { ground: true, first: false, second: false, roof: false }
  },
  'int-top-gf': {
    id: 'int-top-gf',
    label: 'Ground Floor Top-Down 3D',
    short: 'GF Top View',
    pos: [0, 68, 0.01],
    target: [0, 3.5, 0],
    up: [0, 0, -1],
    fov: 44,
    group: 'interior',
    floors: { ground: true, first: false, second: false, roof: false }
  }
};

export function getCameraPreset(presetId) {
  return EXTRA_CAMERA_PRESETS[presetId] || CAMERA_PRESETS[presetId] || CAMERA_PRESETS.perspective;
}

function createSceneRig(moodKey, variant) {
  const m = LIGHTING_MOODS[moodKey] || LIGHTING_MOODS.morning;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(m.sky);
  scene.fog = new THREE.Fog(m.fog, 150, 300);

  const hemiLight = new THREE.HemisphereLight(m.hemiSky, m.hemiGround, m.hemiInt);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(m.sunColor, m.sunInt);
  sunLight.position.set(...m.sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.camera.left = -58;
  sunLight.shadow.camera.right = 58;
  sunLight.shadow.camera.top = 60;
  sunLight.shadow.camera.bottom = -38;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xdce7f4, m.fillInt);
  fillLight.position.set(-55, 25, -45);
  scene.add(fillLight);

  const bottomBounce = new THREE.DirectionalLight(0xe6dfd3, 0.48);
  bottomBounce.position.set(0, -60, 15);
  scene.add(bottomBounce);

  // Subtle ambient bounce lights inside veranda & stairwell for clean daytime interior readability
  const stairFill = new THREE.PointLight(0xfff4e0, 18, 24, 1.5);
  stairFill.position.set(-9.0, 9.5, 17.5);
  const verandaFill = new THREE.PointLight(0xfff4e0, 16, 24, 1.5);
  verandaFill.position.set(1.8, 10.2, 12.5);
  scene.add(stairFill, verandaFill);

  // Warm dusk soffit & entrance sconce lights
  const duskPointLights = [];
  for (const py of [11.2, 21.8, 32.3]) {
    const pl = new THREE.PointLight(0xffc980, 0, 26, 1.35);
    pl.position.set(1.8, py, 21.2);
    scene.add(pl);
    duskPointLights.push(pl);
  }
  if (variant === 'modern') {
    const entryL = new THREE.PointLight(0xffc980, 0, 18, 1.5);
    entryL.position.set(-3.7, 8.2, 23.8);
    const entryR = new THREE.PointLight(0xffc980, 0, 18, 1.5);
    entryR.position.set(7.4, 8.2, 23.8);
    scene.add(entryL, entryR);
    duskPointLights.push(entryL, entryR);
  }

  const matLib = createArchitecturalMaterials(variant);
  const house = buildHouseModel(matLib.materials, variant);
  scene.add(house.root);

  return {
    scene,
    hemiLight,
    sunLight,
    fillLight,
    duskPointLights,
    matLib,
    house,
    dispose: () => {
      house.dispose();
      matLib.dispose();
    }
  };
}

function applyMoodToRig(rig, moodKey) {
  const m = LIGHTING_MOODS[moodKey] || LIGHTING_MOODS.morning;
  rig.scene.background.setHex(m.sky);
  rig.scene.fog.color.setHex(m.fog);
  rig.sunLight.color.setHex(m.sunColor);
  rig.sunLight.intensity = m.sunInt;
  rig.sunLight.position.set(...m.sunPos);
  rig.hemiLight.color.setHex(m.hemiSky);
  rig.hemiLight.groundColor.setHex(m.hemiGround);
  rig.hemiLight.intensity = m.hemiInt;
  rig.fillLight.intensity = m.fillInt;
  const warmInt = moodKey === 'dusk' ? 20 : 0;
  rig.duskPointLights.forEach((l) => { l.intensity = warmInt; });
}

const SceneViewer = forwardRef(function SceneViewer(
  {
    activeView,
    floorsVisible,
    explodeAmount,
    showContext,
    showGuides,
    showInteriors = true,
    lightingMood,
    designMode = 'modern',
    compareMode = 'none', // 'none' | 'side-by-side' (3D + 2D view)
    isActive = true,
    onReady,
    onWebGLError
  },
  ref
) {
  const containerRef = useRef(null);
  const splitFracRef = useRef(0.5);
  const [splitFrac, setSplitFrac] = useState(0.5);
  const draggingSplitRef = useRef(false);
  const propsRef = useRef({ designMode, compareMode, isActive });
  propsRef.current = { designMode, compareMode, isActive };

  const stateRef = useRef({
    renderer: null,
    camera: null,
    controls: null,
    rigOriginal: null,
    rigModern: null,
    anim: null,
    explodeCurrent: 0,
    explodeTarget: 0
  });
  const [webglError, setWebglError] = useState(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
    } catch {
      const msg = 'WebGL is unavailable in this browser/device. Please view the 2D Architectural Drawings section.';
      setWebglError(msg);
      onWebGLError?.(msg);
      return;
    }

    const handleContextLost = (e) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 600;
      renderer.setSize(cw, ch);
      stateRef.current.renderFrame?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_MOODS.morning.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const initPreset = CAMERA_PRESETS.perspective;
    const camera = new THREE.PerspectiveCamera(initPreset.fov, w / h, 0.5, 600);
    const initAspect = w / h;
    const initPortraitBoost = initAspect < 1 ? Math.min(2.15, 1.05 / Math.max(0.45, initAspect)) : 1.0;
    const initTgt = new THREE.Vector3(...initPreset.target);
    const initPos = new THREE.Vector3(...initPreset.pos).sub(initTgt).multiplyScalar(initPortraitBoost).add(initTgt);
    camera.position.copy(initPos);
    camera.up.set(...initPreset.up);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 3;
    controls.maxDistance = 260;
    controls.maxPolarAngle = Math.PI * 0.99;
    controls.target.copy(initTgt);
    controls.update();

    const cancelAnim = () => {
      stateRef.current.anim = null;
    };
    controls.addEventListener('start', cancelAnim);

    // Premium presentation uses the Modern Aesthetic model only.
    const rigModern = createSceneRig('morning', 'modern');
    const rigOriginal = rigModern; // shared modern rig alias for common visibility and lighting updates

    stateRef.current = {
      renderer,
      camera,
      controls,
      rigOriginal,
      rigModern,
      anim: null,
      explodeCurrent: 0,
      explodeTarget: 0
    };

    const renderFrame = () => {
      const st = stateRef.current;
      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 600;
      const cm = propsRef.current.compareMode;
      const dm = propsRef.current.designMode;

      if (cm === 'side-by-side') {
        const halfW = Math.floor(cw / 2);
        const sideAspect = halfW / Math.max(1, ch);
        if (Math.abs(st.camera.aspect - sideAspect) > 0.002) {
          st.camera.aspect = sideAspect;
          st.camera.updateProjectionMatrix();
        }
        st.renderer.setScissorTest(true);
        st.renderer.setViewport(0, 0, halfW, ch);
        st.renderer.setScissor(0, 0, halfW, ch);
        st.renderer.render(st.rigModern.scene, st.camera);
        st.renderer.setScissorTest(false);
      } else {
        const fullAspect = cw / Math.max(1, ch);
        if (Math.abs(st.camera.aspect - fullAspect) > 0.002) {
          st.camera.aspect = fullAspect;
          st.camera.updateProjectionMatrix();
        }
        st.renderer.setScissorTest(false);
        st.renderer.setViewport(0, 0, cw, ch);
        st.renderer.render(st.rigModern.scene, st.camera);
      }
    };

    let frameId = 0;
    let firstFrameDone = false;
    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const st = stateRef.current;

      if (st.anim) {
        const elapsed = (now - st.anim.startTime) / st.anim.duration;
        const t = Math.min(1, elapsed);
        const e = easeOutCubic(t);
        camera.position.lerpVectors(st.anim.startPos, st.anim.endPos, e);
        controls.target.lerpVectors(st.anim.startTarget, st.anim.endTarget, e);
        camera.up.lerpVectors(st.anim.startUp, st.anim.endUp, e).normalize();
        const nextFov = st.anim.startFov + (st.anim.endFov - st.anim.startFov) * e;
        if (Math.abs(camera.fov - nextFov) > 0.01) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
        if (t >= 1) st.anim = null;
      }

      if (Math.abs(st.explodeCurrent - st.explodeTarget) > 0.005) {
        st.explodeCurrent += (st.explodeTarget - st.explodeCurrent) * 0.18;
        const gap = st.explodeCurrent;
        for (const rig of [st.rigOriginal, st.rigModern]) {
          rig.house.floors.ground.position.y = 0;
          rig.house.floors.first.position.y = gap * 1.0;
          rig.house.floors.second.position.y = gap * 2.0;
          rig.house.floors.roof.position.y = gap * 3.0;
          rig.house.guides.scale.y = 1 + (gap * 3.0) / 44;
        }
      }

      controls.update();
      if (propsRef.current.isActive) {
        renderFrame();
      }

      if (!firstFrameDone) {
        firstFrameDone = true;
        onReady?.();
      }
    };
    stateRef.current.renderFrame = renderFrame;
    frameId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!containerRef.current) return;
      const nw = containerRef.current.clientWidth;
      const nh = containerRef.current.clientHeight;
      if (nw < 10 || nh < 10) return;
      renderer.setSize(nw, nh);
      renderFrame();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', cancelAnim);
      controls.dispose();
      rigModern.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flyToPreset = (presetId, explodeOverride) => {
    const st = stateRef.current;
    if (!st.camera || !st.controls) return;
    const p = getCameraPreset(presetId);
    const expVal = typeof explodeOverride === 'number' ? explodeOverride : st.explodeTarget;
    const explodeLift = expVal * 1.5;
    const aspect = st.camera.aspect || 1.4;
    const portraitBoost = aspect < 1 ? Math.min(2.15, 1.05 / Math.max(0.45, aspect)) : 1.0;
    const explodeBoost = 1 + (expVal / 14) * 0.65;
    const distScale = portraitBoost * explodeBoost;

    const tgt = new THREE.Vector3(p.target[0], p.target[1] + explodeLift, p.target[2]);
    const basePos = new THREE.Vector3(p.pos[0], p.pos[1] + (presetId === 'bottom' ? 0 : explodeLift * 0.6), p.pos[2]);
    const offset = basePos.clone().sub(tgt).multiplyScalar(distScale);
    const endPos = tgt.clone().add(offset);

    st.anim = {
      startTime: performance.now(),
      duration: 620,
      startPos: st.camera.position.clone(),
      endPos,
      startTarget: st.controls.target.clone(),
      endTarget: tgt,
      startUp: st.camera.up.clone(),
      endUp: new THREE.Vector3(...p.up).normalize(),
      startFov: st.camera.fov,
      endFov: p.fov
    };
  };

  useImperativeHandle(ref, () => ({
    flyTo: flyToPreset,
    captureScreenshot: async (viewLabel = 'Perspective View', forceComparison = false) => {
      const st = stateRef.current;
      const container = containerRef.current;
      if (!st.renderer || !st.camera || !container) return null;

      const renderer = st.renderer;
      const canvas = renderer.domElement;
      const out = document.createElement('canvas');
      const useCompare = forceComparison || propsRef.current.compareMode !== 'none';
      const sourceWidth = canvas.width;
      const sourceHeight = canvas.height;
      out.width = sourceWidth;
      out.height = sourceHeight;
      const ctx = out.getContext('2d');
      if (!ctx) return null;

      if (useCompare) {
        const halfW = Math.floor(sourceWidth / 2);
        const logicalHalf = (container.clientWidth || 800) / 2;
        const logicalHeight = container.clientHeight || 600;
        const originalAspect = st.camera.aspect;
        st.camera.aspect = logicalHalf / logicalHeight;
        st.camera.updateProjectionMatrix();

        renderer.setScissorTest(true);
        renderer.setViewport(0, 0, logicalHalf, logicalHeight);
        renderer.setScissor(0, 0, logicalHalf, logicalHeight);
        renderer.clear();
        renderer.render(st.rigModern.scene, st.camera);
        renderer.setScissorTest(false);
        ctx.fillStyle = '#FCFBF8';
        ctx.fillRect(0, 0, sourceWidth, sourceHeight);
        ctx.drawImage(canvas, 0, 0, halfW, sourceHeight);

        // Render the real floor-plan SVG into the right half of the export.
        const planSvg = document.getElementById('svg-ground');
        if (!planSvg) {
          st.camera.aspect = originalAspect;
          st.camera.updateProjectionMatrix();
          return null;
        }
        const svgClone = planSvg.cloneNode(true);
        svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svgClone.setAttribute('width', String(halfW));
        svgClone.setAttribute('height', String(sourceHeight));
        const svgText = new XMLSerializer().serializeToString(svgClone);
        const svgUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }));
        try {
          const planImage = new Image();
          await new Promise((resolve, reject) => {
            planImage.onload = resolve;
            planImage.onerror = reject;
            planImage.src = svgUrl;
          });
          const scale = Math.min(halfW / planImage.width, sourceHeight / planImage.height);
          const drawW = planImage.width * scale;
          const drawH = planImage.height * scale;
          ctx.drawImage(planImage, halfW + (halfW - drawW) / 2, (sourceHeight - drawH) / 2, drawW, drawH);
        } finally {
          URL.revokeObjectURL(svgUrl);
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(halfW - 2, 0, 4, sourceHeight);
        ctx.font = `700 ${Math.max(13, Math.round(sourceHeight * 0.022))}px Arial, sans-serif`;
        ctx.fillStyle = 'rgba(30,33,36,0.82)';
        ctx.fillRect(16, 16, 150, 36);
        ctx.fillRect(halfW + 16, 16, 165, 36);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('MODERN 3D', 28, 40);
        ctx.fillText('2D FLOOR PLAN', halfW + 28, 40);
        st.camera.aspect = originalAspect;
        st.camera.updateProjectionMatrix();
      } else {
        renderer.setScissorTest(false);
        renderer.render(
          propsRef.current.designMode === 'original' ? st.rigOriginal.scene : st.rigModern.scene,
          st.camera
        );
        ctx.drawImage(canvas, 0, 0);
      }

      const barH = Math.max(56, Math.round(out.height * 0.072));
      ctx.fillStyle = 'rgba(249, 247, 243, 0.97)';
      ctx.fillRect(0, out.height - barH, out.width, barH);
      ctx.strokeStyle = '#6E8272';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, out.height - barH);
      ctx.lineTo(out.width, out.height - barH);
      ctx.stroke();
      const pad = Math.round(out.width * 0.022);
      const modeText = useCompare ? 'Modern 3D / 2D Drawing Comparison' : 'Modern 3D';
      ctx.fillStyle = '#1E2124';
      ctx.font = `600 ${Math.max(14, Math.round(barH * 0.34))}px Arial, sans-serif`;
      ctx.fillText(`${PROJECT_INFO.name} · ${viewLabel} · ${modeText}`, pad, out.height - barH * 0.54);
      ctx.fillStyle = '#5B5750';
      ctx.font = `400 ${Math.max(10, Math.round(barH * 0.21))}px monospace`;
      ctx.fillText(`38'-0" × 45'-0" G+2 North-Facing | ${PROJECT_INFO.revision} | Architectural Concept Reference`, pad, out.height - barH * 0.2);
      return out.toDataURL('image/png');
    }
  }));

  useEffect(() => {
    if (!stateRef.current.camera) return;
    if (activeView) flyToPreset(activeView.id || activeView);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);

  useEffect(() => {
    if (!isActive || !stateRef.current.renderer || !containerRef.current) return;
    const nw = containerRef.current.clientWidth || 800;
    const nh = containerRef.current.clientHeight || 600;
    if (nw >= 10 && nh >= 10) {
      stateRef.current.renderer.setSize(nw, nh);
      stateRef.current.renderFrame?.();
    }
  }, [isActive, compareMode]);

  useEffect(() => {
    const st = stateRef.current;
    for (const rig of [st.rigOriginal, st.rigModern]) {
      if (!rig) continue;
      rig.house.floors.ground.visible = !!floorsVisible.ground;
      rig.house.floors.first.visible = !!floorsVisible.first;
      rig.house.floors.second.visible = !!floorsVisible.second;
      rig.house.floors.roof.visible = !!floorsVisible.roof;
      rig.house.foundation.visible = !!floorsVisible.ground;
    }
  }, [floorsVisible]);

  useEffect(() => {
    const prev = stateRef.current.explodeTarget;
    stateRef.current.explodeTarget = explodeAmount;
    if (stateRef.current.camera && Math.abs(explodeAmount - prev) >= 4) {
      flyToPreset(activeView?.id || 'perspective', explodeAmount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [explodeAmount]);

  useEffect(() => {
    const st = stateRef.current;
    for (const rig of [st.rigOriginal, st.rigModern]) {
      if (rig) rig.house.context.visible = showContext;
    }
  }, [showContext]);

  useEffect(() => {
    const st = stateRef.current;
    for (const rig of [st.rigOriginal, st.rigModern]) {
      if (rig) rig.house.guides.visible = showGuides;
    }
  }, [showGuides]);

  useEffect(() => {
    const st = stateRef.current;
    if (st.rigModern?.house?.interiors) {
      st.rigModern.house.interiors.forEach((grp) => {
        grp.visible = showInteriors;
      });
    }
  }, [showInteriors]);

  useEffect(() => {
    const st = stateRef.current;
    if (!st.rigOriginal || !st.rigModern || !st.renderer) return;
    applyMoodToRig(st.rigOriginal, lightingMood);
    applyMoodToRig(st.rigModern, lightingMood);
    st.renderer.toneMappingExposure = (LIGHTING_MOODS[lightingMood] || LIGHTING_MOODS.morning).exposure;
  }, [lightingMood]);

  // Split slider drag listeners
  const onSplitPointerDown = (e) => {
    e.stopPropagation();
    draggingSplitRef.current = true;
    const onMove = (ev) => {
      if (!draggingSplitRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const frac = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / Math.max(1, rect.width)));
      splitFracRef.current = frac;
      setSplitFrac(frac);
    };
    const onUp = () => {
      draggingSplitRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
  };

  if (webglError) {
    return (
      <div className="webgl-fallback">
        <h3>3D Viewer Unavailable</h3>
        <p>{webglError}</p>
      </div>
    );
  }

  return (
    <div className="scene-viewer-wrap">
      <div
        ref={containerRef}
        className="three-canvas-host"
        aria-label="Interactive 3D architectural model of Samsher Residence"
      />

      {/* Keep the canonical SVG mounted for deterministic PNG/PDF exports, even in 3D-only mode. */}
      {compareMode !== 'side-by-side' && (
        <div aria-hidden="true" style={{ position: 'fixed', left: '-100000px', top: 0, width: 900, height: 1100, overflow: 'hidden', pointerEvents: 'none' }}>
          <FloorPlanSVG planId="ground" showDims={true} showGrid={true} showTags={true} />
        </div>
      )}

      {compareMode === 'side-by-side' && (
        <>
          <div className="drawing-compare-pane side-plan-pane">
            <div className="drawing-compare-heading">GROUND FLOOR · A-101</div>
            <FloorPlanSVG planId="ground" showDims={true} showGrid={true} showTags={true} />
          </div>
          <div className="compare-pill left">Modern 3D</div>
          <div className="compare-pill right">2D Floor Plan</div>
          <div className="sbs-center-line" />
        </>
      )}
    </div>
  );
});

export default SceneViewer;
