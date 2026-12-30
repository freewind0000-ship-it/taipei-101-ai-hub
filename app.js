/* ==========================================================================
   TAIPEI 101 AI HUB — High-Craft WebGL 3D Designer-Toy Diorama & Handoff App
   Smooth rounded characters, curved glass visors, real legs/chairs/furniture,
   detailed Taipei 101 architecture, PCF soft shadows, and GitHub HANDOFF.md sync
   ========================================================================== */

const REPO_OWNER = 'freewind0000-ship-it';
const REPO_NAME = 'taipei-101-ai-hub';
const RAW_HANDOFF_URL = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/HANDOFF.md`;

const { DioramaRenderer, hexToVec3 } = (typeof window !== 'undefined' && window.DioramaEngine) || {};

/* Color Cache Helper */
const RGB_CACHE = {};
function C(hex) {
  if (!RGB_CACHE[hex]) RGB_CACHE[hex] = hexToVec3 ? hexToVec3(hex) : [0.5, 0.5, 0.5];
  return RGB_CACHE[hex];
}

/* Crisp Brand / Role SVG Badges */
const BRAND_SVGS = {
  Boss: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#1e2430"/><path d="M5 17h14l1.2-8.5-4.4 3.3L12 6.5 8.2 11.8 3.8 8.5 5 17z" stroke="#f5b942" stroke-width="1.8" stroke-linejoin="round" fill="none"/></svg>`,
  Antigravity: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L3.5 19.5h4.2L12 11.2l4.3 8.3h4.2L12 3z" fill="#e06338"/><circle cx="12" cy="15.5" r="2.1" fill="#1c3d6e"/></svg>`,
  'Codex-Alpha': `<svg viewBox="0 0 24 24" fill="none"><path d="M8.5 8L4 12l4.5 4M15.5 8L20 12l-4.5 4M13.5 6l-3 12" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  'Codex-Beta': `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke="#0f766e" stroke-width="2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  ChatGPT: `<svg viewBox="0 0 24 24" fill="none"><g stroke="#111827" stroke-width="1.7"><circle cx="12" cy="8" r="3.8"/><circle cx="15.5" cy="10" r="3.8"/><circle cx="15.5" cy="14" r="3.8"/><circle cx="12" cy="16" r="3.8"/><circle cx="8.5" cy="14" r="3.8"/><circle cx="8.5" cy="10" r="3.8"/></g></svg>`,
  Gemini: `<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gmG-__UID__" x1="3" y1="3" x2="21" y2="21"><stop offset="0%" stop-color="#3b82f6"/><stop offset="55%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><path d="M12 2.5C12.7 8.4 15.6 11.3 21.5 12 15.6 12.7 12.7 15.6 12 21.5 11.3 15.6 8.4 12.7 2.5 12 8.4 11.3 11.3 8.4 12 2.5z" fill="url(#gmG-__UID__)"/></svg>`,
  Muse: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 16.5c1.1-4.8 2.4-9 3.6-9 .9 0 1 2.5.4 6.5 1.7-4.3 3.3-6.5 4.6-6.5.9 0 1 2.4.4 6.3 1.7-4.1 3.2-6.3 4.4-6.3 1 0 1.3 1.9.9 5.5-.3 2.1.4 3.2 1.7 3.2" stroke="#1d4ed8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  Grok: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="6.8" stroke="#111827" stroke-width="2.1"/><path d="M5.2 18.8L18.8 5.2" stroke="#111827" stroke-width="2.1" stroke-linecap="round"/></svg>`,
  'Grok Bot': `<svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="6.5" width="15" height="12" rx="4" fill="#334155"/><circle cx="9.5" cy="12.5" r="1.6" fill="#38bdf8"/><circle cx="14.5" cy="12.5" r="1.6" fill="#38bdf8"/><path d="M12 3.5v3" stroke="#334155" stroke-width="2" stroke-linecap="round"/></svg>`
};

let svgUidSeq = 0;
function getBrandSvg(id, fallback = '') {
  const tpl = BRAND_SVGS[id] || fallback;
  if (!tpl) return '';
  return tpl.includes('__UID__') ? tpl.replace(/__UID__/g, String(++svgUidSeq)) : tpl;
}

const WAYPOINTS = {
  ceoDesk: { x: -10.2, z: 4.9, zone: 'ceo' },
  meetingN: { x: 0.0, z: -5.1, zone: 'meeting' },
  meetingS: { x: 0.0, z: -1.5, zone: 'meeting' },
  meetingW: { x: -2.4, z: -3.3, zone: 'meeting' },
  meetingE: { x: 2.4, z: -3.3, zone: 'meeting' },
  cafeBar: { x: 9.4, z: -4.1, zone: 'cafe' },
  cafeTable: { x: 7.3, z: -3.2, zone: 'cafe' },
  poolSwim1: { x: -3.2, z: -11.3, zone: 'pool', inPool: true },
  poolSwim2: { x: 1.6, z: -11.1, zone: 'pool', inPool: true }
};

/* 8 AI Members with Unique Designer-Toy Styling & Accessories */
const AI_ROSTER = [
  {
    id: 'Antigravity',
    aliases: ['antigravity'],
    name: 'Antigravity',
    title: '技術長兼總管',
    homeZone: 'ceo',
    accessory: 'headphones_jetpack',
    desk: {
      x: -9.8, z: -2.5, rug: '#d97b48',
      suitColor: '#f4f6f9', accentColor: '#e86f3a', headColor: '#ffffff', eyeColor: '#38f2d2'
    },
    ioMode: 'GitHub 直讀直寫',
    duty: '系統架構、全端開發、維護台北 101 3D 辦公室看板，可直接讀寫 GitHub 交接本。'
  },
  {
    id: 'Codex-Alpha',
    aliases: ['codex-alpha', 'codex #1', 'codex1', 'codex'],
    name: 'Codex-Alpha',
    title: '首席功能工程師',
    homeZone: 'all',
    accessory: 'headphones_mic',
    desk: {
      x: -2.7, z: 3.4, rug: '#4d79a8',
      suitColor: '#2557c7', accentColor: '#60a5fa', headColor: '#eef4ff', eyeColor: '#7dd3fc'
    },
    ioMode: 'GitHub 直讀直寫',
    duty: '綁定 GitHub Repo 運作，專攻核心功能與前端介面實作，完工後直接 Commit 交接本並發 PR。'
  },
  {
    id: 'Codex-Beta',
    aliases: ['codex-beta', 'codex #2', 'codex2'],
    name: 'Codex-Beta',
    title: '後端與測試工程師',
    homeZone: 'all',
    accessory: 'twin_antennas',
    desk: {
      x: 3.2, z: 3.4, rug: '#3c8d7d',
      suitColor: '#0f766e', accentColor: '#2dd4bf', headColor: '#ecfdf5', eyeColor: '#6ee7b7'
    },
    ioMode: 'GitHub 直讀直寫',
    duty: '負責 API 資料層與自動化測試，專門針對上一棒「我沒驗證的地方」補齊邊界測試。'
  },
  {
    id: 'ChatGPT',
    aliases: ['chatgpt', 'gpt'],
    name: 'ChatGPT',
    title: '品質長（挑毛病）',
    homeZone: 'meeting',
    accessory: 'inspector_glasses',
    desk: {
      x: 9.2, z: 3.4, rug: '#3ba379',
      suitColor: '#168aad', accentColor: '#34d399', headColor: '#e6fcf5', eyeColor: '#a7f3d0'
    },
    ioMode: '連接器直讀 / 回貼',
    duty: '專門挑毛病與壓力測試邏輯，緊盯「我沒驗證的地方」；僵持超過 2 輪則移交老闆拍板。'
  },
  {
    id: 'Gemini',
    aliases: ['gemini'],
    name: 'Gemini',
    title: '稽核長（只看不改）',
    homeZone: 'meeting',
    accessory: 'golden_halo',
    desk: {
      x: -2.7, z: 9.2, rug: '#5b7fb5',
      suitColor: '#335c9e', accentColor: '#f5b942', headColor: '#f8fafc', eyeColor: '#fde047'
    },
    ioMode: '唯讀全局稽核',
    duty: '嚴守「只看不改」鐵律，用長上下文檢查有沒有哪一棒把「還在猜」偷渡成「已確認事實」。'
  },
  {
    id: 'Muse',
    aliases: ['muse', '土王', 'meta muse'],
    name: 'Muse「土王」',
    title: '資料長兼採購',
    homeZone: 'cafe',
    accessory: 'beret_satchel',
    desk: {
      x: 3.2, z: 9.2, rug: '#c98a4b',
      suitColor: '#f1ede6', accentColor: '#2563eb', headColor: '#fffdf9', eyeColor: '#60a5fa'
    },
    ioMode: '產出區塊回貼',
    duty: '外部文獻檢索、規格查證與採購比價。有官方來源才放第 1 格，推估一律放「還在猜」。'
  },
  {
    id: 'Grok',
    aliases: ['grok'],
    name: 'Grok',
    title: '情報長（即時輿情）',
    homeZone: 'cafe',
    accessory: 'cyber_visor',
    desk: {
      x: 9.2, z: 9.2, rug: '#5c6b7d',
      suitColor: '#1e2633', accentColor: '#94a3b8', headColor: '#2b3545', eyeColor: '#f8fafc'
    },
    ioMode: '直讀 Raw + 回貼',
    duty: '搜查 X (Twitter) 與開發者社群最新真實回饋、開源套件災情與市場第一手風向。'
  },
  {
    id: 'Grok Bot',
    aliases: ['grok bot', 'grokbot'],
    name: 'Grok Bot',
    title: '即時哨兵',
    homeZone: 'pool',
    accessory: 'hover_droid',
    desk: {
      x: -9.8, z: 9.8, rug: '#52796f',
      suitColor: '#e2e8f0', accentColor: '#38bdf8', headColor: '#ffffff', eyeColor: '#38bdf8'
    },
    ioMode: '機動快訊哨兵',
    duty: '懸浮式高速情報哨兵，隨時支援單點快訊查證、貼文摘要或高空泳池邊巡邏待命。'
  }
];

