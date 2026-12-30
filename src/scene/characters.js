/* ==========================================================================
   TAIPEI 101 AI HUB — Designer-Toy Characters, Autonomous AI & Dynamic Items
   ========================================================================== */

import { AI_ROSTER, WAYPOINTS } from '../config/roster.js';

export function createSimAgents() {
  const simAgents = [
    {
      id: 'Boss',
      name: '執行長 FREEWIND',
      title: '總裁拍板人',
      isBoss: true,
      accessory: 'royal_crown',
      x: -10.2,
      z: 5.1,
      targetX: -10.2,
      targetZ: 5.1,
      facing: 0,
      walkPhase: 0,
      inPool: false,
      currentZone: 'ceo',
      suitColor: '#1a2232',
      accentColor: '#f5b942',
      headColor: '#252f42',
      eyeColor: '#fde047',
      speech: '監督團隊上班中',
      userOverrideTimer: 0,
      nextMoveTimer: 320
    },
    ...AI_ROSTER.map((r, idx) => ({
      id: r.id,
      name: r.name,
      title: r.title,
      isBoss: false,
      accessory: r.accessory,
      roster: r,
      x: r.desk.x,
      z: r.desk.z + 1.15,
      targetX: r.desk.x,
      targetZ: r.desk.z + 1.15,
      facing: Math.PI,
      walkPhase: idx * 1.1,
      inPool: false,
      currentZone: r.homeZone,
      suitColor: r.desk.suitColor,
      accentColor: r.desk.accentColor,
      headColor: r.desk.headColor,
      eyeColor: r.desk.eyeColor,
      speech: '',
      userOverrideTimer: 0,
      nextMoveTimer: 90 + idx * 55
    }))
  ];

  const gb = simAgents.find((a) => a.id === 'Grok Bot');
  if (gb) {
    gb.x = WAYPOINTS.poolSwim1.x;
    gb.z = WAYPOINTS.poolSwim1.z;
    gb.targetX = WAYPOINTS.poolSwim2.x;
    gb.targetZ = WAYPOINTS.poolSwim2.z;
    gb.inPool = true;
    gb.currentZone = 'pool';
    gb.speech = '泳池巡邏待命中 🏊';
  }

  const mu = simAgents.find((a) => a.id === 'Muse');
  if (mu) {
    mu.x = WAYPOINTS.cafeTable.x;
    mu.z = WAYPOINTS.cafeTable.z;
    mu.targetX = WAYPOINTS.cafeBar.x;
    mu.targetZ = WAYPOINTS.cafeBar.z;
    mu.currentZone = 'cafe';
    mu.speech = '喝珍奶整理採購清單 ☕';
  }

  return simAgents;
}

export function applyHandoffToSimulation(simAgents, handoffState) {
  simAgents.forEach((ag) => {
    if (ag.isBoss) return;
    if (handoffState.currentBaton && ag.id === handoffState.currentBaton) {
      ag.inPool = false;
      ag.targetX = ag.roster.desk.x;
      ag.targetZ = ag.roster.desk.z + 1.15;
      ag.currentZone = 'meeting';
      ag.speech = '🔥 接棒趕工中！';
    } else if (handoffState.lastSigner && ag.id === handoffState.lastSigner) {
      ag.inPool = false;
      ag.targetX = WAYPOINTS.meetingW.x;
      ag.targetZ = WAYPOINTS.meetingW.z;
      ag.currentZone = 'meeting';
      ag.speech = '✓ 剛寫完交接本';
    }
  });
}

