/* ==========================================================================
   TAIPEI 101 AI HUB — Static 3D Rooftop Sky-Deck & Taipei 101 Panorama World
   ========================================================================== */

import { AI_ROSTER } from '../config/roster.js';

export function createColorCache(hexToVec3) {
  const cache = {};
  return function C(hex) {
    if (!cache[hex]) cache[hex] = hexToVec3 ? hexToVec3(hex) : [0.5, 0.5, 0.5];
    return cache[hex];
  };
}

export function buildStaticWorld(C) {
  const items = [];
  const add = (mesh, x, y, z, sx, sy, sz, hex, opts = {}) => {
    items.push({
      mesh, x, y, z, sx, sy, sz,
      static: true,
      rx: opts.rx || 0,
      ry: opts.ry || 0,
      rz: opts.rz || 0,
      rgb: C(hex),
      rough: opts.rough !== undefined ? opts.rough : 0.38,
      emissive: opts.emissive || 0,
      alpha: opts.alpha !== undefined ? opts.alpha : 1,
      matType: opts.matType || 0,
      castShadow: opts.castShadow !== undefined ? opts.castShadow : true
    });
  };

  // ------------------------------------------------------------------------
  // 1. Distant Taipei Basin Landscape, Winding River & Smooth Lush Hills
  // ------------------------------------------------------------------------
  add('cyl', 0, -8.6, 0, 220, 0.8, 220, '#7ea892', { rough: 0.9, castShadow: false });
  add('panel', 0, -8.12, -36, 210, 0.15, 16, '#5aa9c4', { ry: 0.11, rough: 0.18, castShadow: false });
  add('capsule', 8, -7.9, -34.5, 2.4, 0.55, 0.85, '#ffffff', { rz: Math.PI * 0.5, ry: 0.11, rough: 0.2, castShadow: false });
  add('rboxSoft', 8.1, -7.5, -34.5, 1.2, 0.45, 0.65, '#1d4ed8', { ry: 0.11, rough: 0.25, castShadow: false });

  const hills = [
    [28, -9.5, 12, 24, 15, 22, '#2d6a52'],
    [35, -9.5, 2, 20, 18, 20, '#255c47'],
    [21, -9.5, 24, 22, 12.5, 18, '#397d62'],
    [-34, -10.5, -36, 28, 12, 22, '#4d7c73'],
    [38, -10.0, -28, 26, 13, 22, '#3b6e63']
  ];
  hills.forEach(([hx, hy, hz, sx, sy, sz, col]) => {
    add('sphere', hx, hy, hz, sx, sy, sz, col, { rough: 0.88, castShadow: false });
  });

  // ------------------------------------------------------------------------
  // 2. HIGH-CRAFT 3D TAIPEI 101 TOWER (North-West Vista at x=-18.5, z=-28)
  // ------------------------------------------------------------------------
  const tx = -18.5, tz = -28.0;
  add('bambooBase', tx, -4.2, tz, 9.2, 7.6, 9.2, '#2b6e69', { matType: 3, rough: 0.22, castShadow: false });
  add('rbox', tx + 5.8, -6.2, tz + 1.5, 5.2, 3.8, 7.5, '#d6cfc2', { rough: 0.5, castShadow: false });

  for (let seg = 0; seg < 8; seg++) {
    const sy = 1.05 + seg * 3.05;
    const sc = 1 - seg * 0.032;
    const w = 6.5 * sc;
    add('bambooTier', tx, sy, tz, w, 2.92, w, '#368f8b', { matType: 3, rough: 0.18, castShadow: false });
    add('rbox', tx, sy + 1.48, tz, w * 0.98, 0.16, w * 0.98, '#e8c468', { rough: 0.24, emissive: 0.22, castShadow: false });

    const halfW = w * 0.49;
    [
      [tx, tz + halfW, 0],
      [tx, tz - halfW, 0],
      [tx + halfW, tz, Math.PI * 0.5],
      [tx - halfW, tz, Math.PI * 0.5]
    ].forEach(([mx, mz, mry]) => {
      add('thinRing', mx, sy + 1.32, mz, 0.85 * sc, 0.85 * sc, 0.85 * sc, '#e9c46a', {
        rx: Math.PI * 0.5, ry: mry, rough: 0.22, emissive: 0.18, castShadow: false
      });
    });
  }

  [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([cx, cz]) => {
    add('cyl', tx + cx, 26.2, tz + cz, 0.08, 2.2, 0.08, '#cbd5e1', { castShadow: false });
  });
  add('bambooTier', tx, 25.6, tz, 4.1, 3.2, 4.1, '#67d5c8', { alpha: 0.44, rough: 0.1, castShadow: false });
  add('bambooTier', tx, 28.1, tz, 2.5, 1.9, 2.5, '#2f7e7a', { rough: 0.2, castShadow: false });
  add('cyl', tx, 30.2, tz, 1.15, 2.4, 1.15, '#cde5e2', { rough: 0.22, castShadow: false });
  add('taperLeg', tx, 33.4, tz, 0.42, 4.6, 0.42, '#eef7f6', { rx: Math.PI, rough: 0.18, emissive: 0.25, castShadow: false });

  add('bambooBase', -7.2, 4.0, -31.5, 6.2, 24.0, 5.4, '#4e8098', { ry: 0.42, matType: 3, rough: 0.16, castShadow: false });
  const xinyiBuildings = [
    [-30, 1.5, -24, 5.6, 19, 5.6, '#567d8f', 3],
    [6.5, 0.0, -29.5, 6.8, 16, 5.2, '#d8cab2', 0],
    [15.5, 2.2, -27.5, 5.8, 20.5, 5.4, '#5b8299', 3],
    [24.5, 0.8, -22.0, 6.0, 17.5, 5.8, '#cbb99d', 0],
    [27.5, -0.2, -9.5, 5.6, 15.5, 5.6, '#4f7587', 3],
    [-27.5, 0.0, -9.0, 5.4, 16.0, 5.4, '#6b8796', 3]
  ];
  xinyiBuildings.forEach(([bx, by, bz, bw, bh, bd, bcol, mt]) => {
    add('rbox', bx, by, bz, bw, bh, bd, bcol, { matType: mt, rough: 0.28, castShadow: false });
  });
  add('sphere', 6.5, 8.2, -29.5, 4.2, 3.2, 4.2, '#2d6a4f', { rough: 0.35, castShadow: false });

  // ------------------------------------------------------------------------
  // 3. Rooftop Sky-Deck Architectural Platform, Wood Planks & Glass Balustrades
  // ------------------------------------------------------------------------
  add('rbox', 0, -0.62, 0, 30.4, 1.0, 30.4, '#cfc5b4', { rough: 0.65, castShadow: false });
  add('panel', 0, -0.06, 0, 29.2, 0.14, 29.2, '#d8b692', { matType: 1, rough: 0.55, castShadow: false });

  for (let i = -14; i <= 14; i += 3.5) {
    add('cyl', i, 0.55, -14.45, 0.12, 1.1, 0.12, '#c8a45d', { rough: 0.25 });
    add('cyl', i, 0.55, 14.45, 0.12, 1.1, 0.12, '#c8a45d', { rough: 0.25 });
    add('cyl', -14.45, 0.55, i, 0.12, 1.1, 0.12, '#c8a45d', { rough: 0.25 });
    add('cyl', 14.45, 0.55, i, 0.12, 1.1, 0.12, '#c8a45d', { rough: 0.25 });
  }
  add('cyl', 0, 1.1, -14.45, 0.1, 29.0, 0.1, '#d4b26a', { rz: Math.PI * 0.5, rough: 0.22 });
  add('cyl', 0, 1.1, 14.45, 0.1, 29.0, 0.1, '#d4b26a', { rz: Math.PI * 0.5, rough: 0.22 });
  add('cyl', -14.45, 1.1, 0, 0.1, 29.0, 0.1, '#d4b26a', { rx: Math.PI * 0.5, rough: 0.22 });
  add('cyl', 14.45, 1.1, 0, 0.1, 29.0, 0.1, '#d4b26a', { rx: Math.PI * 0.5, rough: 0.22 });

  // ------------------------------------------------------------------------
  // 4. Zone `pool`: 101 Rooftop Infinity Pool, Resort Loungers, Parasol & Palms
  // ------------------------------------------------------------------------
  add('rbox', -10.3, 0.12, -11.1, 6.6, 0.24, 5.8, '#f3eee4', { rough: 0.55 });
  add('rbox', 9.2, 0.12, -11.1, 8.8, 0.24, 5.8, '#f3eee4', { rough: 0.55 });
  add('rbox', -1.1, 0.12, -13.45, 11.8, 0.24, 1.1, '#f3eee4', { rough: 0.55 });
  add('rbox', -1.1, 0.12, -8.75, 11.8, 0.24, 1.1, '#f3eee4', { rough: 0.55 });
  add('panel', -1.1, 0.01, -11.1, 11.6, 0.04, 3.8, '#1b8fa3', { rough: 0.3, castShadow: false });
  add('panel', -1.1, 0.18, -11.1, 11.5, 0.04, 3.7, '#38c6d9', {
    matType: 2, alpha: 0.82, rough: 0.1, castShadow: false
  });

  add('rbox', -7.8, 0.07, -7.8, 2.2, 0.14, 0.8, '#c69563', { rough: 0.5 });
  add('cyl', -8.85, 1.3, -8.25, 0.22, 2.6, 0.22, '#f4efe6', { rough: 0.35 });
  add('cyl', -6.75, 1.3, -8.25, 0.22, 2.6, 0.22, '#f4efe6', { rough: 0.35 });
  add('rboxSoft', -7.8, 2.55, -8.25, 2.75, 0.48, 0.48, '#235b94', { rough: 0.28 });

  [6.6, 8.3].forEach((lx) => {
    add('rboxSoft', lx, 0.34, -11.5, 0.92, 0.18, 1.95, '#ffffff', { rough: 0.3 });
    add('rboxSoft', lx, 0.62, -12.32, 0.88, 0.16, 0.72, '#ffffff', { rx: 0.55, rough: 0.3 });
    add('capsule', lx, 0.78, -12.5, 0.22, 0.45, 0.22, '#38bdf8', { rz: Math.PI * 0.5, rough: 0.4 });
  });
  add('cyl', 7.45, 1.35, -10.3, 0.09, 2.4, 0.09, '#a47148', { rough: 0.45 });
  add('cone', 7.45, 2.55, -10.3, 2.5, 0.68, 2.5, '#f4a261', { rough: 0.45 });

  const addPalmTree = (px, pz, lean) => {
    for (let s = 0; s < 5; s++) {
      const t = s / 4;
      add('taperLeg', px + lean * t * t, 0.32 + s * 0.52, pz, 0.38 - s * 0.04, 0.6, 0.38 - s * 0.04, '#8d5b3c', {
        rz: -lean * t * 0.35, rough: 0.7
      });
    }
    const topX = px + lean, topY = 2.85;
    add('sphere', topX + 0.14, topY - 0.12, pz + 0.1, 0.24, 0.24, 0.24, '#5c3a21', { rough: 0.5 });
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2 + 0.3;
      add('sphere', topX + Math.cos(ang) * 0.92, topY + 0.05, pz + Math.sin(ang) * 0.92, 1.75, 0.16, 0.48, '#2d8a4e', {
        ry: -ang, rz: -0.28, rough: 0.42
      });
    }
  };
  addPalmTree(-12.6, -12.4, 0.35);
  addPalmTree(12.2, -12.4, -0.32);

  // ------------------------------------------------------------------------
  // 5. Zone `meeting`: Central Plush Circular Carpet, Round Walnut Table & Tub Sofas
  // ------------------------------------------------------------------------
  add('cyl', 0, 0.02, -3.4, 9.6, 0.05, 7.2, '#24354f', { matType: 4, rough: 0.9, castShadow: false });
  add('cyl', 0, 0.08, -3.4, 1.35, 0.08, 1.35, '#c8a45d', { rough: 0.22 });
  add('cyl', 0, 0.42, -3.4, 0.36, 0.68, 0.36, '#4a3525', { rough: 0.4 });
  add('cyl', 0, 0.78, -3.4, 2.55, 0.12, 2.55, '#8c5832', { rough: 0.28 });
  add('cyl', 0, 0.86, -3.4, 0.55, 0.06, 0.55, '#1e293b', { rough: 0.2 });
  add('cone', 0, 1.15, -3.4, 0.36, 0.55, 0.36, '#38bdf8', { emissive: 0.85, alpha: 0.75, castShadow: false });

  [
    [-2.25, -4.45, 0.65],
    [2.25, -4.45, -0.65],
    [-2.25, -2.35, 2.45],
    [2.25, -2.35, -2.45]
  ].forEach(([cx, cz, cry]) => {
    add('cyl', cx, 0.18, cz, 0.14, 0.34, 0.14, '#c8a45d', { rough: 0.25 });
    add('cyl', cx, 0.38, cz, 1.08, 0.22, 1.08, '#b84a39', { rough: 0.55 });
    add('rboxSoft', cx - Math.sin(cry) * 0.34, 0.68, cz - Math.cos(cry) * 0.34, 1.06, 0.48, 0.36, '#c85543', {
      ry: cry, rough: 0.52
    });
    add('sphere', cx, 0.52, cz, 0.84, 0.2, 0.84, '#e07a5f', { rough: 0.6 });
  });

  add('cyl', -3.7, 0.48, -6.2, 0.1, 0.95, 0.1, '#475569', { rough: 0.25 });
  add('cyl', -2.7, 0.48, -6.2, 0.1, 0.95, 0.1, '#475569', { rough: 0.25 });
  add('rbox', -3.2, 1.18, -6.2, 2.3, 1.15, 0.12, '#0f172a', { rough: 0.18 });
  add('panel', -3.2, 1.18, -6.12, 2.1, 0.95, 0.03, '#1d4ed8', { emissive: 0.72, rough: 0.1 });

  // ------------------------------------------------------------------------
  // 6. Zone `cafe`: Taiwan Bubble-Tea (珍珠奶茶) & Espresso Sky Bar
  // ------------------------------------------------------------------------
  add('rboxSoft', 10.6, 0.52, -4.7, 3.5, 1.04, 1.15, '#7c4d2b', { rough: 0.42 });
  add('rbox', 10.6, 1.08, -4.7, 3.68, 0.12, 1.3, '#f8fafc', { rough: 0.16 });
  add('rboxSoft', 11.4, 1.44, -4.7, 0.88, 0.62, 0.68, '#cbd5e1', { rough: 0.14 });
  add('cyl', 11.4, 1.8, -4.7, 0.72, 0.1, 0.52, '#94a3b8', { rough: 0.16 });

  [9.5, 10.05].forEach((bx, bi) => {
    add('taperLeg', bx, 1.3, -4.55, 0.24, 0.34, 0.24, '#e6be8a', { rx: Math.PI, rough: 0.22 });
    add('sphere', bx, 1.47, -4.55, 0.24, 0.16, 0.24, '#ffffff', { alpha: 0.75, rough: 0.1 });
    add('cyl', bx + 0.03, 1.58, -4.55, 0.035, 0.28, 0.035, bi === 0 ? '#ef4444' : '#10b981', { rz: -0.18 });
  });

  add('cyl', 7.3, 0.42, -3.3, 0.12, 0.82, 0.12, '#64748b', { rough: 0.25 });
  add('cyl', 7.3, 0.85, -3.3, 1.35, 0.09, 1.35, '#f1ede4', { rough: 0.22 });
  [[6.3, -3.3], [8.3, -3.3], [7.3, -2.3]].forEach(([sx, sz]) => {
    add('cyl', sx, 0.28, sz, 0.08, 0.55, 0.08, '#64748b', { rough: 0.25 });
    add('cyl', sx, 0.58, sz, 0.48, 0.14, 0.48, '#d97706', { rough: 0.45 });
  });

  // ------------------------------------------------------------------------
  // 7. Zone `ceo`: CEO Executive Glass Suite ("執行長 FREEWIND")
  // ------------------------------------------------------------------------
  add('rbox', -10.1, 0.02, 4.75, 6.8, 0.05, 6.3, '#2d3246', { matType: 4, rough: 0.88, castShadow: false });
  add('rboxSoft', -11.4, 0.42, 4.0, 0.75, 0.84, 1.25, '#5c3d28', { rough: 0.38 });
  add('rboxSoft', -9.0, 0.42, 4.0, 0.75, 0.84, 1.25, '#5c3d28', { rough: 0.38 });
  add('rboxSoft', -10.2, 0.86, 4.0, 3.45, 0.14, 1.45, '#f5f0e6', { rough: 0.22 });
  add('rbox', -10.2, 0.52, 3.32, 2.2, 0.45, 0.08, '#182232', { rough: 0.2 });

  add('rbox', -10.75, 1.28, 3.72, 1.05, 0.62, 0.08, '#0f172a', { ry: 0.18, rough: 0.15 });
  add('panel', -10.73, 1.28, 3.77, 0.96, 0.52, 0.03, '#f59e0b', { ry: 0.18, emissive: 0.75 });
  add('rbox', -9.65, 1.28, 3.72, 1.05, 0.62, 0.08, '#0f172a', { ry: -0.18, rough: 0.15 });
  add('panel', -9.67, 1.28, 3.77, 0.96, 0.52, 0.03, '#38bdf8', { ry: -0.18, emissive: 0.75 });

  add('thinRing', -10.2, 2.35, 4.3, 1.45, 1.45, 1.45, '#eab308', { rx: Math.PI * 0.5, rough: 0.16, emissive: 0.35 });
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    add('sphere', -10.2 + Math.cos(a) * 0.7, 2.48, 4.3 + Math.sin(a) * 0.7, 0.18, 0.18, 0.18, '#fef08a', { emissive: 0.9 });
  }

  add('panel', -6.65, 0.95, 4.75, 0.08, 1.85, 6.2, '#a8d5e5', { alpha: 0.28, rough: 0.08, castShadow: false });
  add('panel', -10.1, 0.95, 1.62, 6.8, 1.85, 0.08, '#a8d5e5', { alpha: 0.28, rough: 0.08, castShadow: false });
  add('cyl', -6.65, 1.88, 4.75, 0.09, 6.2, 0.09, '#c8a45d', { rx: Math.PI * 0.5, rough: 0.22 });
  add('cyl', -10.1, 1.88, 1.62, 0.09, 6.8, 0.09, '#c8a45d', { rz: Math.PI * 0.5, rough: 0.22 });

  // ------------------------------------------------------------------------
  // 8. All 8 Detailed AI Workstations
  // ------------------------------------------------------------------------
  AI_ROSTER.forEach((r, idx) => {
    const { x, z, rug } = r.desk;

    add('rbox', x, 0.02, z + 0.15, 4.4, 0.04, 3.7, rug, { matType: 4, rough: 0.88, castShadow: false });
    add('rboxSoft', x, 0.76, z - 0.18, 2.45, 0.11, 1.08, '#8a5a36', { rough: 0.32 });
    [[-1.05, -0.56], [1.05, -0.56], [-1.05, 0.2], [1.05, 0.2]].forEach(([lx, lz]) => {
      add('taperLeg', x + lx, 0.38, z + lz, 0.1, 0.74, 0.1, '#cbd5e1', { rough: 0.2 });
    });

    add('cyl', x, 0.96, z - 0.48, 0.09, 0.34, 0.09, '#475569', { rough: 0.22 });
    add('rboxSoft', x, 1.24, z - 0.38, 1.58, 0.86, 0.09, '#111827', { rough: 0.16 });
    add('rbox', x, 0.83, z + 0.08, 0.68, 0.03, 0.24, '#e2e8f0', { rough: 0.3 });
    add('cyl', x + 0.78, 0.9, z + 0.05, 0.13, 0.18, 0.13, '#ffffff', { rough: 0.2 });

    const chairZ = z + 1.55;
    add('cyl', x, 0.06, chairZ, 0.52, 0.06, 0.52, '#334155', { rough: 0.3 });
    add('cyl', x, 0.24, chairZ, 0.09, 0.34, 0.09, '#64748b', { rough: 0.22 });
    add('rboxSoft', x, 0.44, chairZ, 0.74, 0.13, 0.72, '#1e293b', { rough: 0.48 });
    add('rboxSoft', x, 0.82, chairZ + 0.28, 0.68, 0.68, 0.13, '#1e293b', { rx: -0.14, rough: 0.48 });

    if (idx % 2 === 0) {
      add('rboxSoft', x - 1.68, 0.88, z - 0.82, 0.82, 1.72, 0.82, '#1e293b', { rough: 0.26 });
      add('panel', x - 1.68, 1.35, z - 0.39, 0.48, 0.09, 0.03, '#10b981', { emissive: 0.9 });
      add('panel', x - 1.68, 1.15, z - 0.39, 0.48, 0.09, 0.03, '#38bdf8', { emissive: 0.85 });
    } else {
      add('rboxSoft', x + 1.68, 0.86, z - 0.85, 1.05, 1.68, 0.52, '#9c6644', { rough: 0.42 });
      add('rbox', x + 1.52, 1.25, z - 0.72, 0.36, 0.36, 0.34, '#ef4444', { rough: 0.4 });
      add('rbox', x + 1.86, 1.23, z - 0.72, 0.28, 0.32, 0.34, '#3b82f6', { rough: 0.4 });
      add('rbox', x + 1.68, 0.72, z - 0.72, 0.55, 0.34, 0.34, '#f59e0b', { rough: 0.4 });
    }

    const px = idx % 2 === 0 ? x + 1.62 : x - 1.62;
    const pz = z + 1.12;
    add('taperLeg', px, 0.26, pz, 0.46, 0.52, 0.46, '#f8fafc', { rx: Math.PI, rough: 0.25 });
    add('sphere', px, 0.72, pz, 0.68, 0.58, 0.68, '#2d8a4e', { rough: 0.45 });
    add('sphere', px + 0.16, 0.96, pz - 0.1, 0.48, 0.46, 0.48, '#3da35d', { rough: 0.45 });
    add('sphere', px - 0.15, 0.88, pz + 0.12, 0.44, 0.42, 0.44, '#246e3e', { rough: 0.45 });

    add('panel', x, 0.86, z - 1.62, 4.3, 1.62, 0.07, '#cce7f0', { alpha: 0.28, rough: 0.08, castShadow: false });
    add('cyl', x, 1.68, z - 1.62, 0.07, 4.35, 0.07, '#c8a45d', { rz: Math.PI * 0.5, rough: 0.24 });
  });

  return items;
}