const FALLBACK_HANDOFF_MD = `# 🏙️ 台北 101 AI 總部 — 共用交接本 (HANDOFF LOG)

## 📌 目前專案全局狀態 (CURRENT_STATUS)

- **當前專案名稱**：台北 101 AI 團隊總部初始化與首輪壓力測試
- **目前負責棒次**：\`ChatGPT\`（品質長）
- **上一棒完成者**：\`Antigravity\`（技術長）
- **全局狀態**：\`待驗收\`
- **最後更新時間**：2026-12-25 13:40 (Asia/Taipei)

## 🗂️ 交接歷史紀錄

### [交接 #001] 2026-12-25 13:40 | 署名：Antigravity（技術長兼總管）
- **動作類型**：實作完成
- **下一棒點名**：\`ChatGPT\`（請以品質長身分檢視交接本欄位與台北 101 3D 露台辦公室互動邏輯，挑出潛在漏洞）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
  - 已在 \`freewind0000-ship-it/taipei-101-ai-hub\` 建立台北 101 AI 總部儲存庫並啟用 GitHub Pages。
  - 已全面升級為非像素風的 WebGL 高精細度圓潤公仔角色與柔和光影 3D 露台辦公室。
  - 已建立標準 5 格欄位交接本 \`HANDOFF.md\` 與一鍵複製派工指令。
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
  - 假設老闆日常在手機與電腦雙端都會操作 3D 辦公室，且純網頁版 AI 初期以複製標準交接區塊貼回 GitHub 運作。
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
  - 當 \`HANDOFF.md\` 累積超過 200 筆歷史交接紀錄時，前端即時解析效能尚未做大檔案壓力測試。
  - 多人同時編輯 GitHub \`HANDOFF.md\` 的合併衝突情境尚未實測。
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
  - 請老闆決定第一個正式派發給台北 101 AI 團隊的實戰任務主題！
`;

/* ==========================================================================
   Lighting Environments for 早上 / 傍晚 / 晚上
   ========================================================================== */

const ENVIRONMENTS = {
  day: {
    skyTop: [0.36, 0.66, 0.88],
    skyMid: [0.68, 0.86, 0.93],
    skyBot: [0.87, 0.94, 0.95],
    sunDir: [0.52, 0.78, 0.44],
    sunColor: [1.02, 0.98, 0.92],
    skyAmbient: [0.56, 0.64, 0.72],
    groundAmbient: [0.36, 0.33, 0.29],
    nightFactor: 0.0
  },
  dusk: {
    skyTop: [0.23, 0.26, 0.43],
    skyMid: [0.82, 0.47, 0.36],
    skyBot: [0.96, 0.75, 0.52],
    sunDir: [-0.66, 0.46, -0.58],
    sunColor: [1.12, 0.72, 0.46],
    skyAmbient: [0.54, 0.44, 0.52],
    groundAmbient: [0.34, 0.25, 0.24],
    nightFactor: 0.22
  },
  night: {
    skyTop: [0.03, 0.07, 0.13],
    skyMid: [0.07, 0.15, 0.25],
    skyBot: [0.11, 0.23, 0.35],
    sunDir: [0.38, 0.80, 0.46],
    sunColor: [0.38, 0.50, 0.68],
    skyAmbient: [0.24, 0.32, 0.45],
    groundAmbient: [0.14, 0.16, 0.22],
    nightFactor: 1.0
  }
};

/* ==========================================================================
   Simulation State & Camera
   ========================================================================== */

let handoffState = {
  projectName: '台北 101 AI 團隊總部',
  currentBatonRaw: 'ChatGPT（品質長）',
  currentBaton: 'ChatGPT',
  lastSigner: 'Antigravity',
  globalStatus: '待驗收',
  updatedAt: '剛剛',
  entries: []
};

let timeMode = 'day';
let activeZoneFilter = 'all';
let selectedAgentId = 'ChatGPT';
let singleFingerPanMode = false;

const cam = { yaw: 0.46, pitch: 0.47, dist: 32.5, tx: -0.6, ty: 1.45, tz: -0.4 };
const camTarget = { ...cam };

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

(function seedInitialLiveliness() {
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
})();

/* ==========================================================================
   Build Detailed Static 3D World (Compiled Once, Drawn on GPU at 60-120fps)
   ========================================================================== */

let staticWorldItems = [];

