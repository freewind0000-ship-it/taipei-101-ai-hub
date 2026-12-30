/* ==========================================================================
   TAIPEI 101 AI HUB — Modular Application Bootstrap (ES Module Entry)
   ========================================================================== */

import {
  ENVIRONMENTS,
  FALLBACK_HANDOFF_MD,
  RAW_HANDOFF_URL,
  WAYPOINTS
} from './config/roster.js';
import { parseHandoffMarkdown } from './handoff/parser.js';
import { buildStaticWorld, createColorCache } from './scene/world.js';
import {
  applyHandoffToSimulation,
  buildDynamicItems,
  createSimAgents
} from './scene/characters.js';
import { bindViewportControls } from './ui/controls.js';
import { createOverlayController } from './ui/overlay.js';
import {
  copyToClipboard,
  readComposerAndBuildMarkdown,
  renderBottomSheet,
  showToast,
  showWebGLFallback
} from './ui/bottom-sheet.js';

const { DioramaRenderer, hexToVec3 } = (typeof window !== 'undefined' && window.DioramaEngine) || {};
const C = createColorCache(hexToVec3);

let handoffState = {
  projectName: '台北 101 AI 團隊總部',
  currentBatonRaw: '待指派',
  currentBaton: '',
  lastSigner: '',
  globalStatus: '進行中',
  updatedAt: '剛剛',
  entries: []
};

let timeMode = 'day';
let activeZoneFilter = 'all';
let selectedAgentId = 'Antigravity';
let singleFingerPanMode = false;

const cam = { yaw: 0.46, pitch: 0.47, dist: 32.5, tx: -0.6, ty: 1.45, tz: -0.4 };
const camTarget = { ...cam };
const simAgents = createSimAgents();

let staticWorldItems = [];
const frameItemsBuffer = [];
let renderer = null;
let overlayController = null;
let viewW = 800;
let viewH = 500;
let rafId = null;
let lastFrameTs = 0;
let isPageVisible = true;

function focusCameraOnPoint(x, z, dist = 21, pitch = 0.56) {
  camTarget.tx = x;
  camTarget.tz = z;
  camTarget.dist = dist;
  camTarget.pitch = pitch;
}

function renderSheet() {
  renderBottomSheet({
    handoffState,
    simAgents,
    activeZoneFilter,
    selectedAgentId,
    onSelectAgent: (id) => {
      selectedAgentId = id;
      renderSheet();
    },
    onFocusAgent: (sim) => focusCameraOnPoint(sim.x, sim.z, 13.5, 0.42),
    onSendAgentToZone: sendAgentToZone
  });
}

function sendAgentToZone(agentId, zoneKey) {
  const ag = simAgents.find((a) => a.id === agentId);
  if (!ag) return;
  ag.userOverrideTimer = 600;
  ag.currentZone = zoneKey;

  if (zoneKey === 'pool') {
    ag.targetX = WAYPOINTS.poolSwim1.x + (Math.random() - 0.5) * 2;
    ag.targetZ = WAYPOINTS.poolSwim1.z;
    ag.inPool = true;
    ag.speech = '🏊 奉命來 101 泳池報到！';
  } else if (zoneKey === 'meeting') {
    ag.targetX = WAYPOINTS.meetingS.x + (Math.random() - 0.5) * 1.8;
    ag.targetZ = WAYPOINTS.meetingS.z;
    ag.inPool = false;
    ag.speech = '💬 已到圓桌會議區！';
  } else if (zoneKey === 'cafe') {
    ag.targetX = WAYPOINTS.cafeTable.x;
    ag.targetZ = WAYPOINTS.cafeTable.z;
    ag.inPool = false;
    ag.speech = '☕ 來杯台灣珍奶充電！';
  } else {
    ag.targetX = ag.roster.desk.x;
    ag.targetZ = ag.roster.desk.z + 1.15;
    ag.inPool = false;
    ag.speech = '💻 回到座位待命！';
  }
  focusCameraOnPoint(ag.targetX, ag.targetZ, 19.5);
  renderSheet();
}

function handleResize() {
  if (!renderer) return;
  const rect = document.getElementById('viewport-stage').getBoundingClientRect();
  viewW = Math.max(300, rect.width);
  viewH = Math.max(300, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(viewW, viewH, dpr);
}

function startRenderLoop() {
  if (!renderer || !isPageVisible || rafId !== null) return;
  lastFrameTs = 0;
  rafId = requestAnimationFrame(tickFrame);
}

function stopRenderLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastFrameTs = 0;
}