export function stepAgentAI(ag, idx, dtScale = 1, handoffState = {}) {
  if (ag.userOverrideTimer > 0) {
    ag.userOverrideTimer = Math.max(0, ag.userOverrideTimer - dtScale);
    return;
  }
  ag.nextMoveTimer -= dtScale;
  if (ag.nextMoveTimer > 0) return;

  ag.nextMoveTimer = 240 + Math.floor(Math.random() * 260);
  if (ag.isBoss) {
    const pick = Math.random() < 0.7 ? WAYPOINTS.ceoDesk : WAYPOINTS.meetingS;
    ag.targetX = pick.x;
    ag.targetZ = pick.z;
    ag.currentZone = pick.zone;
    return;
  }

  if (ag.id === handoffState.currentBaton) {
    const atDesk = Math.hypot(ag.x - ag.roster.desk.x, ag.z - (ag.roster.desk.z + 1.15)) < 0.8;
    if (atDesk && Math.random() < 0.34) {
      ag.targetX = WAYPOINTS.meetingE.x;
      ag.targetZ = WAYPOINTS.meetingE.z;
      ag.inPool = false;
      ag.currentZone = 'meeting';
      ag.speech = '核對圓桌交接本...';
    } else {
      ag.targetX = ag.roster.desk.x;
      ag.targetZ = ag.roster.desk.z + 1.15;
      ag.inPool = false;
      ag.currentZone = ag.roster.homeZone;
      ag.speech = '🔥 接棒趕工中！';
    }
    return;
  }

  const roll = Math.random();
  if (roll < 0.44) {
    ag.targetX = ag.roster.desk.x;
    ag.targetZ = ag.roster.desk.z + 1.15;
    ag.inPool = false;
    ag.currentZone = ag.roster.homeZone;
    ag.speech = ag.id === handoffState.lastSigner ? '✓ 已署名交接' : '';
  } else if (roll < 0.66) {
    const spots = [WAYPOINTS.meetingN, WAYPOINTS.meetingS, WAYPOINTS.meetingW];
    const sp = spots[idx % spots.length];
    ag.targetX = sp.x + (Math.random() - 0.5) * 0.7;
    ag.targetZ = sp.z + (Math.random() - 0.5) * 0.5;
    ag.inPool = false;
    ag.currentZone = 'meeting';
    ag.speech = '💬 圓桌交換情報';
  } else if (roll < 0.84) {
    ag.targetX = WAYPOINTS.cafeTable.x + (Math.random() - 0.5) * 1.3;
    ag.targetZ = WAYPOINTS.cafeTable.z + (Math.random() - 0.5) * 1.1;
    ag.inPool = false;
    ag.currentZone = 'cafe';
    ag.speech = '☕ 喝珍奶待命';
  } else {
    const sw = Math.random() < 0.5 ? WAYPOINTS.poolSwim1 : WAYPOINTS.poolSwim2;
    ag.targetX = sw.x + (Math.random() - 0.5) * 1.4;
    ag.targetZ = sw.z + (Math.random() - 0.5) * 0.6;
    ag.inPool = true;
    ag.currentZone = 'pool';
    ag.speech = '🏊 101 泳池放鬆中';
  }
}