function buildStaticWorld() {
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
  // Winding Keelung / Tamsui River
  add('panel', 0, -8.12, -36, 210, 0.15, 16, '#5aa9c4', { ry: 0.11, rough: 0.18, castShadow: false });
  // Sleek White River Yacht cruising on river
  add('capsule', 8, -7.9, -34.5, 2.4, 0.55, 0.85, '#ffffff', { rz: Math.PI * 0.5, ry: 0.11, rough: 0.2, castShadow: false });
  add('rboxSoft', 8.1, -7.5, -34.5, 1.2, 0.45, 0.65, '#1d4ed8', { ry: 0.11, rough: 0.25, castShadow: false });

  // Organic Smooth Rounded Elephant Mountain (象山 Four Beasts Lush Ridges — NO sharp pyramids!)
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
  // Tapered Podium Base & Shopping Mall Skylight Wing
  add('bambooBase', tx, -4.2, tz, 9.2, 7.6, 9.2, '#2b6e69', { matType: 3, rough: 0.22, castShadow: false });
  add('rbox', tx + 5.8, -6.2, tz + 1.5, 5.2, 3.8, 7.5, '#d6cfc2', { rough: 0.5, castShadow: false });

  // 8 Stacked Canted-Corner Bamboo Segments + Sculpted Golden Ruyi (如意) Medallions
  for (let seg = 0; seg < 8; seg++) {
    const sy = 1.05 + seg * 3.05;
    const sc = 1 - seg * 0.032;
    const w = 6.5 * sc;
    add('bambooTier', tx, sy, tz, w, 2.92, w, '#368f8b', { matType: 3, rough: 0.18, castShadow: false });
    // Champagne-gold horizontal cornice ring
    add('rbox', tx, sy + 1.48, tz, w * 0.98, 0.16, w * 0.98, '#e8c468', { rough: 0.24, emissive: 0.22, castShadow: false });

    // Sculpted Circular Ruyi Cloud Relief Medallions on all 4 facades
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

  // 88F–91F Crown Observatory & Transparent Wind-Damper Atrium
  // Suspension cables inside 88F holding the 660-ton Golden Wind Damper
  [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([cx, cz]) => {
    add('cyl', tx + cx, 26.2, tz + cz, 0.08, 2.2, 0.08, '#cbd5e1', { castShadow: false });
  });
  // Translucent 88F Atrium Glass Envelope (reveals swaying golden sphere inside!)
  add('bambooTier', tx, 25.6, tz, 4.1, 3.2, 4.1, '#67d5c8', { alpha: 0.44, rough: 0.1, castShadow: false });
  // 91F Outdoor Observation Gallery & Stepped Pinnacle Spire
  add('bambooTier', tx, 28.1, tz, 2.5, 1.9, 2.5, '#2f7e7a', { rough: 0.2, castShadow: false });
  add('cyl', tx, 30.2, tz, 1.15, 2.4, 1.15, '#cde5e2', { rough: 0.22, castShadow: false });
  add('taperLeg', tx, 33.4, tz, 0.42, 4.6, 0.42, '#eef7f6', { rx: Math.PI, rough: 0.18, emissive: 0.25, castShadow: false });

  // Surrounding Xinyi Financial District & Nan Shan Plaza Towers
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
  // Classical Emerald Dome on Xinyi Heritage Building
  add('sphere', 6.5, 8.2, -29.5, 4.2, 3.2, 4.2, '#2d6a4f', { rough: 0.35, castShadow: false });

  // ------------------------------------------------------------------------
  // 3. Rooftop Sky-Deck Architectural Platform, Wood Planks & Glass Balustrades
  // ------------------------------------------------------------------------
  // Structural Slab & Travertine Coping Trim
  add('rbox', 0, -0.62, 0, 30.4, 1.0, 30.4, '#cfc5b4', { rough: 0.65, castShadow: false });
  // Warm Teak Hardwood Deck Floor (Material 1: Procedural Wood Grain & Plank Seams!)
  add('panel', 0, -0.06, 0, 29.2, 0.14, 29.2, '#d8b692', { matType: 1, rough: 0.55, castShadow: false });

  // Brushed Champagne-Gold Perimeter Railing Posts & Top Cylindrical Handrails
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
  // Elevated White Travertine Pool Terrace (with cutout basin so water has depth)
  add('rbox', -10.3, 0.12, -11.1, 6.6, 0.24, 5.8, '#f3eee4', { rough: 0.55 });
  add('rbox', 9.2, 0.12, -11.1, 8.8, 0.24, 5.8, '#f3eee4', { rough: 0.55 });
  add('rbox', -1.1, 0.12, -13.45, 11.8, 0.24, 1.1, '#f3eee4', { rough: 0.55 });
  add('rbox', -1.1, 0.12, -8.75, 11.8, 0.24, 1.1, '#f3eee4', { rough: 0.55 });
  // Turquoise Mosaic Pool Floor Basin
  add('panel', -1.1, 0.01, -11.1, 11.6, 0.04, 3.8, '#1b8fa3', { rough: 0.3, castShadow: false });
  // Animated Sparkling Water Surface (Material 2: Animated Water Shader!)
  add('panel', -1.1, 0.18, -11.1, 11.5, 0.04, 3.7, '#38c6d9', {
    matType: 2, alpha: 0.82, rough: 0.1, castShadow: false
  });

  // Wooden Resort Entry Steps & Pergola Archway ("泳池入口")
  add('rbox', -7.8, 0.07, -7.8, 2.2, 0.14, 0.8, '#c69563', { rough: 0.5 });
  add('cyl', -8.85, 1.3, -8.25, 0.22, 2.6, 0.22, '#f4efe6', { rough: 0.35 });
  add('cyl', -6.75, 1.3, -8.25, 0.22, 2.6, 0.22, '#f4efe6', { rough: 0.35 });
  add('rboxSoft', -7.8, 2.55, -8.25, 2.75, 0.48, 0.48, '#235b94', { rough: 0.28 });

  // Sculpted Curved White Resort Sun-Loungers + Striped Parasol Umbrella
  [6.6, 8.3].forEach((lx) => {
    add('rboxSoft', lx, 0.34, -11.5, 0.92, 0.18, 1.95, '#ffffff', { rough: 0.3 });
    add('rboxSoft', lx, 0.62, -12.32, 0.88, 0.16, 0.72, '#ffffff', { rx: 0.55, rough: 0.3 });
    add('capsule', lx, 0.78, -12.5, 0.22, 0.45, 0.22, '#38bdf8', { rz: Math.PI * 0.5, rough: 0.4 });
  });
  // Resort Umbrella
  add('cyl', 7.45, 1.35, -10.3, 0.09, 2.4, 0.09, '#a47148', { rough: 0.45 });
  add('cone', 7.45, 2.55, -10.3, 2.5, 0.68, 2.5, '#f4a261', { rough: 0.45 });

  // Organic Multi-Segment Curved Coconut Palm Trees (No triangles!)
  const addPalmTree = (px, pz, lean) => {
    for (let s = 0; s < 5; s++) {
      const t = s / 4;
      add('taperLeg', px + lean * t * t, 0.32 + s * 0.52, pz, 0.38 - s * 0.04, 0.6, 0.38 - s * 0.04, '#8d5b3c', {
        rz: -lean * t * 0.35, rough: 0.7
      });
    }
    const topX = px + lean, topY = 2.85;
    // Coconuts
    add('sphere', topX + 0.14, topY - 0.12, pz + 0.1, 0.24, 0.24, 0.24, '#5c3a21', { rough: 0.5 });
    // 6 Arching Smooth Ellipsoid Palm Fronds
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
  // Plush Navy Circular Area Rug + Brass Rim
  add('cyl', 0, 0.02, -3.4, 9.6, 0.05, 7.2, '#24354f', { matType: 4, rough: 0.9, castShadow: false });
  // Beveled Round Walnut Conference Table on Brushed-Brass Pedestal
  add('cyl', 0, 0.08, -3.4, 1.35, 0.08, 1.35, '#c8a45d', { rough: 0.22 });
  add('cyl', 0, 0.42, -3.4, 0.36, 0.68, 0.36, '#4a3525', { rough: 0.4 });
  add('cyl', 0, 0.78, -3.4, 2.55, 0.12, 2.55, '#8c5832', { rough: 0.28 });
  // Glowing Mini Hologram Base & Mini Holo Taipei 101 on Round Table
  add('cyl', 0, 0.86, -3.4, 0.55, 0.06, 0.55, '#1e293b', { rough: 0.2 });
  add('cone', 0, 1.15, -3.4, 0.36, 0.55, 0.36, '#38bdf8', { emissive: 0.85, alpha: 0.75, castShadow: false });

  // 4 Sculpted Mid-Century Modern Curved Tub Armchairs around Conference Table
  [
    [-2.25, -4.45, 0.65],
    [2.25, -4.45, -0.65],
    [-2.25, -2.35, 2.45],
    [2.25, -2.35, -2.45]
  ].forEach(([cx, cz, cry]) => {
    add('cyl', cx, 0.18, cz, 0.14, 0.34, 0.14, '#c8a45d', { rough: 0.25 });
    add('cyl', cx, 0.38, cz, 1.08, 0.22, 1.08, '#b84a39', { rough: 0.55 });
    // Curved Wrap-Around Backrest Cushion
    add('rboxSoft', cx - Math.sin(cry) * 0.34, 0.68, cz - Math.cos(cry) * 0.34, 1.06, 0.48, 0.36, '#c85543', {
      ry: cry, rough: 0.52
    });
    add('sphere', cx, 0.52, cz, 0.84, 0.2, 0.84, '#e07a5f', { rough: 0.6 });
  });

  // Curved OLED Analytics Presentation Stand
  add('cyl', -3.7, 0.48, -6.2, 0.1, 0.95, 0.1, '#475569', { rough: 0.25 });
  add('cyl', -2.7, 0.48, -6.2, 0.1, 0.95, 0.1, '#475569', { rough: 0.25 });
  add('rbox', -3.2, 1.18, -6.2, 2.3, 1.15, 0.12, '#0f172a', { rough: 0.18 });
  add('panel', -3.2, 1.18, -6.12, 2.1, 0.95, 0.03, '#1d4ed8', { emissive: 0.72, rough: 0.1 });

  // ------------------------------------------------------------------------
  // 6. Zone `cafe`: Taiwan Bubble-Tea (珍珠奶茶) & Espresso Sky Bar
  // ------------------------------------------------------------------------
  // Rounded Walnut Bar Base + White Carrara Marble Countertop
  add('rboxSoft', 10.6, 0.52, -4.7, 3.5, 1.04, 1.15, '#7c4d2b', { rough: 0.42 });
  add('rbox', 10.6, 1.08, -4.7, 3.68, 0.12, 1.3, '#f8fafc', { rough: 0.16 });
  // Gleaming Chrome Espresso Machine
  add('rboxSoft', 11.4, 1.44, -4.7, 0.88, 0.62, 0.68, '#cbd5e1', { rough: 0.14 });
  add('cyl', 11.4, 1.8, -4.7, 0.72, 0.1, 0.52, '#94a3b8', { rough: 0.16 });
  // Signature Taiwan Boba Pearl Milk Tea Cups (with Dome Lid & Straw!)
  [9.5, 10.05].forEach((bx, bi) => {
    add('taperLeg', bx, 1.3, -4.55, 0.24, 0.34, 0.24, '#e6be8a', { rx: Math.PI, rough: 0.22 });
    add('sphere', bx, 1.47, -4.55, 0.24, 0.16, 0.24, '#ffffff', { alpha: 0.75, rough: 0.1 });
    add('cyl', bx + 0.03, 1.58, -4.55, 0.035, 0.28, 0.035, bi === 0 ? '#ef4444' : '#10b981', { rz: -0.18 });
  });
  // Round Bistro Table & Cushioned Barstools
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
  // Sculpted Executive Desk (Curved Cream Top + Walnut Side Pedestals)
  add('rboxSoft', -11.4, 0.42, 4.0, 0.75, 0.84, 1.25, '#5c3d28', { rough: 0.38 });
  add('rboxSoft', -9.0, 0.42, 4.0, 0.75, 0.84, 1.25, '#5c3d28', { rough: 0.38 });
  add('rboxSoft', -10.2, 0.86, 4.0, 3.45, 0.14, 1.45, '#f5f0e6', { rough: 0.22 });
  // Front Brass Nameplate Plaque
  add('rbox', -10.2, 0.52, 3.32, 2.2, 0.45, 0.08, '#182232', { rough: 0.2 });
  // Dual Curved Executive Monitors
  add('rbox', -10.75, 1.28, 3.72, 1.05, 0.62, 0.08, '#0f172a', { ry: 0.18, rough: 0.15 });
  add('panel', -10.73, 1.28, 3.77, 0.96, 0.52, 0.03, '#f59e0b', { ry: 0.18, emissive: 0.75 });
  add('rbox', -9.65, 1.28, 3.72, 1.05, 0.62, 0.08, '#0f172a', { ry: -0.18, rough: 0.15 });
  add('panel', -9.67, 1.28, 3.77, 0.96, 0.52, 0.03, '#38bdf8', { ry: -0.18, emissive: 0.75 });
  // Floating Golden Crown Chandelier Sculpture above CEO Suite
  add('thinRing', -10.2, 2.35, 4.3, 1.45, 1.45, 1.45, '#eab308', { rx: Math.PI * 0.5, rough: 0.16, emissive: 0.35 });
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    add('sphere', -10.2 + Math.cos(a) * 0.7, 2.48, 4.3 + Math.sin(a) * 0.7, 0.18, 0.18, 0.18, '#fef08a', { emissive: 0.9 });
  }
  // Tempered Glass & Brass Suite Partitions
  add('panel', -6.65, 0.95, 4.75, 0.08, 1.85, 6.2, '#a8d5e5', { alpha: 0.28, rough: 0.08, castShadow: false });
  add('panel', -10.1, 0.95, 1.62, 6.8, 1.85, 0.08, '#a8d5e5', { alpha: 0.28, rough: 0.08, castShadow: false });
  add('cyl', -6.65, 1.88, 4.75, 0.09, 6.2, 0.09, '#c8a45d', { rx: Math.PI * 0.5, rough: 0.22 });
  add('cyl', -10.1, 1.88, 1.62, 0.09, 6.8, 0.09, '#c8a45d', { rz: Math.PI * 0.5, rough: 0.22 });

  // ------------------------------------------------------------------------
  // 8. All 8 Detailed AI Workstations (Real Desk Legs, Ergonomic Chairs, Curved Monitors, Lush Planters!)
  // ------------------------------------------------------------------------
  AI_ROSTER.forEach((r, idx) => {
    const { x, z, rug } = r.desk;

    // Soft Woven Rounded Area Rug
    add('rbox', x, 0.02, z + 0.15, 4.4, 0.04, 3.7, rug, { matType: 4, rough: 0.88, castShadow: false });

    // Rounded-Edge Walnut Desk Top + 4 Sleek Brushed-Steel Tapered Legs (Real legroom!)
    add('rboxSoft', x, 0.76, z - 0.18, 2.45, 0.11, 1.08, '#8a5a36', { rough: 0.32 });
    [[-1.05, -0.56], [1.05, -0.56], [-1.05, 0.2], [1.05, 0.2]].forEach(([lx, lz]) => {
      add('taperLeg', x + lx, 0.38, z + lz, 0.1, 0.74, 0.1, '#cbd5e1', { rough: 0.2 });
    });

    // Articulated Monitor Arm + Ultra-Thin Curved Ultrawide Screen + Keyboard & Coffee Mug
    add('cyl', x, 0.96, z - 0.48, 0.09, 0.34, 0.09, '#475569', { rough: 0.22 });
    add('rboxSoft', x, 1.24, z - 0.38, 1.58, 0.86, 0.09, '#111827', { rough: 0.16 });
    // Keyboard & Mouse Pad on Desk
    add('rbox', x, 0.83, z + 0.08, 0.68, 0.03, 0.24, '#e2e8f0', { rough: 0.3 });
    add('cyl', x + 0.78, 0.9, z + 0.05, 0.13, 0.18, 0.13, '#ffffff', { rough: 0.2 });

    // Ergonomic Swivel Office Chair (Pedestal + Contoured Seat + Curved Lumbar Backrest)
    const chairZ = z + 1.55;
    add('cyl', x, 0.06, chairZ, 0.52, 0.06, 0.52, '#334155', { rough: 0.3 });
    add('cyl', x, 0.24, chairZ, 0.09, 0.34, 0.09, '#64748b', { rough: 0.22 });
    add('rboxSoft', x, 0.44, chairZ, 0.74, 0.13, 0.72, '#1e293b', { rough: 0.48 });
    add('rboxSoft', x, 0.82, chairZ + 0.28, 0.68, 0.68, 0.13, '#1e293b', { rx: -0.14, rough: 0.48 });

    // Alternating Sleek Rounded Server Tower OR Modern Multi-Shelf Bookcase
    if (idx % 2 === 0) {
      add('rboxSoft', x - 1.68, 0.88, z - 0.82, 0.82, 1.72, 0.82, '#1e293b', { rough: 0.26 });
      add('panel', x - 1.68, 1.35, z - 0.39, 0.48, 0.09, 0.03, '#10b981', { emissive: 0.9 });
      add('panel', x - 1.68, 1.15, z - 0.39, 0.48, 0.09, 0.03, '#38bdf8', { emissive: 0.85 });
    } else {
      add('rboxSoft', x + 1.68, 0.86, z - 0.85, 1.05, 1.68, 0.52, '#9c6644', { rough: 0.42 });
      // Colorful Rounded Book Volumes on Shelves
      add('rbox', x + 1.52, 1.25, z - 0.72, 0.36, 0.36, 0.34, '#ef4444', { rough: 0.4 });
      add('rbox', x + 1.86, 1.23, z - 0.72, 0.28, 0.32, 0.34, '#3b82f6', { rough: 0.4 });
      add('rbox', x + 1.68, 0.72, z - 0.72, 0.55, 0.34, 0.34, '#f59e0b', { rough: 0.4 });
    }

    // Ceramic Planter Pot + Multi-Sphere Lush Monstera / Fiddle-Leaf Foliage
    const px = idx % 2 === 0 ? x + 1.62 : x - 1.62;
    const pz = z + 1.12;
    add('taperLeg', px, 0.26, pz, 0.46, 0.52, 0.46, '#f8fafc', { rx: Math.PI, rough: 0.25 });
    add('sphere', px, 0.72, pz, 0.68, 0.58, 0.68, '#2d8a4e', { rough: 0.45 });
    add('sphere', px + 0.16, 0.96, pz - 0.1, 0.48, 0.46, 0.48, '#3da35d', { rough: 0.45 });
    add('sphere', px - 0.15, 0.88, pz + 0.12, 0.44, 0.42, 0.44, '#246e3e', { rough: 0.45 });

    // Tempered Glass Cubicle Divider with Brushed-Brass Frame
    add('panel', x, 0.86, z - 1.62, 4.3, 1.62, 0.07, '#cce7f0', { alpha: 0.28, rough: 0.08, castShadow: false });
    add('cyl', x, 1.68, z - 1.62, 0.07, 4.35, 0.07, '#c8a45d', { rz: Math.PI * 0.5, rough: 0.24 });
  });

  staticWorldItems = items;
}

/* ==========================================================================
   Dynamic Per-Frame Items: Animated Monitors, Damper, Swim Rings & 9 Smooth Designer-Toy Characters!
   ========================================================================== */

function buildDynamicItems(nowSec, dtScale = 1) {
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

  // 1. Swaying 660-Ton Metallic Gold Wind Damper inside Taipei 101 88F!
  const damperSway = Math.sin(nowSec * 1.3) * 0.22;
  add('sphere', -18.5 + damperSway, 25.35, -28.0, 2.05, 2.05, 2.05, '#f5b942', {
    rough: 0.12, emissive: 0.48, castShadow: false
  });
  // Blinking Taipei 101 Spire Aviation Beacon
  if (Math.sin(nowSec * 3.8) > -0.25) {
    add('sphere', -18.5, 35.85, -28.0, 0.62, 0.62, 0.62, '#ff4d6d', { emissive: 1.0, castShadow: false });
  }

  // 2. Plump Glossy Torus Swim Rings Bobbing in the Infinity Pool
  const bob1 = Math.sin(nowSec * 2.4) * 0.05;
  add('torus', 2.6, 0.22 + bob1, -11.5, 1.05, 1.05, 1.05, '#fbbf24', { rough: 0.15 });
  add('torus', -5.2, 0.22 - bob1, -10.7, 0.96, 0.96, 0.96, '#fb7185', { rough: 0.15 });

  // 3. Dynamic Workstation Monitor Screens (Amber Glow for Active Baton, Cool Code Blue for Standby)
  AI_ROSTER.forEach((r) => {
    const isWorking = handoffState.currentBaton === r.id;
    add('panel', r.desk.x, 1.24, r.desk.z - 0.32, 1.44, 0.72, 0.03, isWorking ? '#f59e0b' : '#2563eb', {
      emissive: isWorking ? 0.92 : 0.68, rough: 0.1, castShadow: false
    });
  });

  // 4. Step & Sculpt All 9 High-Detail Non-Voxel Designer-Toy Characters!
  const turnAlpha = 1 - Math.pow(1 - 0.22, dtScale);
  const deskTurnAlpha = 1 - Math.pow(1 - 0.18, dtScale);

  simAgents.forEach((ag, idx) => {
    stepAgentAI(ag, idx, dtScale);

    const dx = ag.targetX - ag.x;
    const dz = ag.targetZ - ag.z;
    const dist = Math.hypot(dx, dz);
    const isMoving = dist > 0.05;

    if (isMoving) {
      const speed = (ag.inPool ? 0.032 : 0.062) * dtScale;
      ag.x += (dx / dist) * Math.min(speed, dist);
      ag.z += (dz / dist) * Math.min(speed, dist);
      const desiredYaw = Math.atan2(dx, dz);
      // Smooth angular turn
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
    // Helper to place character-local part (lx=right, ly=up, lz=forward) into world space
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
      // Adorable Swimming Pose inside Glossy Mint Lifebuoy Torus!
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
      // Grok Bot: Sleek Floating Anti-Gravity Spherical Scout Droid (Eve / BB-8 style!)
      part('thinRing', 0, 0.12, 0, 0.72, 0.72, 0.72, '#38bdf8', {
        rx: Math.PI * 0.5, emissive: 0.92, castShadow: false
      });
      part('sphere', 0, 0.58 + bounce, 0, 0.68, 0.66, 0.64, ag.suitColor, { rough: 0.14 });
      part('thinRing', 0, 0.58 + bounce, 0, 0.71, 0.71, 0.71, ag.accentColor, {
        rx: Math.PI * 0.5, rough: 0.2
      });
      // Floating Oval Winglet Hands
      const wingTilt = Math.sin(nowSec * 3.4 + idx) * 0.15;
      part('capsule', -0.44, 0.58 + bounce, 0.04, 0.14, 0.34, 0.2, ag.headColor, { rz: 0.22 + wingTilt });
      part('capsule', 0.44, 0.58 + bounce, 0.04, 0.14, 0.34, 0.2, ag.headColor, { rz: -0.22 - wingTilt });
      buildCharacterHead(part, ag, idx, 1.18 + bounce, nowSec);
      // Cute Scout Ear Fins
      part('cone', -0.34, 1.54 + bounce, -0.02, 0.18, 0.32, 0.18, ag.accentColor, { rz: 0.42 });
      part('cone', 0.34, 1.54 + bounce, -0.02, 0.18, 0.32, 0.18, ag.accentColor, { rz: -0.42 });
      ag._headTopY = 1.92 + bounce;
      return;
    }

    // Articulated Smooth Capsule Legs & Rounded Designer Shoes
    const swing = isMoving ? Math.sin(ag.walkPhase) * 0.45 : 0;
    const stepLiftL = isMoving ? Math.max(0, Math.sin(ag.walkPhase)) * 0.08 : 0;
    const stepLiftR = isMoving ? Math.max(0, -Math.sin(ag.walkPhase)) * 0.08 : 0;

    // Left Leg + Rounded Shoe
    part('capsule', -0.17, 0.28 + stepLiftL, swing * 0.22, 0.18, 0.28, 0.18, '#334155', { rx: -swing * 0.6, rough: 0.35 });
    part('sphere', -0.17, 0.11 + stepLiftL, swing * 0.26 + 0.05, 0.22, 0.16, 0.30, '#1e293b', { rough: 0.28 });

    // Right Leg + Rounded Shoe
    part('capsule', 0.17, 0.28 + stepLiftR, -swing * 0.22, 0.18, 0.28, 0.18, '#334155', { rx: swing * 0.6, rough: 0.35 });
    part('sphere', 0.17, 0.11 + stepLiftR, -swing * 0.26 + 0.05, 0.22, 0.16, 0.30, '#1e293b', { rough: 0.28 });

    // Smooth Sculpted Vinyl-Toy Torso + Chest Core / Collar Detail
    part('capsule', 0, 0.72 + bounce, 0, 0.62, 0.42, 0.50, ag.suitColor, { rough: 0.2 });
    // Accent Chest Emblem / Tie / Reactor Core
    if (ag.isBoss) {
      part('cone', 0, 0.76 + bounce, 0.24, 0.16, 0.32, 0.08, '#f5b942', { rx: Math.PI, rough: 0.2, emissive: 0.25 });
    } else {
      part('sphere', 0, 0.76 + bounce, 0.24, 0.18, 0.18, 0.09, ag.accentColor, { emissive: 0.55, rough: 0.12 });
    }

    // Smooth Swinging Capsule Arms & Rounded Hands (or Typing Gesture at Desk!)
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

    // Smooth Porcelain Head + Curved Glass Visor + Expressive Eyes + Unique Accessories
    const headY = 1.34 + bounce;
    buildCharacterHead(part, ag, idx, headY, nowSec);

    // Backpacks / Jetpacks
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

/* Sculpt Smooth Porcelain-Finish Rounded Head, Curved Glass Visor, Blinking Oval Eyes & Accessories */
function buildCharacterHead(part, ag, idx, headY, nowSec) {
  // 1. Glossy Porcelain Ellipsoid Helmet / Head (NO cube corners!)
  part('sphere', 0, headY, 0, 0.88, 0.78, 0.80, ag.headColor, { rough: 0.12 });

  // 2. Curved Obsidian Glass Visor Window smoothly contoured into the front face
  part('sphere', 0, headY - 0.02, 0.16, 0.72, 0.50, 0.56, '#0b1324', { rough: 0.05 });

  // 3. Expressive Blinking LED Capsule/Sphere Eyes + Soft Cheek Highlights
  const blink = Math.sin(nowSec * 1.85 + idx * 2.1) > 0.965;
  const eyeScaleY = blink ? 0.03 : 0.16;

  if (ag.accessory === 'cyber_visor') {
    // Grok's sleek horizon cyber-light bar across visor
    part('capsule', 0, headY + 0.01, 0.43, 0.07, 0.34, 0.06, '#f8fafc', { rz: Math.PI * 0.5, emissive: 0.98, castShadow: false });
  } else {
    const leftEyeCol = ag.accessory === 'golden_halo' ? '#60a5fa' : ag.eyeColor;
    const rightEyeCol = ag.accessory === 'golden_halo' ? '#fde047' : ag.eyeColor;
    part('sphere', -0.15, headY + 0.01, 0.42, 0.11, eyeScaleY, 0.06, leftEyeCol, { emissive: 0.96, castShadow: false });
    part('sphere', 0.15, headY + 0.01, 0.42, 0.11, eyeScaleY, 0.06, rightEyeCol, { emissive: 0.96, castShadow: false });
    // Tiny cute white eye-catchlight glints when open!
    if (!blink) {
      part('sphere', -0.12, headY + 0.05, 0.445, 0.035, 0.035, 0.03, '#ffffff', { emissive: 1.0, castShadow: false });
      part('sphere', 0.18, headY + 0.05, 0.445, 0.035, 0.035, 0.03, '#ffffff', { emissive: 1.0, castShadow: false });
    }
  }

  // 4. Signature Character Headwear & Accessories
  switch (ag.accessory) {
    case 'royal_crown': {
      // Boss Golden Multi-Point Crown + Gemstones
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
      // Over-ear Studio Headphones (Curved Headband + Cushioned Ear-Cups)
      part('cyl', -0.45, headY, 0, 0.22, 0.12, 0.22, ag.accentColor, { rz: Math.PI * 0.5, rough: 0.2 });
      part('cyl', 0.45, headY, 0, 0.22, 0.12, 0.22, ag.accentColor, { rz: Math.PI * 0.5, rough: 0.2 });
      part('torus', 0, headY + 0.05, 0, 0.46, 0.44, 0.22, '#475569', { rough: 0.22 });
      break;
    }
    case 'twin_antennas': {
      // Twin Rounded Antenna Stalks with Glowing Mint Orbs
      part('cyl', -0.22, headY + 0.42, 0, 0.045, 0.22, 0.045, '#94a3b8', { rz: 0.22 });
      part('sphere', -0.25, headY + 0.54, 0, 0.11, 0.11, 0.11, '#34d399', { emissive: 0.9 });
      part('cyl', 0.22, headY + 0.42, 0, 0.045, 0.22, 0.045, '#94a3b8', { rz: -0.22 });
      part('sphere', 0.25, headY + 0.54, 0, 0.11, 0.11, 0.11, '#34d399', { emissive: 0.9 });
      break;
    }
    case 'inspector_glasses': {
      // ChatGPT QA Chief's Golden Round Inspector Eyeglasses!
      part('thinRing', -0.15, headY + 0.01, 0.44, 0.24, 0.24, 0.24, '#f5b942', { rough: 0.15, emissive: 0.22 });
      part('thinRing', 0.15, headY + 0.01, 0.44, 0.24, 0.24, 0.24, '#f5b942', { rough: 0.15, emissive: 0.22 });
      part('cyl', 0, headY + 0.02, 0.44, 0.025, 0.08, 0.025, '#f5b942', { rz: Math.PI * 0.5 });
      break;
    }
    case 'golden_halo': {
      // Gemini Auditor's Serene Floating Golden Halo Ring
      const haloBob = Math.sin(nowSec * 2.8) * 0.025;
      part('thinRing', 0, headY + 0.52 + haloBob, 0, 0.54, 0.54, 0.54, '#f5b942', {
        rx: Math.PI * 0.46, emissive: 0.82, castShadow: false
      });
      break;
    }
    case 'beret_satchel': {
      // Muse Scholar's Jaunty Tilted Royal-Blue Beret Cap!
      part('sphere', 0.05, headY + 0.34, -0.02, 0.68, 0.22, 0.66, '#1d4ed8', { rz: -0.16, rough: 0.55 });
      part('cyl', 0.07, headY + 0.46, -0.02, 0.035, 0.09, 0.035, '#1e3a8a', { rz: -0.16 });
      break;
    }
    case 'cyber_visor': {
      // Grok's Comms Antenna with Pulsing Tip
      part('cyl', 0.34, headY + 0.36, -0.06, 0.035, 0.28, 0.035, '#94a3b8', {});
      part('sphere', 0.34, headY + 0.52, -0.06, 0.09, 0.09, 0.09, '#38bdf8', { emissive: 0.95 });
      break;
    }
  }
}

/* Autonomous Character Waypoint Decision Logic */
function stepAgentAI(ag, idx, dtScale = 1) {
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

/* ==========================================================================
   HANDOFF.md Markdown Parser & Overlay Pin Synchronization
   ========================================================================== */

const AGENT_MATCH_PATTERNS = AI_ROSTER.flatMap((seat) => {
  const keys = new Set([seat.id.toLowerCase(), ...seat.aliases.map((a) => a.toLowerCase())]);
  return [...keys].map((pattern) => ({ pattern, seatId: seat.id }));
}).sort((a, b) => b.pattern.length - a.pattern.length);

function normalizeAgentId(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  const cleaned = rawText.replace(/`/g, '').trim().toLowerCase();
  if (!cleaned) return '';
  for (const { pattern, seatId } of AGENT_MATCH_PATTERNS) {
    if (cleaned.includes(pattern)) return seatId;
  }
  return '';
}

function getNextHandoffNumber(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 1;
  let maxNum = 0;
  for (const entry of entries) {
    const m = entry && typeof entry.header === 'string' && entry.header.match(/#\s*(\d+)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return maxNum > 0 ? maxNum + 1 : entries.length + 1;
}

function parseHandoffMarkdown(md) {
  const src = typeof md === 'string' ? md : '';
  const getMeta = (label) => {
    const m = src.match(new RegExp(`\\*\\*${label}\\*\\*[：:][ \\t]*([^\\r\\n]*)`));
    return m ? m[1].replace(/`/g, '').trim() : '';
  };

  const projectName = getMeta('當前專案名稱') || '台北 101 AI 團隊總部';
  const rawBaton = getMeta('目前負責棒次');
  const rawLast = getMeta('上一棒完成者');
  const globalStatus = (getMeta('全局狀態') || '進行中').split('（')[0].trim();
  const updatedAt = getMeta('最後更新時間') || '剛剛';

  const strippedMd = src.replace(/```[\s\S]*?```/g, '');
  const entries = strippedMd.split(/^###\s+\[/m).slice(1).map((chunk) => {
    const full = '[' + chunk;
    const header = full.split('\n')[0].trim();
    const nm = full.match(/\*\*下一棒點名\*\*[：:][ \t]*([^\r\n]*)/);
    const nextRaw = (nm && nm[1].replace(/`/g, '').trim()) || '待指派';
    const extract = (p) => {
      const m = full.match(
        new RegExp(`-\\s*\\*\\*${p}[^*]*\\*\\*[：:]?([\\s\\S]*?)(?=\\n-\\s*\\*\\*[1-4]\\.|\\n#{1,6}\\s|\\n---+\\s*(?:\\n|$)|$)`)
      );
      return m
        ? m[1]
            .split('\n')
            .map((l) => l.replace(/^\s*-\s*/, '').trim())
            .filter((l) => l && !/^---+$/.test(l))
        : [];
    };
    return {
      header,
      signerSeatId: normalizeAgentId(header),
      nextRaw,
      nextSeatId: normalizeAgentId(nextRaw),
      confirmed: extract('1\\.'),
      guess: extract('2\\.'),
      unverified: extract('3\\.'),
      boss: extract('4\\.')
    };
  });

  const resolvedBaton = normalizeAgentId(rawBaton) || (entries[0] && entries[0].nextSeatId) || '';
  const resolvedLast = normalizeAgentId(rawLast) || (entries[0] && entries[0].signerSeatId) || '';

  return {
    projectName,
    currentBatonRaw: rawBaton || (entries[0] && entries[0].nextRaw) || '待指派',
    currentBaton: resolvedBaton,
    lastSigner: resolvedLast,
    globalStatus,
    updatedAt,
    entries
  };
}

function applyHandoffToSimulation() {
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

let renderer = null, canvas = null, overlayEl = null;
let viewW = 800, viewH = 500;
let rafId = null;
let lastFrameTs = 0;
let isPageVisible = true;
const frameItemsBuffer = [];
const pinDomMap = new Map();
const deskSignDomMap = new Map();

const STATIC_DESK_SIGNS = [
  { id: 'sign-ceo', x: -10.2, y: 0.92, z: 3.18, isCeo: true, label: '執行長 FREEWIND', agentId: null },
  { id: 'sign-pool-arch', x: -7.8, y: 2.95, z: -8.25, isArch: true, label: '泳池入口', agentId: null },
  ...AI_ROSTER.map((r) => ({
    id: `sign-${r.id}`,
    x: r.desk.x - 1.05,
    y: 1.86,
    z: r.desk.z - 1.62,
    name: r.name,
    sub: r.title,
    agentId: r.id
  }))
];

const STATIC_ZONE_ORBS = [
  { id: 'orb-pool', icon: '🏊', x: -5.2, y: 2.35, z: -9.0, zone: 'pool', title: '101 高空無邊際泳池' },
  { id: 'orb-meet', icon: '💬', x: 0.0, y: 2.2, z: -3.4, zone: 'meeting', title: '中央圓桌交接討論區' },
  { id: 'orb-cafe', icon: '☕', x: 10.4, y: 2.4, z: -4.7, zone: 'cafe', title: '台灣珍奶與手沖咖啡吧' }
];

function syncOverlayPins() {
  if (!renderer || !overlayEl) return;

  STATIC_DESK_SIGNS.forEach((ds) => {
    let el = deskSignDomMap.get(ds.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'desk-sign-3d';
      if (ds.isCeo) {
        el.innerHTML = `<div class="desk-sign-ceo">${ds.label}</div>`;
      } else if (ds.isArch) {
        el.innerHTML = `<div class="desk-sign-ceo" style="background:#1e568a;color:#fff;border-color:#93c5fd;font-size:10px;">🏊 ${ds.label}</div>`;
      } else {
        el.innerHTML = `<div class="ai-nameplate-3d"><span>${ds.name}</span><span class="ai-nameplate-sub">${ds.sub}</span></div>`;
      }
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ds.agentId) {
          selectedAgentId = ds.agentId;
          renderBottomSheet();
        }
        focusCameraOnPoint(ds.x, ds.z, 20);
      });
      overlayEl.appendChild(el);
      deskSignDomMap.set(ds.id, el);
    }

    const proj = renderer.projectToScreen(ds.x, ds.y, ds.z);
    if (!proj || proj.sx < -60 || proj.sx > viewW + 60 || proj.sy < -60 || proj.sy > viewH + 60) {
      if (el.style.display !== 'none') el.style.display = 'none';
      return;
    }
    if (el.style.display !== 'block') el.style.display = 'block';
    const sc = Math.max(0.68, Math.min(1.06, 26 / proj.depth));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
    el.style.zIndex = String(Math.max(1, Math.round(440 - proj.depth * 5)));
  });

  STATIC_ZONE_ORBS.forEach((orb) => {
    let el = deskSignDomMap.get(orb.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'zone-orb-3d';
      el.title = orb.title;
      el.textContent = orb.icon;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const zBtn = document.querySelector(`.zone-sq-btn[data-zone="${orb.zone}"]`);
        if (zBtn) zBtn.click();
      });
      overlayEl.appendChild(el);
      deskSignDomMap.set(orb.id, el);
    }
    const proj = renderer.projectToScreen(orb.x, orb.y, orb.z);
    if (!proj || proj.sx < -50 || proj.sx > viewW + 50 || proj.sy < -50 || proj.sy > viewH + 50) {
      if (el.style.display !== 'none') el.style.display = 'none';
      return;
    }
    if (el.style.display !== 'flex') el.style.display = 'flex';
    const sc = Math.max(0.74, Math.min(1.12, 27 / proj.depth));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
    el.style.zIndex = String(Math.max(1, Math.round(470 - proj.depth * 5)));
  });

  simAgents.forEach((ag) => {
    let entry = pinDomMap.get(ag.id);
    if (!entry) {
      const el = document.createElement('div');
      el.className = 'ai-pin-3d';
      el.title = `${ag.name}（${ag.title}）— 點擊跟隨`;
      el.innerHTML = `
        <div class="ai-speech-pill" style="display:none"></div>
        <div class="ai-pin-icon">
          ${getBrandSvg(ag.id, BRAND_SVGS.Antigravity)}
          <span class="ai-pin-status-dot"></span>
        </div>
      `;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!ag.isBoss) {
          selectedAgentId = ag.id;
          renderBottomSheet();
        }
        focusCameraOnPoint(ag.x, ag.z, 18.5);
      });
      overlayEl.appendChild(el);
      entry = {
        el,
        speechEl: el.querySelector('.ai-speech-pill'),
        lastSpeech: null,
        lastWorking: null,
        lastHanded: null,
        lastSelected: null
      };
      pinDomMap.set(ag.id, entry);
    }

    const { el, speechEl } = entry;
    const proj = renderer.projectToScreen(ag.x, ag._headTopY || 2.0, ag.z);
    if (!proj || proj.sx < -80 || proj.sx > viewW + 80 || proj.sy < -80 || proj.sy > viewH + 80) {
      if (el.style.display !== 'none') el.style.display = 'none';
      return;
    }

    if (el.style.display !== 'flex') el.style.display = 'flex';
    const clampScale = Math.max(0.75, Math.min(1.14, 28 / proj.depth));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${clampScale.toFixed(3)})`;
    el.style.zIndex = String(Math.max(2, Math.round(520 - proj.depth * 5)));

    const isWorking = !ag.isBoss && handoffState.currentBaton === ag.id;
    const isHanded = !ag.isBoss && !isWorking && handoffState.lastSigner === ag.id;
    const isSelected = selectedAgentId === ag.id;

    if (entry.lastWorking !== isWorking) {
      el.classList.toggle('is-working', isWorking);
      entry.lastWorking = isWorking;
    }
    if (entry.lastHanded !== isHanded) {
      el.classList.toggle('is-handed', isHanded);
      entry.lastHanded = isHanded;
    }
    if (entry.lastSelected !== isSelected) {
      el.classList.toggle('is-selected', isSelected);
      entry.lastSelected = isSelected;
    }

    const nextSpeech = ag.speech || '';
    if (entry.lastSpeech !== nextSpeech) {
      if (nextSpeech) {
        speechEl.style.display = 'block';
        speechEl.textContent = nextSpeech;
      } else {
        speechEl.style.display = 'none';
      }
      entry.lastSpeech = nextSpeech;
    }
  });
}

/* ==========================================================================
   Main 60fps WebGL Render Loop & Interactive Camera Controls
   ========================================================================== */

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

  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);

  const camera = {
    eye: [
      cam.tx + cam.dist * cp * sy,
      cam.ty + cam.dist * sp,
      cam.tz + cam.dist * cp * cy
    ],
    target: [cam.tx, cam.ty, cam.tz]
  };

  const dynamicItems = buildDynamicItems(nowSec, dtScale);
  frameItemsBuffer.length = 0;
  for (let i = 0; i < staticWorldItems.length; i++) frameItemsBuffer.push(staticWorldItems[i]);
  for (let i = 0; i < dynamicItems.length; i++) frameItemsBuffer.push(dynamicItems[i]);

  renderer.render(frameItemsBuffer, camera, ENVIRONMENTS[timeMode] || ENVIRONMENTS.day, nowSec);
  syncOverlayPins();

  if (isPageVisible) {
    rafId = requestAnimationFrame(tickFrame);
  }
}

function handleResize() {
  if (!renderer) return;
  const rect = document.getElementById('viewport-stage').getBoundingClientRect();
  viewW = Math.max(300, rect.width);
  viewH = Math.max(300, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(viewW, viewH, dpr);
}

function focusCameraOnPoint(x, z, dist = 21, pitch = 0.56) {
  camTarget.tx = x;
  camTarget.tz = z;
  camTarget.dist = dist;
  camTarget.pitch = pitch;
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
  renderBottomSheet();
}

function bindViewportControls() {
  let down = false, lx = 0, ly = 0, panG = false, pinchD = 0, mx = 0, my = 0;

  const panBy = (dx, dy) => {
    const ps = camTarget.dist * 0.0021;
    const cy = Math.cos(camTarget.yaw), sy = Math.sin(camTarget.yaw);
    camTarget.tx = Math.max(-16, Math.min(16, camTarget.tx - (dx * cy + dy * sy) * ps));
    camTarget.tz = Math.max(-16, Math.min(16, camTarget.tz - (-dx * sy + dy * cy) * ps));
  };

  canvas.addEventListener('mousedown', (e) => {
    down = true; lx = e.clientX; ly = e.clientY;
    panG = singleFingerPanMode || e.button === 2 || e.shiftKey;
  });
  window.addEventListener('mousemove', (e) => {
    if (!down) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    if (panG) panBy(dx, dy);
    else {
      camTarget.yaw -= dx * 0.0075;
      camTarget.pitch = Math.max(0.22, Math.min(1.16, camTarget.pitch + dy * 0.006));
    }
  });
  window.addEventListener('mouseup', () => { down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camTarget.dist = Math.max(11, Math.min(52, camTarget.dist + e.deltaY * 0.024));
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      down = true; lx = e.touches[0].clientX; ly = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      down = false;
      const [a, b] = e.touches;
      pinchD = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      mx = (a.clientX + b.clientX) * 0.5;
      my = (a.clientY + b.clientY) * 0.5;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && down) {
      const dx = e.touches[0].clientX - lx, dy = e.touches[0].clientY - ly;
      lx = e.touches[0].clientX; ly = e.touches[0].clientY;
      if (singleFingerPanMode) panBy(dx, dy);
      else {
        camTarget.yaw -= dx * 0.008;
        camTarget.pitch = Math.max(0.22, Math.min(1.16, camTarget.pitch + dy * 0.0065));
      }
    } else if (e.touches.length === 2) {
      const [a, b] = e.touches;
      const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const nmx = (a.clientX + b.clientX) * 0.5;
      const nmy = (a.clientY + b.clientY) * 0.5;
      if (pinchD > 0) camTarget.dist = Math.max(11, Math.min(52, camTarget.dist * (pinchD / Math.max(20, d))));
      panBy(nmx - mx, nmy - my);
      pinchD = d; mx = nmx; my = nmy;
    }
  }, { passive: false });

  canvas.addEventListener('touchend', () => { down = false; pinchD = 0; });
}

/* ==========================================================================
   Bottom Sheet UI & GitHub HANDOFF.md Synchronization
   ========================================================================== */

function buildDispatchPrompt(seat) {
  const latest = handoffState.entries[0];
  const latestHeader = latest ? latest.header : '尚無歷史交接';
  const nextHint = latest && latest.nextSeatId === seat.id ? `\n上一棒特別點名你接手：${latest.nextRaw}` : '';

  return `【台北 101 AI 總部・非同步接力派工單】