function tickFrame(ts) {
  rafId = null;
  if (!renderer || !isPageVisible) return;

  const dtSec = lastFrameTs ? Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) * 0.001)) : 1 / 60;
  lastFrameTs = ts;
  const dtScale = dtSec * 60;
  const nowSec = ts * 0.001;

  const camAlpha = 1 - Math.pow(1 - 0.13, dtScale);
  const distAlpha = 1 - Math.pow(1 - 0.14, dtScale);

  cam.yaw += (camTarget.yaw - cam.yaw) * camAlpha;
  cam.pitch += (camTarget.pitch - cam.pitch) * camAlpha;
  cam.dist += (camTarget.dist - cam.dist) * distAlpha;
  cam.tx += (camTarget.tx - cam.tx) * distAlpha;
  cam.ty += (camTarget.ty - cam.ty) * distAlpha;
  cam.tz += (camTarget.tz - cam.tz) * distAlpha;

  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);

  const camera = {
    eye: [
      cam.tx + cam.dist * cp * sy,
      cam.ty + cam.dist * sp,
      cam.tz + cam.dist * cp * cy
    ],
    target: [cam.tx, cam.ty, cam.tz]
  };

  const dynamicItems = buildDynamicItems(nowSec, dtScale, { simAgents, handoffState, C });
  frameItemsBuffer.length = 0;
  for (let i = 0; i < staticWorldItems.length; i++) frameItemsBuffer.push(staticWorldItems[i]);
  for (let i = 0; i < dynamicItems.length; i++) frameItemsBuffer.push(dynamicItems[i]);

  renderer.render(frameItemsBuffer, camera, ENVIRONMENTS[timeMode] || ENVIRONMENTS.day, nowSec);
  if (overlayController) {
    overlayController.sync(renderer, simAgents, handoffState, selectedAgentId);
  }

  if (isPageVisible) {
    rafId = requestAnimationFrame(tickFrame);
  }
}

async function syncFromGitHub(preferRemote = false, options = {}) {
  const qs = `?t=${Date.now()}`;
  const urls = preferRemote
    ? [RAW_HANDOFF_URL + qs, './HANDOFF.md' + qs]
    : ['./HANDOFF.md' + qs, RAW_HANDOFF_URL + qs];

  for (const u of urls) {
    try {
      const res = await fetch(u, { cache: 'no-store' });
      if (res.ok) {
        const txt = await res.text();
        if (txt.includes('CURRENT_STATUS')) {
          handoffState = parseHandoffMarkdown(txt);
          if (!options.keepSelection && handoffState.currentBaton) {
            selectedAgentId = handoffState.currentBaton;
          }
          applyHandoffToSimulation(simAgents, handoffState);
          renderSheet();
          return true;
        }
      }
    } catch {
      // Fallback to next URL or offline cache
    }
  }

  handoffState = parseHandoffMarkdown(FALLBACK_HANDOFF_MD);
  if (!options.keepSelection && handoffState.currentBaton) {
    selectedAgentId = handoffState.currentBaton;
  }
  applyHandoffToSimulation(simAgents, handoffState);
  renderSheet();
  return false;
}