function buildCharacterHead(part, ag, idx, headY, nowSec) {
  part('sphere', 0, headY, 0, 0.88, 0.78, 0.80, ag.headColor, { rough: 0.12 });
  part('sphere', 0, headY - 0.02, 0.16, 0.72, 0.50, 0.56, '#0b1324', { rough: 0.05 });

  const blink = Math.sin(nowSec * 1.85 + idx * 2.1) > 0.965;
  const eyeScaleY = blink ? 0.03 : 0.16;

  if (ag.accessory === 'cyber_visor') {
    part('capsule', 0, headY + 0.01, 0.43, 0.07, 0.34, 0.06, '#f8fafc', { rz: Math.PI * 0.5, emissive: 0.98, castShadow: false });
  } else {
    const leftEyeCol = ag.accessory === 'golden_halo' ? '#60a5fa' : ag.eyeColor;
    const rightEyeCol = ag.accessory === 'golden_halo' ? '#fde047' : ag.eyeColor;
    part('sphere', -0.15, headY + 0.01, 0.42, 0.11, eyeScaleY, 0.06, leftEyeCol, { emissive: 0.96, castShadow: false });
    part('sphere', 0.15, headY + 0.01, 0.42, 0.11, eyeScaleY, 0.06, rightEyeCol, { emissive: 0.96, castShadow: false });
    if (!blink) {
      part('sphere', -0.12, headY + 0.05, 0.445, 0.035, 0.035, 0.03, '#ffffff', { emissive: 1.0, castShadow: false });
      part('sphere', 0.18, headY + 0.05, 0.445, 0.035, 0.035, 0.03, '#ffffff', { emissive: 1.0, castShadow: false });
    }
  }

  switch (ag.accessory) {
    case 'royal_crown': {
      part('thinRing', 0, headY + 0.38, 0, 0.46, 0.46, 0.46, '#f5b942', { rx: Math.PI * 0.5, rough: 0.14, emissive: 0.25 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        part('cone', Math.sin(a) * 0.2, headY + 0.49, Math.cos(a) * 0.2, 0.11, 0.22, 0.11, '#f5b942', { rough: 0.14, emissive: 0.2 });
        part('sphere', Math.sin(a) * 0.2, headY + 0.61, Math.cos(a) * 0.2, 0.06, 0.06, 0.06, '#fef08a', { emissive: 0.9 });
      }
      break;
    }
    case 'headphones_jetpack':
    case 'headphones_mic': {
      part('cyl', -0.45, headY, 0, 0.22, 0.12, 0.22, ag.accentColor, { rz: Math.PI * 0.5, rough: 0.2 });
      part('cyl', 0.45, headY, 0, 0.22, 0.12, 0.22, ag.accentColor, { rz: Math.PI * 0.5, rough: 0.2 });
      part('torus', 0, headY + 0.05, 0, 0.46, 0.44, 0.22, '#475569', { rough: 0.22 });
      break;
    }
    case 'twin_antennas': {
      part('cyl', -0.22, headY + 0.42, 0, 0.045, 0.22, 0.045, '#94a3b8', { rz: 0.22 });
      part('sphere', -0.25, headY + 0.54, 0, 0.11, 0.11, 0.11, '#34d399', { emissive: 0.9 });
      part('cyl', 0.22, headY + 0.42, 0, 0.045, 0.22, 0.045, '#94a3b8', { rz: -0.22 });
      part('sphere', 0.25, headY + 0.54, 0, 0.11, 0.11, 0.11, '#34d399', { emissive: 0.9 });
      break;
    }
    case 'inspector_glasses': {
      part('thinRing', -0.15, headY + 0.01, 0.44, 0.24, 0.24, 0.24, '#f5b942', { rough: 0.15, emissive: 0.22 });
      part('thinRing', 0.15, headY + 0.01, 0.44, 0.24, 0.24, 0.24, '#f5b942', { rough: 0.15, emissive: 0.22 });
      part('cyl', 0, headY + 0.02, 0.44, 0.025, 0.08, 0.025, '#f5b942', { rz: Math.PI * 0.5 });
      break;
    }
    case 'golden_halo': {
      const haloBob = Math.sin(nowSec * 2.8) * 0.025;
      part('thinRing', 0, headY + 0.52 + haloBob, 0, 0.54, 0.54, 0.54, '#f5b942', {
        rx: Math.PI * 0.46, emissive: 0.82, castShadow: false
      });
      break;
    }
    case 'beret_satchel': {
      part('sphere', 0.05, headY + 0.34, -0.02, 0.68, 0.22, 0.66, '#1d4ed8', { rz: -0.16, rough: 0.55 });
      part('cyl', 0.07, headY + 0.46, -0.02, 0.035, 0.09, 0.035, '#1e3a8a', { rz: -0.16 });
      break;
    }
    case 'cyber_visor': {
      part('cyl', 0.34, headY + 0.36, -0.06, 0.035, 0.28, 0.035, '#94a3b8', {});
      part('sphere', 0.34, headY + 0.52, -0.06, 0.09, 0.09, 0.09, '#38bdf8', { emissive: 0.95 });
      break;
    }
  }
}

export function buildDynamicItems(nowSec, dtScale, { simAgents, handoffState, C }) {
  const dyn = [];
  const add = (mesh, x, y, z, sx, sy, sz, hex, opts = {}) => {
    dyn.push({
      mesh, x, y, z, sx, sy, sz,
      rx: opts.rx || 0,
      ry: opts.ry || 0,
      rz: opts.rz || 0,
      rgb: C(hex),
      rough: opts.rough !== undefined ? opts.rough : 0.22,
      emissive: opts.emissive || 0,
      alpha: opts.alpha !== undefined ? opts.alpha : 1,
      matType: opts.matType || 0,
      castShadow: opts.castShadow !== undefined ? opts.castShadow : true
    });
  };

  // 1. Swaying 660-Ton Metallic Gold Wind Damper inside Taipei 101 88F
  const damperSway = Math.sin(nowSec * 1.3) * 0.22;
  add('sphere', -18.5 + damperSway, 25.35, -28.0, 2.05, 2.05, 2.05, '#f5b942', {
    rough: 0.12, emissive: 0.48, castShadow: false
  });
  if (Math.sin(nowSec * 3.8) > -0.25) {
    add('sphere', -18.5, 35.85, -28.0, 0.62, 0.62, 0.62, '#ff4d6d', { emissive: 1.0, castShadow: false });
  }

  // 2. Plump Glossy Torus Swim Rings Bobbing in the Infinity Pool
  const bob1 = Math.sin(nowSec * 2.4) * 0.05;
  add('torus', 2.6, 0.22 + bob1, -11.5, 1.05, 1.05, 1.05, '#fbbf24', { rough: 0.15 });
  add('torus', -5.2, 0.22 - bob1, -10.7, 0.96, 0.96, 0.96, '#fb7185', { rough: 0.15 });

  // 3. Dynamic Workstation Monitor Screens
  AI_ROSTER.forEach((r) => {
    const isWorking = handoffState.currentBaton === r.id;
    add('panel', r.desk.x, 1.24, r.desk.z - 0.32, 1.44, 0.72, 0.03, isWorking ? '#f59e0b' : '#2563eb', {
      emissive: isWorking ? 0.92 : 0.68, rough: 0.1, castShadow: false
    });
  });

  // 4. Step & Sculpt All 9 Non-Voxel Designer-Toy Characters
  const turnAlpha = 1 - Math.pow(1 - 0.22, dtScale);
  const deskTurnAlpha = 1 - Math.pow(1 - 0.18, dtScale);

  simAgents.forEach((ag, idx) => {
    stepAgentAI(ag, idx, dtScale, handoffState);

    const dx = ag.targetX - ag.x;
    const dz = ag.targetZ - ag.z;
    const dist = Math.hypot(dx, dz);
    const isMoving = dist > 0.05;

    if (isMoving) {
      const speed = (ag.inPool ? 0.032 : 0.062) * dtScale;
      ag.x += (dx / dist) * Math.min(speed, dist);
      ag.z += (dz / dist) * Math.min(speed, dist);
      const desiredYaw = Math.atan2(dx, dz);
      let diff = desiredYaw - ag.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ag.facing += diff * turnAlpha;
      ag.walkPhase += 0.22 * dtScale;
    } else if (!ag.isBoss && Math.hypot(ag.x - ag.roster.desk.x, ag.z - (ag.roster.desk.z + 1.15)) < 0.25) {
      let diff = Math.PI - ag.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ag.facing += diff * deskTurnAlpha;
    }

    const insidePoolWater = ag.x > -6.8 && ag.x < 4.6 && ag.z > -13.0 && ag.z < -9.3;
    const c = Math.cos(ag.facing), s = Math.sin(ag.facing);
    const part = (mesh, lx, ly, lz, sx, sy, sz, hex, opts = {}) => {
      const wx = ag.x + lx * c + lz * s;
      const wz = ag.z - lx * s + lz * c;
      add(mesh, wx, ly, wz, sx, sy, sz, hex, {
        rx: opts.rx || 0,
        ry: ag.facing + (opts.ry || 0),
        rz: opts.rz || 0,
        rough: opts.rough !== undefined ? opts.rough : 0.18,
        emissive: opts.emissive || 0,
        alpha: opts.alpha !== undefined ? opts.alpha : 1,
        castShadow: opts.castShadow !== undefined ? opts.castShadow : true
      });
    };

    const isHoverDroid = ag.accessory === 'hover_droid';

    if (insidePoolWater) {
      const wy = 0.18 + Math.sin(nowSec * 3.1 + idx) * 0.05;
      part('torus', 0, wy + 0.04, 0, 1.12, 1.12, 1.12, '#38bdf8', { rough: 0.12 });
      part('sphere', 0, wy + 0.24, 0, 0.62, 0.48, 0.58, ag.suitColor, { rough: 0.2 });
      buildCharacterHead(part, ag, idx, wy + 0.68, nowSec);
      ag._headTopY = wy + 1.32;
      return;
    }

    const bounce = isHoverDroid
      ? 0.16 + Math.sin(nowSec * 3.4 + idx) * 0.07
      : isMoving
        ? Math.abs(Math.sin(ag.walkPhase)) * 0.09
        : Math.sin(nowSec * 2.4 + idx) * 0.025;

    if (isHoverDroid) {
      part('thinRing', 0, 0.12, 0, 0.72, 0.72, 0.72, '#38bdf8', {
        rx: Math.PI * 0.5, emissive: 0.92, castShadow: false
      });
      part('sphere', 0, 0.58 + bounce, 0, 0.68, 0.66, 0.64, ag.suitColor, { rough: 0.14 });
      part('thinRing', 0, 0.58 + bounce, 0, 0.71, 0.71, 0.71, ag.accentColor, {
        rx: Math.PI * 0.5, rough: 0.2
      });
      const wingTilt = Math.sin(nowSec * 3.4 + idx) * 0.15;
      part('capsule', -0.44, 0.58 + bounce, 0.04, 0.14, 0.34, 0.2, ag.headColor, { rz: 0.22 + wingTilt });
      part('capsule', 0.44, 0.58 + bounce, 0.04, 0.14, 0.34, 0.2, ag.headColor, { rz: -0.22 - wingTilt });
      buildCharacterHead(part, ag, idx, 1.18 + bounce, nowSec);
      part('cone', -0.34, 1.54 + bounce, -0.02, 0.18, 0.32, 0.18, ag.accentColor, { rz: 0.42 });
      part('cone', 0.34, 1.54 + bounce, -0.02, 0.18, 0.32, 0.18, ag.accentColor, { rz: -0.42 });
      ag._headTopY = 1.92 + bounce;
      return;
    }

    const swing = isMoving ? Math.sin(ag.walkPhase) * 0.45 : 0;
    const stepLiftL = isMoving ? Math.max(0, Math.sin(ag.walkPhase)) * 0.08 : 0;
    const stepLiftR = isMoving ? Math.max(0, -Math.sin(ag.walkPhase)) * 0.08 : 0;

    part('capsule', -0.17, 0.28 + stepLiftL, swing * 0.22, 0.18, 0.28, 0.18, '#334155', { rx: -swing * 0.6, rough: 0.35 });
    part('sphere', -0.17, 0.11 + stepLiftL, swing * 0.26 + 0.05, 0.22, 0.16, 0.30, '#1e293b', { rough: 0.28 });
    part('capsule', 0.17, 0.28 + stepLiftR, -swing * 0.22, 0.18, 0.28, 0.18, '#334155', { rx: swing * 0.6, rough: 0.35 });
    part('sphere', 0.17, 0.11 + stepLiftR, -swing * 0.26 + 0.05, 0.22, 0.16, 0.30, '#1e293b', { rough: 0.28 });

    part('capsule', 0, 0.72 + bounce, 0, 0.62, 0.42, 0.50, ag.suitColor, { rough: 0.2 });
    if (ag.isBoss) {
      part('cone', 0, 0.76 + bounce, 0.24, 0.16, 0.32, 0.08, '#f5b942', { rx: Math.PI, rough: 0.2, emissive: 0.25 });
    } else {
      part('sphere', 0, 0.76 + bounce, 0.24, 0.18, 0.18, 0.09, ag.accentColor, { emissive: 0.55, rough: 0.12 });
    }

    const isAtOwnDesk = !isMoving && !ag.isBoss && Math.hypot(ag.x - ag.roster.desk.x, ag.z - (ag.roster.desk.z + 1.15)) < 0.3;
    const armL_rx = isAtOwnDesk ? -0.65 + Math.sin(nowSec * 12 + idx) * 0.14 : swing * 0.65;
    const armR_rx = isAtOwnDesk ? -0.65 - Math.sin(nowSec * 12 + idx) * 0.14 : -swing * 0.65;

    part('capsule', -0.41, 0.72 + bounce, isAtOwnDesk ? 0.14 : -swing * 0.14, 0.15, 0.32, 0.15, ag.suitColor, {
      rx: armL_rx, rz: 0.18, rough: 0.2
    });
    part('sphere', -0.44, 0.52 + bounce + (isAtOwnDesk ? 0.12 : 0), isAtOwnDesk ? 0.28 : -swing * 0.22, 0.16, 0.16, 0.16, ag.headColor, { rough: 0.16 });

    part('capsule', 0.41, 0.72 + bounce, isAtOwnDesk ? 0.14 : swing * 0.14, 0.15, 0.32, 0.15, ag.suitColor, {
      rx: armR_rx, rz: -0.18, rough: 0.2
    });
    part('sphere', 0.44, 0.52 + bounce + (isAtOwnDesk ? 0.12 : 0), isAtOwnDesk ? 0.28 : swing * 0.22, 0.16, 0.16, 0.16, ag.headColor, { rough: 0.16 });

    const headY = 1.34 + bounce;
    buildCharacterHead(part, ag, idx, headY, nowSec);

    if (ag.accessory === 'headphones_jetpack') {
      part('capsule', -0.14, 0.75 + bounce, -0.27, 0.16, 0.28, 0.16, '#cbd5e1', { rough: 0.18 });
      part('capsule', 0.14, 0.75 + bounce, -0.27, 0.16, 0.28, 0.16, '#cbd5e1', { rough: 0.18 });
    } else if (ag.accessory === 'beret_satchel') {
      part('rboxSoft', 0.26, 0.56 + bounce, -0.14, 0.16, 0.26, 0.28, '#b45309', { rough: 0.45 });
    }

    ag._headTopY = headY + 0.72;
  });

  return dyn;
}