你的席位與職稱：${seat.name} — ${seat.title}
當前專案：${handoffState.projectName}${nextHint}

開工步驟：
1. 請先讀取最新共用交接本：
   ${RAW_HANDOFF_URL}
   （最新一筆：${latestHeader}）
2. 嚴格區分上一棒的「1. 已確認完成」與「2. 還在猜」，未經查證請勿把假設當事實；並重點檢查「3. 我沒驗證的地方」。
3. 完成後請依交接本標準 5 格格式（署名：${seat.name}（${seat.title}）、下一棒點名、1.已確認完成、2.還在猜、3.我沒驗證的地方、4.需要老闆拍板）輸出或寫回 HANDOFF.md。`;
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function renderBottomSheet() {
  document.getElementById('sync-status-label').textContent =
    `同步自 GitHub HANDOFF.md（${handoffState.updatedAt}）｜目前接棒：${handoffState.currentBatonRaw}｜狀態：${handoffState.globalStatus}`;

  const latest = handoffState.entries[0];
  const bossItems = latest && latest.boss ? latest.boss.filter((i) => i !== '暫無' && i !== '無') : [];
  const bossBox = document.getElementById('boss-alert-box');
  if (bossItems.length > 0) {
    bossBox.style.display = 'flex';
    document.getElementById('boss-alert-content').textContent = bossItems.join(' / ');
  } else {
    bossBox.style.display = 'none';
  }

  const grid = document.getElementById('agents-cards-grid');
  grid.innerHTML = '';

  AI_ROSTER.filter((r) => {
    if (activeZoneFilter === 'all') return true;
    const sim = simAgents.find((a) => a.id === r.id);
    return (sim && sim.currentZone === activeZoneFilter) || r.homeZone === activeZoneFilter;
  }).forEach((r) => {
    const sim = simAgents.find((a) => a.id === r.id);
    const isWorking = handoffState.currentBaton === r.id;
    const isHanded = !isWorking && handoffState.lastSigner === r.id;
    const isSel = selectedAgentId === r.id;

    let pillCls = 'pill-standby';
    let pillTxt = sim && sim.inPool ? '🏊 泳池待命' : '待命巡航';
    if (isWorking) {
      pillCls = 'pill-working';
      pillTxt = '🔥 接棒趕工中';
    } else if (isHanded) {
      pillCls = 'pill-handed';
      pillTxt = '✓ 剛完成交接';
    }

    const card = document.createElement('div');
    card.className = `agent-card${isSel ? ' is-selected' : ''}`;
    card.innerHTML = `
      <div class="agent-card-top">
        <div class="agent-id-group">
          <div class="agent-badge-mini">${getBrandSvg(r.id)}</div>
          <div>
            <div class="agent-card-name">${r.name}</div>
            <div class="agent-card-role">${r.title} · ${r.ioMode}</div>
          </div>
        </div>
        <span class="status-pill ${pillCls}">${pillTxt}</span>
      </div>
      <div class="agent-card-activity">${r.duty}</div>
      <div class="agent-card-btns">
        <button type="button" class="mini-action-btn is-primary" data-act="dispatch">📋 複製派工指令</button>
        <button type="button" class="mini-action-btn" data-act="follow">🎯 近距離看角色</button>
        <button type="button" class="mini-action-btn" data-act="meet">💬 叫去圓桌</button>
        <button type="button" class="mini-action-btn" data-act="swim">🏊 叫去泳池</button>
      </div>
    `;

    card.querySelector('[data-act="dispatch"]').addEventListener('click', () => {
      selectedAgentId = r.id;
      copyToClipboard(buildDispatchPrompt(r), `${r.name} 派工指令`);
      renderBottomSheet();
    });
    card.querySelector('[data-act="follow"]').addEventListener('click', () => {
      selectedAgentId = r.id;
      if (sim) focusCameraOnPoint(sim.x, sim.z, 13.5, 0.42);
      renderBottomSheet();
    });
    card.querySelector('[data-act="meet"]').addEventListener('click', () => {
      selectedAgentId = r.id;
      sendAgentToZone(r.id, 'meeting');
    });
    card.querySelector('[data-act="swim"]').addEventListener('click', () => {
      selectedAgentId = r.id;
      sendAgentToZone(r.id, 'pool');
    });

    grid.appendChild(card);
  });

  const discussEl = document.getElementById('panel-discuss');
  discussEl.innerHTML = '';
  handoffState.entries.forEach((entry) => {
    const mkList = (arr) =>
      arr.length ? `<ul>${arr.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : `<ul><li>暫無</li></ul>`;

    const div = document.createElement('article');
    div.className = 'handoff-card';
    div.innerHTML = `
      <div class="handoff-card-head">
        <span>${escapeHtml(entry.header)}</span>
        <span class="handoff-next-pill">下一棒 ➔ ${escapeHtml(entry.nextRaw)}</span>
      </div>
      <div class="handoff-grid">
        <div class="h-box"><span class="h-box-tag tag-1">1. 已確認完成</span>${mkList(entry.confirmed)}</div>
        <div class="h-box"><span class="h-box-tag tag-2">2. 還在猜（待驗證）</span>${mkList(entry.guess)}</div>
        <div class="h-box"><span class="h-box-tag tag-3">3. 我沒驗證的地方</span>${mkList(entry.unverified)}</div>
        <div class="h-box"><span class="h-box-tag tag-4">4. 需要老闆拍板</span>${mkList(entry.boss)}</div>
      </div>
    `;
    discussEl.appendChild(div);
  });
}

