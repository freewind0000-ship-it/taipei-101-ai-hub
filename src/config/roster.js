/* ==========================================================================
   TAIPEI 101 AI HUB — Roster, Waypoints, Environments & Fallback Configuration
   ========================================================================== */

export const REPO_OWNER = 'freewind0000-ship-it';
export const REPO_NAME = 'taipei-101-ai-hub';
export const RAW_HANDOFF_URL = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/HANDOFF.md`;

/* Crisp Brand / Role SVG Badges */
export const BRAND_SVGS = {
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
export function getBrandSvg(id, fallback = '') {
  const tpl = BRAND_SVGS[id] || fallback;
  if (!tpl) return '';
  return tpl.includes('__UID__') ? tpl.replace(/__UID__/g, String(++svgUidSeq)) : tpl;
}

export const WAYPOINTS = {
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
export const AI_ROSTER = [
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

export const STATIC_DESK_SIGNS = [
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

export const STATIC_ZONE_ORBS = [
  { id: 'orb-pool', icon: '🏊', x: -5.2, y: 2.35, z: -9.0, zone: 'pool', title: '101 高空無邊際泳池' },
  { id: 'orb-meet', icon: '💬', x: 0.0, y: 2.2, z: -3.4, zone: 'meeting', title: '中央圓桌交接討論區' },
  { id: 'orb-cafe', icon: '☕', x: 10.4, y: 2.4, z: -4.7, zone: 'cafe', title: '台灣珍奶與手沖咖啡吧' }
];

/* Lighting Environments for 早上 / 傍晚 / 晚上 */
export const ENVIRONMENTS = {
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

export const FALLBACK_HANDOFF_MD = `# 🏙️ 台北 101 AI 總部 — 共用交接本 (HANDOFF LOG)

## 📌 目前專案全局狀態 (CURRENT_STATUS)

- **當前專案名稱**：台北 101 AI 團隊總部（離線快取）
- **目前負責棒次**：\`Antigravity\`（技術長）
- **上一棒完成者**：\`ChatGPT\`（品質長）
- **全局狀態**：\`進行中\`
- **最後更新時間**：離線快取模式

## 🗂️ 交接歷史紀錄

### [交接 #001] 2026-12-25 12:38 | 署名：Antigravity（技術長兼總管）
- **動作類型**：實作完成
- **下一棒點名**：\`ChatGPT\`（離線快取資料，請點擊「同步交接本」讀取最新 GitHub HANDOFF.md）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
  - 目前為離線快取模式，未能連線取得最新 HANDOFF.md。
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
  - 可能是本機離線或 GitHub Raw 暫時無法連線。
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
  - 請點擊上方「同步交接本」重新拉取最新遠端紀錄。
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
  - 暫無
`;