document.addEventListener('DOMContentLoaded', () => {
  const stageEl = document.getElementById('viewport-stage');
  const canvas = document.getElementById('office-3d-canvas');
  const overlayEl = document.getElementById('overlay-3d-layer');

  overlayController = createOverlayController({
    overlayEl,
    getViewSize: () => ({ width: viewW, height: viewH }),
    onSelectAgent: (id) => {
      selectedAgentId = id;
      renderSheet();
    },
    onFocusPoint: focusCameraOnPoint
  });

  try {
    if (!DioramaRenderer) throw new Error('WebGL 引擎腳本未載入');
    renderer = new DioramaRenderer(canvas);
    staticWorldItems = buildStaticWorld(C);
    handleResize();
    window.addEventListener('resize', handleResize);
    bindViewportControls({
      canvas,
      camTarget,
      getPanMode: () => singleFingerPanMode
    });
  } catch (err) {
    console.error('3D 場景初始化失敗，切換為純看板模式：', err);
    renderer = null;
    showWebGLFallback(stageEl, err && err.message);
  }

  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
    if (isPageVisible) startRenderLoop();
    else stopRenderLoop();
  });

  window.addEventListener('beforeunload', () => {
    stopRenderLoop();
    if (renderer && typeof renderer.dispose === 'function') {
      renderer.dispose();
    }
  });

  document.querySelectorAll('.hud-time-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      timeMode = btn.dataset.timeVal;
      document.documentElement.setAttribute('data-time', timeMode);
      document.querySelectorAll('.hud-time-btn').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.timeVal === timeMode)
      );
    });
  });

  document.getElementById('btn-vista-101').addEventListener('click', () => {
    camTarget.tx = -6.0;
    camTarget.tz = -7.5;
    camTarget.yaw = 0.38;
    camTarget.pitch = 0.28;
    camTarget.dist = 33;
  });

  document.getElementById('btn-vista-xinyi').addEventListener('click', () => {
    camTarget.tx = 3.5;
    camTarget.tz = 1.5;
    camTarget.yaw = -2.25;
    camTarget.pitch = 0.33;
    camTarget.dist = 34;
  });

  const panBtn = document.getElementById('btn-toggle-pan');
  panBtn.addEventListener('click', () => {
    singleFingerPanMode = !singleFingerPanMode;
    panBtn.classList.toggle('is-active-mode', singleFingerPanMode);
    panBtn.textContent = singleFingerPanMode ? '✢ 平移中' : '✢ 平移模式';
    document.getElementById('hud-gesture-hint').textContent = singleFingerPanMode
      ? '平移模式：單指拖曳可自由移動辦公室位置（再點一次切回旋轉）'
      : '單指拖曳旋轉・雙指（或切換平移）移動畫面・點選 AI 圖標跟隨視角';
  });

  document.getElementById('btn-cam-reset').addEventListener('click', () => {
    camTarget.yaw = 0.54;
    camTarget.pitch = 0.58;
    camTarget.dist = 29.5;
    camTarget.tx = 0;
    camTarget.tz = 0.6;
  });
  document.getElementById('btn-cam-zoomout').addEventListener('click', () => {
    camTarget.dist = Math.min(50, camTarget.dist + 5);
  });
  document.getElementById('btn-cam-zoomin').addEventListener('click', () => {
    camTarget.dist = Math.max(11, camTarget.dist - 5);
  });

  const tabZones = document.getElementById('tab-btn-zones');
  const tabDiscuss = document.getElementById('tab-btn-discuss');
  const panelZones = document.getElementById('panel-zones');
  const panelDiscuss = document.getElementById('panel-discuss');

  tabZones.addEventListener('click', () => {
    tabZones.classList.add('is-active');
    tabZones.setAttribute('aria-selected', 'true');
    tabDiscuss.classList.remove('is-active');
    tabDiscuss.setAttribute('aria-selected', 'false');
    panelZones.classList.remove('is-hidden');
    panelDiscuss.classList.remove('is-visible');
  });

  tabDiscuss.addEventListener('click', () => {
    tabDiscuss.classList.add('is-active');
    tabDiscuss.setAttribute('aria-selected', 'true');
    tabZones.classList.remove('is-active');
    tabZones.setAttribute('aria-selected', 'false');
    panelZones.classList.add('is-hidden');
    panelDiscuss.classList.add('is-visible');
  });

  document.querySelectorAll('.zone-sq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeZoneFilter = btn.dataset.zone;
      document.querySelectorAll('.zone-sq-btn').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.zone === activeZoneFilter)
      );

      if (activeZoneFilter === 'all') focusCameraOnPoint(0, 0.6, 29.5, 0.58);
      else if (activeZoneFilter === 'ceo') focusCameraOnPoint(-10.0, 3.2, 19.5, 0.52);
      else if (activeZoneFilter === 'meeting') focusCameraOnPoint(0, -3.4, 18.5, 0.54);
      else if (activeZoneFilter === 'cafe') focusCameraOnPoint(8.8, -4.0, 17.5, 0.48);
      else if (activeZoneFilter === 'pool') focusCameraOnPoint(-1.5, -11.1, 19.5, 0.44);

      renderSheet();
    });
  });

  const syncBtn = document.getElementById('btn-sync-gh');
  if (syncBtn) {
    syncBtn.addEventListener('click', async () => {
      const ok = await syncFromGitHub(true, { keepSelection: true });
      showToast(ok ? '✓ 已與 GitHub 最新 HANDOFF.md 同步' : '已使用本機快取交接本');
    });
  }

  const modal = document.getElementById('composer-modal');
  document.getElementById('btn-open-composer').addEventListener('click', () => modal.classList.add('is-open'));
  document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('is-open'); });

  document.getElementById('btn-copy-md').addEventListener('click', () => {
    const md = readComposerAndBuildMarkdown(handoffState);
    if (md) copyToClipboard(md, '標準 5 格交接 Markdown');
  });

  syncFromGitHub(false);
  startRenderLoop();
});