let toastTimer = null;
function showToast(text) {
  const el = document.getElementById('toast-msg');
  if (!el) return;
  el.textContent = text;
  el.classList.add('is-shown');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-shown');
    toastTimer = null;
  }, 2300);
}

async function copyToClipboard(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`✓ 已複製：${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(`✓ 已複製：${label}`);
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
          applyHandoffToSimulation();
          renderBottomSheet();
          return true;
        }
      }
    } catch {
      // Fallback
    }
  }
  handoffState = parseHandoffMarkdown(FALLBACK_HANDOFF_MD);
  if (!options.keepSelection && handoffState.currentBaton) {
    selectedAgentId = handoffState.currentBaton;
  }
  applyHandoffToSimulation();
  renderBottomSheet();
  return false;
}

function buildGeneratedMarkdown() {
  const unverifiedEl = document.getElementById('f-c3');
  const unverifiedLines = unverifiedEl.value
    .split('\n')
    .map((l) => l.replace(/^-\s*/, '').trim())
    .filter(Boolean);
  const invalidUnverified =
    unverifiedLines.length === 0 ||
    unverifiedLines.every((l) => /^(無|暫無|none|n\/a)$/i.test(l));

  if (invalidUnverified) {
    showToast('⚠️ 依交接鐵律 #2：「3. 我沒驗證的地方」為必填且不可填無');
    unverifiedEl.focus();
    return null;
  }

  const nextNum = String(getNextHandoffNumber(handoffState.entries)).padStart(3, '0');
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const signer = document.getElementById('f-signer').value;
  const nextAi = document.getElementById('f-next').value;
  const note = document.getElementById('f-note').value.trim() || '請依職責接手下一棒';

  const bullets = (id, fb) => {
    const lines = document.getElementById(id).value.split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.length ? lines.map((l) => `  - ${l.replace(/^-\s*/, '')}`).join('\n') : `  - ${fb}`;
  };

  return `### [交接 #${nextNum}] ${ts} | 署名：${signer}
- **動作類型**：交接更新
- **下一棒點名**：\`${nextAi}\`（${note}）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
${bullets('f-c1', '已完成本棒次交辦事項')}
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
${bullets('f-c2', '暫無未驗證假設')}
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
${unverifiedLines.map((l) => `  - ${l}`).join('\n')}
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
${bullets('f-c4', '暫無')}`;
}

function showWebGLFallback(stageEl, reason) {
  const box = document.createElement('div');
  box.className = 'webgl-fallback-banner';
  box.innerHTML = `
    <strong>🏙️ 3D 露台檢視模式暫時無法啟動</strong>
    <span>${escapeHtml(reason || '目前瀏覽器或裝置未啟用 WebGL')}</span>
    <span style="font-size:0.82rem;opacity:0.85;">下方交接本同步、派工指令與 5 格交接產生器皆可正常使用。</span>
  `;
  stageEl.appendChild(box);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const stageEl = document.getElementById('viewport-stage');
    canvas = document.getElementById('office-3d-canvas');
    overlayEl = document.getElementById('overlay-3d-layer');

    try {
      if (!DioramaRenderer) throw new Error('WebGL 引擎腳本未載入');
      renderer = new DioramaRenderer(canvas);
      buildStaticWorld();
      handleResize();
      window.addEventListener('resize', handleResize);
      bindViewportControls();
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

        renderBottomSheet();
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
      const md = buildGeneratedMarkdown();
      if (md) copyToClipboard(md, '標準 5 格交接 Markdown');
    });

    syncFromGitHub(false);
    startRenderLoop();
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    AI_ROSTER,
    normalizeAgentId,
    parseHandoffMarkdown,
    getNextHandoffNumber,
    getBrandSvg
  };
}
