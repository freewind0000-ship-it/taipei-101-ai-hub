/* ==========================================================================
   TAIPEI 101 AI HUB — Full 3D Movable Rooftop Diorama Engine + GitHub Handoff
   ========================================================================== */

const REPO_OWNER = 'freewind0000-ship-it';
const REPO_NAME = 'taipei-101-ai-hub';
const RAW_HANDOFF_URL = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/HANDOFF.md`;

/* Crisp Brand / Role SVG Badges (matching reference floating icons) */
const BRAND_SVGS = {
  Boss: `<svg viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#1e2430"/><path d="M5 17h14l1.2-8.5-4.4 3.3L12 6.5 8.2 11.8 3.8 8.5 5 17z" stroke="#f5b942" stroke-width="1.8" stroke-linejoin="round" fill="none"/></svg>`,
  Antigravity: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L3.5 19.5h4.2L12 11.2l4.3 8.3h4.2L12 3z" fill="#e06338"/><circle cx="12" cy="15.5" r="2.1" fill="#1c3d6e"/></svg>`,
  'Codex-Alpha': `<svg viewBox="0 0 24 24" fill="none"><path d="M8.5 8L4 12l4.5 4M15.5 8L20 12l-4.5 4M13.5 6l-3 12" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  'Codex-Beta': `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke="#0f766e" stroke-width="2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  ChatGPT: `<svg viewBox="0 0 24 24" fill="none"><g stroke="#111827" stroke-width="1.7"><circle cx="12" cy="8" r="3.8"/><circle cx="15.5" cy="10" r="3.8"/><circle cx="15.5" cy="14" r="3.8"/><circle cx="12" cy="16" r="3.8"/><circle cx="8.5" cy="14" r="3.8"/><circle cx="8.5" cy="10" r="3.8"/></g></svg>`,
  Gemini: `<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gmG" x1="3" y1="3" x2="21" y2="21"><stop offset="0%" stop-color="#3b82f6"/><stop offset="55%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><path d="M12 2.5C12.7 8.4 15.6 11.3 21.5 12 15.6 12.7 12.7 15.6 12 21.5 11.3 15.6 8.4 12.7 2.5 12 8.4 11.3 11.3 8.4 12 2.5z" fill="url(#gmG)"/></svg>`,
  Muse: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 16.5c1.1-4.8 2.4-9 3.6-9 .9 0 1 2.5.4 6.5 1.7-4.3 3.3-6.5 4.6-6.5.9 0 1 2.4.4 6.3 1.7-4.1 3.2-6.3 4.4-6.3 1 0 1.3 1.9.9 5.5-.3 2.1.4 3.2 1.7 3.2" stroke="#1d4ed8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  Grok: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="6.8" stroke="#111827" stroke-width="2.1"/><path d="M5.2 18.8L18.8 5.2" stroke="#111827" stroke-width="2.1" stroke-linecap="round"/></svg>`,
  'Grok Bot': `<svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="6.5" width="15" height="12" rx="4" fill="#334155"/><circle cx="9.5" cy="12.5" r="1.6" fill="#38bdf8"/><circle cx="14.5" cy="12.5" r="1.6" fill="#38bdf8"/><path d="M12 3.5v3" stroke="#334155" stroke-width="2" stroke-linecap="round"/></svg>`
};

/* Waypoint Anchors across the 3D Rooftop Sky-Deck */
const WAYPOINTS = {
  ceoDesk: { x: -10.2, z: 4.5, zone: 'ceo' },
  meetingN: { x: 0.0, z: -4.8, zone: 'meeting' },
  meetingS: { x: 0.0, z: -1.4, zone: 'meeting' },
  meetingW: { x: -2.2, z: -3.1, zone: 'meeting' },
  meetingE: { x: 2.2, z: -3.1, zone: 'meeting' },
  cafeBar: { x: 9.6, z: -4.2, zone: 'cafe' },
  cafeTable: { x: 7.4, z: -3.4, zone: 'cafe' },
  poolSwim1: { x: -3.2, z: -11.4, zone: 'pool', inPool: true },
  poolSwim2: { x: 1.8, z: -11.2, zone: 'pool', inPool: true },
  poolDeck: { x: 4.8, z: -9.8, zone: 'pool' }
};

/* 8 User AI Seats + Boss Executive Desk Configuration */
const AI_ROSTER = [
  {
    id: 'Antigravity',
    aliases: ['antigravity'],
    name: 'Antigravity',
    title: '技術長兼總管',
    homeZone: 'ceo',
    desk: { x: -9.8, z: -2.6, rug: '#d97742', bodyColor: '#e87a3d', headColor: '#f39c6b', eyeColor: '#5eead4' },
    ioMode: 'GitHub 直讀直寫',
    duty: '系統架構、全端開發、維護台北 101 3D 辦公室看板，可直接讀寫 GitHub 交接本。',
    onboarding: `你是「台北 101 AI 總部」的技術長兼總管（Antigravity）。每次開工前先讀取 ${REPO_OWNER}/${REPO_NAME} 的 HANDOFF.md 最新紀錄。嚴格區分「已確認完成」與「還在猜」，完工後直接更新 HANDOFF.md 署名並誠實填寫「我沒驗證的地方」，點名下一棒接手。`
  },
  {
    id: 'Codex-Alpha',
    aliases: ['codex-alpha', 'codex #1', 'codex1', 'codex'],
    name: 'Codex-Alpha',
    title: '首席功能工程師',
    homeZone: 'all',
    desk: { x: -2.6, z: 3.4, rug: '#4f7cac', bodyColor: '#2b59c3', headColor: '#4f7DF3', eyeColor: '#93c5fd' },
    ioMode: 'GitHub 直讀直寫',
    duty: '綁定 GitHub Repo 運作，專攻核心功能與前端介面實作，完工後直接 Commit 交接本並發 PR。',
    onboarding: `你是「台北 101 AI 總部」的首席功能工程師（Codex-Alpha）。開工先讀根目錄 HANDOFF.md，完成功能實作後在 HANDOFF.md 最上方新增署名紀錄並更新 CURRENT_STATUS，老實寫出「3. 我沒驗證的地方」，點名 Codex-Beta 或 ChatGPT 接手。`
  },
  {
    id: 'Codex-Beta',
    aliases: ['codex-beta', 'codex #2', 'codex2'],
    name: 'Codex-Beta',
    title: '後端與測試工程師',
    homeZone: 'all',
    desk: { x: 3.2, z: 3.4, rug: '#3c8d7d', bodyColor: '#0f766e', headColor: '#14b8a6', eyeColor: '#a7f3d0' },
    ioMode: 'GitHub 直讀直寫',
    duty: '負責 API 資料層與自動化測試，專門針對上一棒「我沒驗證的地方」補齊邊界測試。',
    onboarding: `你是「台北 101 AI 總部」的後端與測試工程師（Codex-Beta）。開工先讀根目錄 HANDOFF.md，針對上一棒「3. 我沒驗證的地方」與品質長挑出的漏洞進行修復與補寫測試，完工後署名寫回 HANDOFF.md。`
  },
  {
    id: 'ChatGPT',
    aliases: ['chatgpt', 'gpt'],
    name: 'ChatGPT',
    title: '品質長（挑毛病）',
    homeZone: 'meeting',
    desk: { x: 9.2, z: 3.4, rug: '#3da378', bodyColor: '#1b996b', headColor: '#34c38f', eyeColor: '#bbf7d0' },
    ioMode: '連接器直讀 / 回貼',
    duty: '專門挑毛病與壓力測試邏輯，緊盯「我沒驗證的地方」；僵持超過 2 輪則移交老闆拍板。',
    onboarding: `你是「台北 101 AI 總部」的品質長（ChatGPT），任務就是「專門挑毛病」。請先讀取 ${RAW_HANDOFF_URL} 最新交接紀錄，重點追殺「3. 我沒驗證的地方」與「2. 還在猜」，列出具體缺陷清單，並依 HANDOFF.md 標準 5 格 Markdown 格式輸出署名交接區塊。`
  },
  {
    id: 'Gemini',
    aliases: ['gemini'],
    name: 'Gemini',
    title: '稽核長（只看不改）',
    homeZone: 'meeting',
    desk: { x: -2.6, z: 9.2, rug: '#5b82b8', bodyColor: '#3b6cb7', headColor: '#6699e6', eyeColor: '#fde68a' },
    ioMode: '唯讀全局稽核',
    duty: '嚴守「只看不改」鐵律，用長上下文檢查有沒有哪一棒把「還在猜」偷渡成「已確認事實」。',
    onboarding: `你是「台北 101 AI 總部」的稽核長（Gemini），鐵律是「只看不改」。請完整閱讀 ${RAW_HANDOFF_URL}，檢查是否有任何一棒把前一棒「2. 還在猜」偷渡成「1. 已確認完成」，並以標準 5 格 Markdown 輸出稽核交接區塊。`
  },
  {
    id: 'Muse',
    aliases: ['muse', '土王', 'meta muse'],
    name: 'Muse「土王」',
    title: '資料長兼採購',
    homeZone: 'cafe',
    desk: { x: 3.2, z: 9.2, rug: '#c98a4b', bodyColor: '#e2e8f0', headColor: '#ffffff', eyeColor: '#60a5fa' },
    ioMode: '產出區塊回貼',
    duty: '外部文獻檢索、規格查證與採購比價。有官方來源才放第 1 格，推估一律放「還在猜」。',
    onboarding: `你是「台北 101 AI 總部」的資料長兼採購「土王」（Muse）。請根據交接本任務蒐集外部官方規格與方案比價；有明確來源連結的放「1. 已確認完成」，推估放「2. 還在猜」，最後輸出標準 5 格 Markdown 交接區塊。`
  },
  {
    id: 'Grok',
    aliases: ['grok'],
    name: 'Grok',
    title: '情報長（即時輿情）',
    homeZone: 'cafe',
    desk: { x: 9.2, z: 9.2, rug: '#64748b', bodyColor: '#1e293b', headColor: '#334155', eyeColor: '#f8fafc' },
    ioMode: '直讀 Raw + 回貼',
    duty: '搜查 X (Twitter) 與開發者社群最新真實回饋、開源套件災情與市場第一手風向。',
    onboarding: `你是「台北 101 AI 總部」的情報長（Grok）。請先閱讀 ${RAW_HANDOFF_URL}，針對當前任務搜查 X (Twitter) 與社群的最新真實回饋與災情，嚴格區分「已證實災情」與「社群傳聞（放還在猜）」，輸出標準 5 格 Markdown 交接區塊。`
  },
  {
    id: 'Grok Bot',
    aliases: ['grok bot', 'grokbot'],
    name: 'Grok Bot',
    title: '即時哨兵',
    homeZone: 'pool',
    desk: { x: -9.8, z: 9.8, rug: '#52796f', bodyColor: '#cbd5e1', headColor: '#f1f5f9', eyeColor: '#38bdf8' },
    ioMode: '機動快訊哨兵',
    duty: '高速機動情報哨兵，隨時支援單點快訊查證、貼文摘要或泳池邊巡邏待命。',
    onboarding: `你是「台北 101 AI 總部」的即時哨兵（Grok Bot）。負責快速查證單點情報與快訊摘要，完成後請以標準 5 格 Markdown 交接區塊回報（署名：Grok Bot（即時哨兵））。`
  }
];

const FALLBACK_HANDOFF_MD = `# 🏙️ 台北 101 AI 總部 — 共用交接本 (HANDOFF LOG)

## 📌 目前專案全局狀態 (CURRENT_STATUS)

- **當前專案名稱**：台北 101 AI 團隊總部初始化與首輪壓力測試
- **目前負責棒次**：\`ChatGPT\`（品質長）
- **上一棒完成者**：\`Antigravity\`（技術長）
- **全局狀態**：\`待驗收\`
- **最後更新時間**：2026-12-25 13:10 (Asia/Taipei)

## 🗂️ 交接歷史紀錄

### [交接 #001] 2026-12-25 13:10 | 署名：Antigravity（技術長兼總管）
- **動作類型**：實作完成
- **下一棒點名**：\`ChatGPT\`（請以品質長身分檢視交接本欄位與台北 101 3D 露台辦公室互動邏輯，挑出潛在漏洞）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
  - 已在 \`freewind0000-ship-it/taipei-101-ai-hub\` 建立台北 101 AI 總部儲存庫並啟用 GitHub Pages。
  - 已升級為可 360° 旋轉、平移、縮放的 3D 高空露台辦公室，AI 角色可在座位、圓桌會議區、珍奶吧與 101 泳池間自主走動。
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
   State: Parsed Handoff, 3D Camera, Time-of-Day, Animated Walking Agents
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

let timeMode = 'day'; // 'day' | 'dusk' | 'night'
let activeTab = 'zones'; // 'zones' | 'discuss'
let activeZoneFilter = 'all';
let selectedAgentId = 'ChatGPT';
let singleFingerPanMode = false;

/* Smooth 3D Orbit & Pan Camera */
const cam = {
  yaw: 0.52,
  pitch: 0.62,
  dist: 31,
  tx: 0,
  ty: 0.8,
  tz: 0.5
};

const camTarget = { ...cam };

/* Dynamic Moving 3D Characters (8 AIs + Boss CEO) */
const simAgents = [
  {
    id: 'Boss',
    name: '執行長 FREEWIND',
    title: '總裁拍板人',
    isBoss: true,
    x: -10.2,
    z: 5.2,
    targetX: -10.2,
    targetZ: 5.2,
    facing: 0,
    walkPhase: 0,
    inPool: false,
    currentZone: 'ceo',
    bodyColor: '#1e2430',
    headColor: '#2c3545',
    eyeColor: '#fbbf24',
    speech: '監督團隊上班中',
    nextMoveTimer: 320
  },
  ...AI_ROSTER.map((r, idx) => ({
    id: r.id,
    name: r.name,
    title: r.title,
    isBoss: false,
    roster: r,
    x: r.desk.x,
    z: r.desk.z + 1.15,
    targetX: r.desk.x,
    targetZ: r.desk.z + 1.15,
    facing: Math.PI,
    walkPhase: idx * 1.1,
    inPool: false,
    currentZone: r.homeZone,
    bodyColor: r.desk.bodyColor,
    headColor: r.desk.headColor,
    eyeColor: r.desk.eyeColor,
    speech: '',
    userOverrideTimer: 0,
    nextMoveTimer: 90 + idx * 55
  }))
];

/* Place one off-duty sentinel in the pool & two AIs chatting at meeting lounge initially for instant liveliness! */
(function seedInitialPositions() {
  const grokBot = simAgents.find((a) => a.id === 'Grok Bot');
  if (grokBot) {
    grokBot.x = WAYPOINTS.poolSwim1.x;
    grokBot.z = WAYPOINTS.poolSwim1.z;
    grokBot.targetX = WAYPOINTS.poolSwim2.x;
    grokBot.targetZ = WAYPOINTS.poolSwim2.z;
    grokBot.inPool = true;
    grokBot.currentZone = 'pool';
    grokBot.speech = '泳池巡邏待命中 🏊';
  }
  const muse = simAgents.find((a) => a.id === 'Muse');
  if (muse) {
    muse.x = WAYPOINTS.cafeTable.x;
    muse.z = WAYPOINTS.cafeTable.z;
    muse.targetX = WAYPOINTS.cafeBar.x;
    muse.targetZ = WAYPOINTS.cafeBar.z;
    muse.currentZone = 'cafe';
    muse.speech = '喝珍奶整理採購清單 ☕';
  }
})();

/* ==========================================================================
   HANDOFF.md Markdown Parser
   ========================================================================== */

function normalizeAgentId(rawText) {
  if (!rawText) return '';
  const cleaned = rawText.replace(/`/g, '').trim().toLowerCase();
  const ordered = [...AI_ROSTER].sort((a, b) => b.id.length - a.id.length);
  for (const seat of ordered) {
    if (cleaned.includes(seat.id.toLowerCase())) return seat.id;
    for (const alias of seat.aliases) {
      if (cleaned.includes(alias)) return seat.id;
    }
  }
  return '';
}

function parseHandoffMarkdown(md) {
  const getMeta = (label) => {
    const regex = new RegExp(`\\*\\*${label}\\*\\*[：:]\\s*(.+)`);
    const m = md.match(regex);
    return m ? m[1].replace(/`/g, '').trim() : '';
  };

  const projectName = getMeta('當前專案名稱') || '台北 101 AI 團隊總部';
  const rawBaton = getMeta('目前負責棒次');
  const rawLast = getMeta('上一棒完成者');
  const globalStatus = (getMeta('全局狀態') || '進行中').split('（')[0].trim();
  const updatedAt = getMeta('最後更新時間') || '剛剛';

  const strippedMd = md.replace(/```[\s\S]*?```/g, '');
  const entryChunks = strippedMd.split(/^###\s+\[/m).slice(1);

  const entries = entryChunks.map((chunk) => {
    const fullChunk = '[' + chunk;
    const headerLine = fullChunk.split('\n')[0].trim();
    const nextMatch = fullChunk.match(/\*\*下一棒點名\*\*[：:]\s*(.+)/);
    const nextRaw = nextMatch ? nextMatch[1].replace(/`/g, '').trim() : '待指派';

    const extractBullets = (sectionPrefix) => {
      const secRegex = new RegExp(
        `-\\s*\\*\\*${sectionPrefix}[^*]*\\*\\*[：:]?([\\s\\S]*?)(?=\\n-\\s*\\*\\*[1-4]\\.|$)`
      );
      const match = fullChunk.match(secRegex);
      if (!match) return [];
      return match[1]
        .split('\n')
        .map((l) => l.replace(/^\s*-\s*/, '').trim())
        .filter((l) => l.length > 0 && !l.startsWith('---'));
    };

    return {
      header: headerLine,
      signerSeatId: normalizeAgentId(headerLine),
      nextRaw,
      nextSeatId: normalizeAgentId(nextRaw),
      confirmed: extractBullets('1\\.'),
      guess: extractBullets('2\\.'),
      unverified: extractBullets('3\\.'),
      boss: extractBullets('4\\.')
    };
  });

  const currentBaton = normalizeAgentId(rawBaton) || (entries[0] && entries[0].nextSeatId) || 'ChatGPT';
  const lastSigner = normalizeAgentId(rawLast) || (entries[0] && entries[0].signerSeatId) || 'Antigravity';

  return {
    projectName,
    currentBatonRaw: rawBaton || currentBaton,
    currentBaton,
    lastSigner,
    globalStatus,
    updatedAt,
    entries
  };
}

function applyHandoffToSimulation() {
  simAgents.forEach((ag) => {
    if (ag.isBoss) return;
    if (ag.id === handoffState.currentBaton) {
      ag.inPool = false;
      ag.targetX = ag.roster.desk.x;
      ag.targetZ = ag.roster.desk.z + 1.15;
      ag.currentZone = 'meeting';
      ag.speech = '🔥 接棒趕工中！';
    } else if (ag.id === handoffState.lastSigner) {
      ag.inPool = false;
      ag.targetX = WAYPOINTS.meetingW.x;
      ag.targetZ = WAYPOINTS.meetingW.z;
      ag.currentZone = 'meeting';
      ag.speech = '✓ 剛寫完交接本';
    }
  });
}

/* ==========================================================================
   3D Math, Projection, Lighting & Convex Block Builder
   ========================================================================== */

let canvas, ctx, overlayEl;
let viewW = 800, viewH = 500, dpr = 1;
const pinDomMap = new Map();

function resizeCanvas() {
  const stage = document.getElementById('viewport-stage');
  const rect = stage.getBoundingClientRect();
  viewW = Math.max(320, rect.width);
  viewH = Math.max(320, rect.height);
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
}

function getCameraBasis() {
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);

  const eye = {
    x: cam.tx + cam.dist * cp * sy,
    y: cam.ty + cam.dist * sp,
    z: cam.tz + cam.dist * cp * cy
  };

  // Forward vector from eye to target
  let fx = cam.tx - eye.x;
  let fy = cam.ty - eye.y;
  let fz = cam.tz - eye.z;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;

  // Right = normalize(forward x worldUp(0,1,0)) => (-fz, 0, fx)
  let rx = -fz, ry = 0, rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;

  // Up = right x forward
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const focal = Math.min(viewW, viewH) * 0.92;
  return { eye, fx, fy, fz, rx, ry, rz, ux, uy, uz, focal };
}

function projectPoint(wx, wy, wz, basis) {
  const dx = wx - basis.eye.x;
  const dy = wy - basis.eye.y;
  const dz = wz - basis.eye.z;

  const cz = dx * basis.fx + dy * basis.fy + dz * basis.fz;
  if (cz < 1.2) return null;

  const cx = dx * basis.rx + dy * basis.ry + dz * basis.rz;
  const cy = dx * basis.ux + dy * basis.uy + dz * basis.uz;

  const scale = basis.focal / cz;
  return {
    sx: viewW * 0.5 + cx * scale,
    sy: viewH * 0.52 - cy * scale,
    cz,
    scale
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shadeHex(hex, factor, tint) {
  const [r, g, b] = hexToRgb(hex);
  const tr = tint ? tint[0] : 0;
  const tg = tint ? tint[1] : 0;
  const tb = tint ? tint[2] : 0;
  const nr = Math.max(0, Math.min(255, Math.round(r * factor + tr)));
  const ng = Math.max(0, Math.min(255, Math.round(g * factor + tg)));
  const nb = Math.max(0, Math.min(255, Math.round(b * factor + tb)));
  return `rgb(${nr},${ng},${nb})`;
}

function getLightingProfile() {
  if (timeMode === 'dusk') {
    return {
      ambient: 0.62,
      sun: { x: -0.62, y: 0.52, z: -0.58 },
      sunStrength: 0.46,
      tint: [18, 6, -8]
    };
  }
  if (timeMode === 'night') {
    return {
      ambient: 0.42,
      sun: { x: 0.35, y: 0.78, z: 0.52 },
      sunStrength: 0.28,
      tint: [-12, -4, 14]
    };
  }
  return {
    ambient: 0.68,
    sun: { x: 0.48, y: 0.74, z: 0.46 },
    sunStrength: 0.4,
    tint: [0, 0, 0]
  };
}

/* Push a 3D Box / Tapered Frustum (supports Taipei 101 bamboo segments!) into render queue */
function pushFrustum(faceList, basis, light, opts) {
  const {
    x, y, z,
    wBot, dBot, wTop, dTop, h,
    color, alpha = 1, emissive = false, stroke = null, rotY = 0
  } = opts;

  const hwB = wBot * 0.5, hdB = dBot * 0.5;
  const hwT = (wTop !== undefined ? wTop : wBot) * 0.5;
  const hdT = (dTop !== undefined ? dTop : dBot) * 0.5;

  const localPts = [
    [-hwB, 0, -hdB], [hwB, 0, -hdB], [hwB, 0, hdB], [-hwB, 0, hdB],
    [-hwT, h, -hdT], [hwT, h, -hdT], [hwT, h, hdT], [-hwT, h, hdT]
  ];

  const c = Math.cos(rotY), s = Math.sin(rotY);
  const worldPts = localPts.map(([lx, ly, lz]) => [
    x + lx * c + lz * s,
    y + ly,
    z - lx * s + lz * c
  ]);

  const projPts = worldPts.map((p) => projectPoint(p[0], p[1], p[2], basis));
  if (projPts.some((p) => p === null)) return;

  // 6 Faces (CCW winding outward): Top, Front(+Z), Right(+X), Back(-Z), Left(-X)
  const faces = [
    { idx: [4, 7, 6, 5], nx: 0, ny: 1, nz: 0 },
    { idx: [3, 2, 6, 7], nx: s, ny: 0.12, nz: c },
    { idx: [2, 1, 5, 6], nx: c, ny: 0.12, nz: -s },
    { idx: [1, 0, 4, 5], nx: -s, ny: 0.12, nz: -c },
    { idx: [0, 3, 7, 4], nx: -c, ny: 0.12, nz: s }
  ];

  const blockDist = Math.hypot(
    x - basis.eye.x,
    (y + h * 0.5) - basis.eye.y,
    z - basis.eye.z
  );

  for (const f of faces) {
    const p0 = projPts[f.idx[0]];
    const p1 = projPts[f.idx[1]];
    const p2 = projPts[f.idx[2]];

    // Screen-space Winding Backface Culling (keep translucent glass faces visible from both sides)
    const cross = (p1.sx - p0.sx) * (p2.sy - p0.sy) - (p1.sy - p0.sy) * (p2.sx - p0.sx);
    if (alpha >= 0.98 && cross >= 0) continue;

    // Face centroid distance to camera eye for accurate sorting
    let cx = 0, cy = 0, cz = 0;
    for (const vi of f.idx) {
      cx += worldPts[vi][0];
      cy += worldPts[vi][1];
      cz += worldPts[vi][2];
    }
    cx *= 0.25; cy *= 0.25; cz *= 0.25;
    const faceDist = Math.hypot(cx - basis.eye.x, cy - basis.eye.y, cz - basis.eye.z);

    let fillStyle = color;
    if (!emissive && color.startsWith('#')) {
      const dot = Math.max(0, f.nx * light.sun.x + f.ny * light.sun.y + f.nz * light.sun.z);
      const factor = light.ambient + dot * light.sunStrength;
      fillStyle = shadeHex(color, factor, light.tint);
    }

    faceList.push({
      pts: f.idx.map((i) => projPts[i]),
      sortKey: blockDist * 0.65 + faceDist * 0.35,
      fill: fillStyle,
      alpha,
      stroke
    });
  }
}

function drawGroundQuad(ptsWorld, basis, fillStyle, strokeStyle = null) {
  const proj = ptsWorld.map((p) => projectPoint(p[0], p[1], p[2], basis));
  if (proj.some((p) => p === null)) return;
  ctx.beginPath();
  ctx.moveTo(proj[0].sx, proj[0].sy);
  for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i].sx, proj[i].sy);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/* ==========================================================================
   3D World Construction: Sky, Taipei 101, Xinyi/Elephant Mtn, Office & Bots
   ========================================================================== */

function drawSkyBackdrop(nowSec) {
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  if (timeMode === 'day') {
    grad.addColorStop(0, '#6db3dc');
    grad.addColorStop(0.55, '#b8deea');
    grad.addColorStop(1, '#dceef0');
  } else if (timeMode === 'dusk') {
    grad.addColorStop(0, '#3d456b');
    grad.addColorStop(0.45, '#c7745e');
    grad.addColorStop(0.85, '#f2b87e');
    grad.addColorStop(1, '#f7dbb6');
  } else {
    grad.addColorStop(0, '#07111e');
    grad.addColorStop(0.55, '#10243a');
    grad.addColorStop(1, '#1a3852');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Night twinkling stars
  if (timeMode === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 137) % 100) * 0.01 * viewW;
      const sy = ((i * 73) % 45) * 0.01 * viewH;
      const r = 0.8 + 0.6 * Math.sin(nowSec * 2 + i);
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.4, r), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function buildDistantTaipeiPanorama(faces, basis, light, nowSec) {
  const isNight = timeMode === 'night';

  // Winding Keelung / Tamsui River Plane below the Sky-Deck (y = -8)
  const riverColor = isNight ? '#0e2c44' : timeMode === 'dusk' ? '#8c7e99' : '#6ab0c9';
  drawGroundQuad(
    [[-120, -8, -120], [120, -8, -120], [120, -8, 120], [-120, -8, 120]],
    basis,
    isNight ? '#11202e' : timeMode === 'dusk' ? '#6d6875' : '#8ab39f'
  );
  // River Ribbon curving behind rooftop
  drawGroundQuad(
    [[-95, -7.8, -55], [95, -7.8, -32], [95, -7.8, -18], [-95, -7.8, -38]],
    basis,
    riverColor
  );

  // 1. ICONIC 3D TAIPEI 101 TOWER (North-West Landmark at x=-19, z=-28)
  const t101X = -18.5, t101Z = -27.5;
  const jadeColor = isNight ? '#1b555c' : '#358f88';
  const trimGold = isNight ? '#6fffe9' : '#e9c46a';

  // Podium & Base Frustum
  pushFrustum(faces, basis, light, {
    x: t101X, y: -8, z: t101Z, wBot: 8.6, dBot: 8.6, wTop: 6.2, dTop: 6.2, h: 7.5,
    color: isNight ? '#153d44' : '#286e69'
  });

  // 8 Stacked Flared Bamboo Segments!
  for (let seg = 0; seg < 8; seg++) {
    const segY = -0.5 + seg * 3.1;
    const scale = 1 - seg * 0.032;
    pushFrustum(faces, basis, light, {
      x: t101X, y: segY, z: t101Z,
      wBot: 5.4 * scale, dBot: 5.4 * scale,
      wTop: 6.35 * scale, dTop: 6.35 * scale,
      h: 2.9,
      color: jadeColor,
      stroke: isNight ? 'rgba(111,255,233,0.45)' : 'rgba(255,255,255,0.18)'
    });
    // Ruyi Medallion Accent Band
    pushFrustum(faces, basis, light, {
      x: t101X, y: segY + 2.9, z: t101Z,
      wBot: 6.45 * scale, dBot: 6.45 * scale, wTop: 6.45 * scale, dTop: 6.45 * scale,
      h: 0.2,
      color: trimGold,
      emissive: isNight
    });
  }

  // 88F-91F Glass Observation Atrium + Glowing Golden Wind Damper Sphere Inside!
  pushFrustum(faces, basis, light, {
    x: t101X, y: 24.3, z: t101Z,
    wBot: 4.1, dBot: 4.1, wTop: 3.4, dTop: 3.4, h: 3.2,
    color: '#173f47', alpha: 0.72
  });
  // Golden Wind Damper Core (風阻尼球) swaying subtly
  pushFrustum(faces, basis, light, {
    x: t101X + Math.sin(nowSec * 1.4) * 0.18, y: 25.0, z: t101Z,
    wBot: 1.9, dBot: 1.9, wTop: 1.9, dTop: 1.9, h: 1.8,
    color: '#f5b942', emissive: true
  });
  // Spire & Blinking Aviation Beacon
  pushFrustum(faces, basis, light, {
    x: t101X, y: 27.5, z: t101Z,
    wBot: 2.0, dBot: 2.0, wTop: 0.9, dTop: 0.9, h: 2.4,
    color: jadeColor
  });
  pushFrustum(faces, basis, light, {
    x: t101X, y: 29.9, z: t101Z,
    wBot: 0.35, dBot: 0.35, wTop: 0.15, dTop: 0.15, h: 5.2,
    color: '#e2ece9', emissive: isNight
  });
  if (Math.sin(nowSec * 4) > -0.2) {
    pushFrustum(faces, basis, light, {
      x: t101X, y: 35.1, z: t101Z,
      wBot: 0.55, dBot: 0.55, wTop: 0.55, dTop: 0.55, h: 0.55,
      color: '#ff4d6d', emissive: true
    });
  }

  // 2. Nan Shan Plaza Faceted Prism Tower (next to Taipei 101)
  pushFrustum(faces, basis, light, {
    x: -7.5, y: -8, z: -31,
    wBot: 6.2, dBot: 5.4, wTop: 3.0, dTop: 2.8, h: 24.5,
    color: isNight ? '#1e3a52' : '#56889c', rotY: 0.45,
    stroke: isNight ? 'rgba(255,215,130,0.28)' : null
  });

  // 3. Xinyi District Skyline Towers & Heritage Bellavita/City Hall Row
  const skylineTowers = [
    { x: -30, z: -24, w: 5.5, d: 5.5, h: 19, c: '#5b8291' },
    { x: 6, z: -29, w: 6.5, d: 5.0, h: 16, c: '#d4c5a9' },
    { x: 15, z: -27, w: 5.8, d: 5.2, h: 20, c: '#6c8ea4' },
    { x: 24, z: -22, w: 6.0, d: 6.0, h: 17.5, c: '#c9b79c' },
    { x: 27, z: -10, w: 5.6, d: 5.6, h: 15.5, c: '#5c7f8e' },
    { x: -27, z: -8, w: 5.2, d: 5.2, h: 16, c: '#7a939e' }
  ];
  skylineTowers.forEach((b) => {
    pushFrustum(faces, basis, light, {
      x: b.x, y: -8, z: b.z, wBot: b.w, dBot: b.d, wTop: b.w * 0.94, dTop: b.d * 0.94, h: b.h,
      color: isNight ? '#192b3c' : b.c,
      stroke: isNight ? 'rgba(255,209,102,0.22)' : null
    });
  });

  // Green Pyramid Roofs on Heritage Xinyi Promenade Building (matching lively skyline feel)
  pushFrustum(faces, basis, light, {
    x: 6, y: 8, z: -29, wBot: 6.7, dBot: 5.2, wTop: 0.4, dTop: 0.4, h: 3.2,
    color: isNight ? '#1b4332' : '#2d6a4f'
  });

  // 4. 3D Elephant Mountain (象山 Four Beasts Lush Ridges on East/South-East vista)
  const mtnColor1 = isNight ? '#0f2822' : '#2f6b55';
  const mtnColor2 = isNight ? '#14362d' : '#3d8469';
  pushFrustum(faces, basis, light, {
    x: 28, y: -8, z: 12, wBot: 18, dBot: 22, wTop: 6, dTop: 8, h: 14.5,
    color: mtnColor1, rotY: 0.3
  });
  pushFrustum(faces, basis, light, {
    x: 22, y: -8, z: 24, wBot: 20, dBot: 16, wTop: 7, dTop: 5, h: 12.2,
    color: mtnColor2, rotY: -0.2
  });
}

function drawRooftopFloorSurfaces(basis, nowSec) {
  const isNight = timeMode === 'night';

  // Main Wooden Sky-Deck Platform (-14.5..14.5, -14.5..14.5)
  drawGroundQuad(
    [[-14.8, -0.4, -14.8], [14.8, -0.4, -14.8], [14.8, -0.4, 14.8], [-14.8, -0.4, 14.8]],
    basis,
    isNight ? '#2a211b' : '#c8a987'
  );
  drawGroundQuad(
    [[-14.4, 0, -14.4], [14.4, 0, -14.4], [14.4, 0, 14.4], [-14.4, 0, 14.4]],
    basis,
    isNight ? '#3d3128' : '#dfc3a3',
    isNight ? 'rgba(255,255,255,0.06)' : 'rgba(120,85,50,0.18)'
  );

  // subtle wooden deck plank lines
  for (let z = -12; z <= 12; z += 2) {
    const p1 = projectPoint(-14.2, 0.01, z, basis);
    const p2 = projectPoint(14.2, 0.01, z, basis);
    if (p1 && p2) {
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.strokeStyle = isNight ? 'rgba(0,0,0,0.22)' : 'rgba(135,95,55,0.13)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // North Elevated White Pool Sun-Deck (-13.5..13.5, -14..-8.2)
  drawGroundQuad(
    [[-13.6, 0.03, -13.8], [13.6, 0.03, -13.8], [13.6, 0.03, -8.2], [-13.6, 0.03, -8.2]],
    basis,
    isNight ? '#283646' : '#f2ece1'
  );

  // 101 Rooftop Infinity Swimming Pool Water (-6.8..4.5, -13.0..-9.4)
  const poolShimmer = Math.sin(nowSec * 2.4) * 0.05;
  drawGroundQuad(
    [[-6.8, 0.06, -13.0], [4.5, 0.06, -13.0], [4.5, 0.06, -9.4], [-6.8, 0.06, -9.4]],
    basis,
    isNight ? '#16697a' : `rgba(64, 196, 214, ${0.88 + poolShimmer})`,
    '#ffffff'
  );

  // Central Dark-Navy Meeting Lounge Carpet (-5.4..5.4, -6.8..-0.2)
  drawGroundQuad(
    [[-5.4, 0.03, -6.8], [5.4, 0.03, -6.8], [5.4, 0.03, -0.2], [-5.4, 0.03, -0.2]],
    basis,
    isNight ? '#17253b' : '#283852',
    '#b89958'
  );

  // CEO Executive Suite Carpet (-13.6..-6.6, 1.5..8.0)
  drawGroundQuad(
    [[-13.6, 0.03, 1.5], [-6.6, 0.03, 1.5], [-6.6, 0.03, 8.0], [-13.6, 0.03, 8.0]],
    basis,
    isNight ? '#242938' : '#3a3f54',
    '#d4af37'
  );

  // Individual AI Cubicle Area Rugs
  AI_ROSTER.forEach((r) => {
    const { x, z, rug } = r.desk;
    drawGroundQuad(
      [[x - 2.2, 0.03, z - 1.7], [x + 2.2, 0.03, z - 1.7], [x + 2.2, 0.03, z + 2.0], [x - 2.2, 0.03, z + 2.0]],
      basis,
      isNight ? shadeHex(rug, 0.55) : rug
    );
  });
}

function buildOfficeFurniture(faces, basis, light, nowSec) {
  const isNight = timeMode === 'night';

  // 1. Rooftop Pool Archway ("泳池入口"), Swim Rings & Palm Trees
  pushFrustum(faces, basis, light, { x: -8.8, y: 0, z: -8.3, wBot: 0.35, dBot: 0.35, h: 2.5, color: '#e6dccf' });
  pushFrustum(faces, basis, light, { x: -6.8, y: 0, z: -8.3, wBot: 0.35, dBot: 0.35, h: 2.5, color: '#e6dccf' });
  pushFrustum(faces, basis, light, { x: -7.8, y: 2.3, z: -8.3, wBot: 2.6, dBot: 0.45, h: 0.55, color: '#2b6cb0' });

  // Floating Swim Rings in Pool
  const ringBob = Math.sin(nowSec * 2.6) * 0.08;
  pushFrustum(faces, basis, light, {
    x: 2.6, y: 0.08 + ringBob, z: -11.6, wBot: 1.0, dBot: 1.0, h: 0.25, color: '#facc15', emissive: isNight
  });
  pushFrustum(faces, basis, light, {
    x: -5.2, y: 0.08 - ringBob, z: -10.8, wBot: 0.9, dBot: 0.9, h: 0.24, color: '#fb7185'
  });

  // Pool Lounge Chairs & Tropical Palms
  pushFrustum(faces, basis, light, { x: 7.0, y: 0.05, z: -11.5, wBot: 1.0, dBot: 2.0, h: 0.32, color: '#f8fafc' });
  pushFrustum(faces, basis, light, { x: 8.8, y: 0.05, z: -11.5, wBot: 1.0, dBot: 2.0, h: 0.32, color: '#f8fafc' });
  [-12.5, 11.8].forEach((px) => {
    pushFrustum(faces, basis, light, { x: px, y: 0, z: -12.4, wBot: 0.45, dBot: 0.45, wTop: 0.3, dTop: 0.3, h: 2.6, color: '#8d5b3c' });
    pushFrustum(faces, basis, light, { x: px, y: 2.5, z: -12.4, wBot: 2.3, dBot: 2.3, wTop: 0.4, dTop: 0.4, h: 0.9, color: '#2d8a4e' });
  });

  // 2. Central Meeting Lounge Round Table & Armchairs
  pushFrustum(faces, basis, light, {
    x: 0, y: 0.05, z: -3.4, wBot: 2.2, dBot: 2.2, wTop: 2.4, dTop: 2.4, h: 0.75, color: '#8c5a32'
  });
  pushFrustum(faces, basis, light, {
    x: 0, y: 0.82, z: -3.4, wBot: 0.55, dBot: 0.55, h: 0.18, color: '#38bdf8', emissive: true
  });
  // Cozy Lounge Armchairs
  [[-2.2, -4.4], [2.2, -4.4], [-2.2, -2.3], [2.2, -2.3]].forEach(([cx, cz]) => {
    pushFrustum(faces, basis, light, { x: cx, y: 0.05, z: cz, wBot: 1.05, dBot: 1.05, h: 0.72, color: '#b84a39' });
  });
  // Analytics Screen Stand behind Meeting Lounge
  pushFrustum(faces, basis, light, { x: -3.2, y: 0.05, z: -6.2, wBot: 2.2, dBot: 0.22, h: 1.55, color: '#111827' });
  pushFrustum(faces, basis, light, { x: -3.2, y: 0.45, z: -6.08, wBot: 1.9, dBot: 0.06, h: 0.95, color: '#1e3a5f', emissive: true });

  // 3. Bubble-Tea & Espresso Bar (East Terrace Zone `cafe`)
  pushFrustum(faces, basis, light, { x: 10.6, y: 0, z: -4.6, wBot: 3.4, dBot: 1.1, h: 1.1, color: '#7c4d2b' });
  pushFrustum(faces, basis, light, { x: 10.0, y: 1.1, z: -4.6, wBot: 0.8, dBot: 0.7, h: 0.85, color: '#d97706' });
  pushFrustum(faces, basis, light, { x: 11.3, y: 1.1, z: -4.6, wBot: 0.65, dBot: 0.65, h: 0.9, color: '#e2e8f0' });
  pushFrustum(faces, basis, light, { x: 7.4, y: 0, z: -3.4, wBot: 1.4, dBot: 1.4, h: 0.78, color: '#a47148' });

  // 4. CEO Executive Glass Suite ("執行長 FREEWIND")
  pushFrustum(faces, basis, light, { x: -10.2, y: 0, z: 4.0, wBot: 3.4, dBot: 1.4, h: 0.95, color: '#f1ede4' });
  pushFrustum(faces, basis, light, { x: -10.2, y: 0.25, z: 3.26, wBot: 2.8, dBot: 0.12, h: 0.55, color: '#182232' });
  // Golden Crown Sculpture over CEO Desk
  pushFrustum(faces, basis, light, { x: -10.2, y: 1.0, z: 4.0, wBot: 1.1, dBot: 1.1, wTop: 1.35, dTop: 1.35, h: 0.65, color: '#eab308', emissive: isNight });
  // Brass & Glass Enclosure Walls
  pushFrustum(faces, basis, light, { x: -6.6, y: 0, z: 4.7, wBot: 0.14, dBot: 6.4, h: 1.85, color: '#c9a24d', alpha: 0.42 });
  pushFrustum(faces, basis, light, { x: -10.1, y: 0, z: 1.5, wBot: 7.0, dBot: 0.14, h: 1.85, color: '#c9a24d', alpha: 0.42 });

  // 5. All 8 AI Cubicles (Desk + Glowing Monitor + Server Rack / Bookshelf + Potted Plant + Glass Dividers)
  AI_ROSTER.forEach((r, idx) => {
    const { x, z } = r.desk;
    const isWorking = handoffState.currentBaton === r.id;

    // Wooden Desk
    pushFrustum(faces, basis, light, {
      x, y: 0, z: z - 0.15, wBot: 2.4, dBot: 1.05, h: 0.78, color: '#7f5539'
    });

    // Dual / Wide Glowing Code Monitor
    pushFrustum(faces, basis, light, {
      x, y: 0.78, z: z - 0.35, wBot: 1.55, dBot: 0.14, h: 0.92, color: '#111827'
    });
    pushFrustum(faces, basis, light, {
      x, y: 0.88, z: z - 0.27, wBot: 1.38, dBot: 0.05, h: 0.72,
      color: isWorking ? '#f59e0b' : '#2563eb', emissive: true
    });

    // Alternating Server Rack (with blinking status LED) or Colorful Bookshelf
    if (idx % 2 === 0) {
      pushFrustum(faces, basis, light, {
        x: x - 1.65, y: 0, z: z - 0.8, wBot: 0.85, dBot: 0.85, h: 1.75, color: '#1f2937'
      });
      if (Math.sin(nowSec * 5 + idx) > 0) {
        pushFrustum(faces, basis, light, {
          x: x - 1.65, y: 1.35, z: z - 0.34, wBot: 0.38, dBot: 0.06, h: 0.12, color: '#10b981', emissive: true
        });
      }
    } else {
      pushFrustum(faces, basis, light, {
        x: x + 1.65, y: 0, z: z - 0.8, wBot: 1.05, dBot: 0.55, h: 1.7, color: '#8d5b3c'
      });
      pushFrustum(faces, basis, light, {
        x: x + 1.65, y: 0.95, z: z - 0.51, wBot: 0.86, dBot: 0.08, h: 0.42, color: '#ec4899', emissive: isNight
      });
    }

    // Little Green Potted Plant
    pushFrustum(faces, basis, light, {
      x: x + 1.55, y: 0, z: z + 1.15, wBot: 0.45, dBot: 0.45, h: 0.42, color: '#b45309'
    });
    pushFrustum(faces, basis, light, {
      x: x + 1.55, y: 0.42, z: z + 1.15, wBot: 0.72, dBot: 0.72, wTop: 0.25, dTop: 0.25, h: 0.65, color: '#2d8a4e'
    });

    // Translucent Glass Partition Wall behind each Cubicle
    pushFrustum(faces, basis, light, {
      x, y: 0, z: z - 1.65, wBot: 4.4, dBot: 0.1, h: 1.65, color: '#b89958', alpha: 0.36
    });
  });
}

/* Update Autonomous Walking / Meeting / Swimming AI Robots & Build 3D Robot Meshes */
function stepAndBuildRobots(faces, basis, light, nowSec) {
  simAgents.forEach((ag, idx) => {
    // Autonomous wandering timer for non-overridden agents
    if (ag.userOverrideTimer > 0) {
      ag.userOverrideTimer--;
    } else {
      ag.nextMoveTimer--;
      if (ag.nextMoveTimer <= 0) {
        ag.nextMoveTimer = 240 + Math.floor(Math.random() * 260);
        if (ag.isBoss) {
          // Boss strolls inside CEO suite or checks central round table
          const pick = Math.random() < 0.7 ? WAYPOINTS.ceoDesk : WAYPOINTS.meetingS;
          ag.targetX = pick.x;
          ag.targetZ = pick.z;
          ag.currentZone = pick.zone;
        } else if (ag.id === handoffState.currentBaton) {
          // Active baton alternates between focused coding at desk & checking central handoff table
          const atDesk = Math.hypot(ag.x - ag.roster.desk.x, ag.z - (ag.roster.desk.z + 1.15)) < 0.8;
          if (atDesk && Math.random() < 0.35) {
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
        } else {
          // Standby AIs roam naturally between their desk, central meeting lounge, bubble tea cafe, and rooftop pool!
          const roll = Math.random();
          if (roll < 0.42) {
            ag.targetX = ag.roster.desk.x;
            ag.targetZ = ag.roster.desk.z + 1.15;
            ag.inPool = false;
            ag.currentZone = ag.roster.homeZone;
            ag.speech = ag.id === handoffState.lastSigner ? '✓ 已署名交接' : '';
          } else if (roll < 0.65) {
            const spots = [WAYPOINTS.meetingN, WAYPOINTS.meetingS, WAYPOINTS.meetingW];
            const sp = spots[idx % spots.length];
            ag.targetX = sp.x + (Math.random() - 0.5) * 0.8;
            ag.targetZ = sp.z + (Math.random() - 0.5) * 0.6;
            ag.inPool = false;
            ag.currentZone = 'meeting';
            ag.speech = '💬 交換情報中...';
          } else if (roll < 0.84) {
            ag.targetX = WAYPOINTS.cafeTable.x + (Math.random() - 0.5) * 1.4;
            ag.targetZ = WAYPOINTS.cafeTable.z + (Math.random() - 0.5) * 1.2;
            ag.inPool = false;
            ag.currentZone = 'cafe';
            ag.speech = '☕ 喝珍奶待命';
          } else {
            const sw = Math.random() < 0.5 ? WAYPOINTS.poolSwim1 : WAYPOINTS.poolSwim2;
            ag.targetX = sw.x + (Math.random() - 0.5) * 1.4;
            ag.targetZ = sw.z + (Math.random() - 0.5) * 0.7;
            ag.inPool = true;
            ag.currentZone = 'pool';
            ag.speech = '🏊 101 高空泳池摸魚';
          }
        }
      }
    }

    // Smooth movement toward (targetX, targetZ)
    const dx = ag.targetX - ag.x;
    const dz = ag.targetZ - ag.z;
    const dist = Math.hypot(dx, dz);
    const isMoving = dist > 0.06;

    if (isMoving) {
      const speed = ag.inPool ? 0.032 : 0.065;
      ag.x += (dx / dist) * Math.min(speed, dist);
      ag.z += (dz / dist) * Math.min(speed, dist);
      ag.facing = Math.atan2(dx, dz);
      ag.walkPhase += 0.24;
    } else {
      // Face monitor when at own desk
      if (!ag.isBoss && Math.hypot(ag.x - ag.roster.desk.x, ag.z - (ag.roster.desk.z + 1.15)) < 0.25) {
        ag.facing = Math.PI;
      }
    }

    const bob = isMoving
      ? Math.abs(Math.sin(ag.walkPhase)) * 0.12
      : Math.sin(nowSec * 2.5 + idx) * 0.035;

    // Check if currently inside pool water rectangle
    const insideWater = ag.x > -6.9 && ag.x < 4.6 && ag.z > -13.1 && ag.z < -9.3;

    if (insideWater) {
      // Cute Swimming Robot + Lifebuoy Ring!
      const waterY = 0.06 + Math.sin(nowSec * 3 + idx) * 0.06;
      pushFrustum(faces, basis, light, {
        x: ag.x, y: waterY, z: ag.z, wBot: 1.05, dBot: 1.05, h: 0.24,
        color: '#38bdf8', emissive: timeMode === 'night'
      });
      pushFrustum(faces, basis, light, {
        x: ag.x, y: waterY + 0.2, z: ag.z, wBot: 0.78, dBot: 0.72, h: 0.68,
        color: ag.headColor, rotY: ag.facing
      });
    } else {
      // Walking / Standing Cute Articulated 3D Robot
      const legSwing = isMoving ? Math.sin(ag.walkPhase) * 0.18 : 0;
      const c = Math.cos(ag.facing), s = Math.sin(ag.facing);

      // Left & Right Legs
      pushFrustum(faces, basis, light, {
        x: ag.x - 0.18 * c + legSwing * s,
        y: 0.04,
        z: ag.z + 0.18 * s + legSwing * c,
        wBot: 0.24, dBot: 0.28, h: 0.36, color: '#334155', rotY: ag.facing
      });
      pushFrustum(faces, basis, light, {
        x: ag.x + 0.18 * c - legSwing * s,
        y: 0.04,
        z: ag.z - 0.18 * s - legSwing * c,
        wBot: 0.24, dBot: 0.28, h: 0.36, color: '#334155', rotY: ag.facing
      });

      // Torso
      pushFrustum(faces, basis, light, {
        x: ag.x, y: 0.38 + bob, z: ag.z,
        wBot: 0.72, dBot: 0.56, wTop: 0.66, dTop: 0.52, h: 0.62,
        color: ag.bodyColor, rotY: ag.facing
      });

      // Oversized Cute Rounded-Box Robot Head
      pushFrustum(faces, basis, light, {
        x: ag.x, y: 1.02 + bob, z: ag.z,
        wBot: 0.86, dBot: 0.76, wTop: 0.82, dTop: 0.72, h: 0.72,
        color: ag.headColor, rotY: ag.facing
      });

      // Dark Visor Screen + Glowing Eyes on Front of Head
      const vx = ag.x + 0.39 * s;
      const vz = ag.z + 0.39 * c;
      pushFrustum(faces, basis, light, {
        x: vx, y: 1.15 + bob, z: vz,
        wBot: 0.64, dBot: 0.08, h: 0.42, color: '#0f172a', rotY: ag.facing
      });

      // Blink every few seconds
      const blinking = Math.sin(nowSec * 1.7 + idx * 2.3) > 0.96;
      if (!blinking) {
        const exOff = 0.16;
        pushFrustum(faces, basis, light, {
          x: vx - exOff * c + 0.03 * s, y: 1.28 + bob, z: vz + exOff * s + 0.03 * c,
          wBot: 0.12, dBot: 0.06, h: 0.16, color: ag.eyeColor, emissive: true, rotY: ag.facing
        });
        pushFrustum(faces, basis, light, {
          x: vx + exOff * c + 0.03 * s, y: 1.28 + bob, z: vz - exOff * s + 0.03 * c,
          wBot: 0.12, dBot: 0.06, h: 0.16, color: ag.eyeColor, emissive: true, rotY: ag.facing
        });
      }

      // Golden Crown on Boss Robot!
      if (ag.isBoss) {
        pushFrustum(faces, basis, light, {
          x: ag.x, y: 1.75 + bob, z: ag.z,
          wBot: 0.5, dBot: 0.5, wTop: 0.62, dTop: 0.62, h: 0.26,
          color: '#f5b942', emissive: true, rotY: ag.facing
        });
      }
    }

    ag._headTopY = insideWater ? 1.15 : 2.02 + bob;
  });
}

const deskSignDomMap = new Map();
const STATIC_ZONE_ORBS = [
  { id: 'orb-pool', icon: '🏊', x: -5.4, y: 2.35, z: -9.0, zone: 'pool', title: '101 高空無邊際泳池' },
  { id: 'orb-meet', icon: '💬', x: 0.0, y: 2.15, z: -3.4, zone: 'meeting', title: '中央圓桌交接討論區' },
  { id: 'orb-cafe', icon: '☕', x: 10.2, y: 2.45, z: -4.6, zone: 'cafe', title: '台灣珍奶與手沖咖啡吧' }
];

/* Update Crisp Projected HTML Floating Brand Icons, Stationary Desk Signs & Zone Orbs */
function syncOverlayPins(basis) {
  // 1. Stationary Desk Nameplates (anchored at each cubicle & CEO desk)
  const deskSigns = [
    { id: 'sign-ceo', x: -10.2, y: 1.55, z: 3.3, isCeo: true, label: '執行長 FREEWIND', agentId: null },
    { id: 'sign-pool-arch', x: -7.8, y: 2.95, z: -8.3, isArch: true, label: '泳池入口', agentId: null },
    ...AI_ROSTER.map((r) => ({
      id: `sign-${r.id}`,
      x: r.desk.x,
      y: 1.88,
      z: r.desk.z - 0.35,
      name: r.name,
      sub: r.title,
      agentId: r.id
    }))
  ];

  deskSigns.forEach((ds) => {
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
        focusCameraOnPoint(ds.x, ds.z, 21);
      });
      overlayEl.appendChild(el);
      deskSignDomMap.set(ds.id, el);
    }

    const proj = projectPoint(ds.x, ds.y, ds.z, basis);
    if (!proj || proj.sx < -60 || proj.sx > viewW + 60 || proj.sy < -60 || proj.sy > viewH + 60) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    const sc = Math.max(0.68, Math.min(1.06, 26 / proj.cz));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
    el.style.zIndex = String(Math.max(1, Math.round(440 - proj.cz * 5)));
  });

  // 2. Round Zone Landmark Orbs (🏊, 💬, ☕)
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
    const proj = projectPoint(orb.x, orb.y, orb.z, basis);
    if (!proj || proj.sx < -50 || proj.sx > viewW + 50 || proj.sy < -50 || proj.sy > viewH + 50) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'flex';
    const sc = Math.max(0.74, Math.min(1.12, 27 / proj.cz));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
    el.style.zIndex = String(Math.max(1, Math.round(470 - proj.cz * 5)));
  });

  // 3. Moving Robot Floating Brand Badges + Live Speech Bubbles
  simAgents.forEach((ag) => {
    let el = pinDomMap.get(ag.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'ai-pin-3d';
      el.title = `${ag.name}（${ag.title}）— 點擊跟隨`;
      el.innerHTML = `
        <div class="ai-speech-pill" style="display:none"></div>
        <div class="ai-pin-icon">
          ${BRAND_SVGS[ag.id] || BRAND_SVGS.Antigravity}
          <span class="ai-pin-status-dot"></span>
        </div>
      `;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!ag.isBoss) {
          selectedAgentId = ag.id;
          renderBottomSheet();
        }
        focusCameraOnPoint(ag.x, ag.z, 20);
      });
      overlayEl.appendChild(el);
      pinDomMap.set(ag.id, el);
    }

    const proj = projectPoint(ag.x, ag._headTopY, ag.z, basis);
    if (!proj || proj.sx < -80 || proj.sx > viewW + 80 || proj.sy < -80 || proj.sy > viewH + 80) {
      el.style.display = 'none';
      return;
    }

    el.style.display = 'flex';
    const clampScale = Math.max(0.75, Math.min(1.14, 28 / proj.cz));
    el.style.transform = `translate(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(1)}px) translate(-50%, -100%) scale(${clampScale.toFixed(3)})`;
    el.style.zIndex = String(Math.max(2, Math.round(520 - proj.cz * 5)));

    const isWorking = !ag.isBoss && handoffState.currentBaton === ag.id;
    const isHanded = !ag.isBoss && !isWorking && handoffState.lastSigner === ag.id;
    el.classList.toggle('is-working', isWorking);
    el.classList.toggle('is-handed', isHanded);
    el.classList.toggle('is-selected', selectedAgentId === ag.id);

    const speechEl = el.querySelector('.ai-speech-pill');
    if (ag.speech) {
      speechEl.style.display = 'block';
      speechEl.textContent = ag.speech;
    } else {
      speechEl.style.display = 'none';
    }
  });
}

/* Main 60fps Animation & Render Loop */
function tickFrame(ts) {
  const nowSec = ts * 0.001;

  // Smooth camera damping
  cam.yaw += (camTarget.yaw - cam.yaw) * 0.13;
  cam.pitch += (camTarget.pitch - cam.pitch) * 0.13;
  cam.dist += (camTarget.dist - cam.dist) * 0.14;
  cam.tx += (camTarget.tx - cam.tx) * 0.14;
  cam.ty += (camTarget.ty - cam.ty) * 0.14;
  cam.tz += (camTarget.tz - cam.tz) * 0.14;

  ctx.save();
  ctx.scale(dpr, dpr);

  drawSkyBackdrop(nowSec);

  const basis = getCameraBasis();
  const light = getLightingProfile();

  // 1. Distant 3D Landmarks (Taipei 101, Nan Shan Plaza, Xinyi Skyline, Elephant Mountain)
  const bgFaces = [];
  buildDistantTaipeiPanorama(bgFaces, basis, light, nowSec);
  bgFaces.sort((a, b) => b.sortKey - a.sortKey);
  renderFaceList(bgFaces);

  // 2. Rooftop Floor Deck, Carpets & Pool Water
  drawRooftopFloorSurfaces(basis, nowSec);

  // 3. 3D Rooftop Furniture, Glass Partitions & Walking/Swimming AI Robots
  const fgFaces = [];
  buildOfficeFurniture(fgFaces, basis, light, nowSec);
  stepAndBuildRobots(fgFaces, basis, light, nowSec);
  fgFaces.sort((a, b) => b.sortKey - a.sortKey);
  renderFaceList(fgFaces);

  ctx.restore();

  // 4. Sync Projected HTML Brand Badges & Nameplates
  syncOverlayPins(basis);

  requestAnimationFrame(tickFrame);
}

function renderFaceList(faces) {
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i];
    ctx.beginPath();
    ctx.moveTo(f.pts[0].sx, f.pts[0].sy);
    for (let j = 1; j < f.pts.length; j++) {
      ctx.lineTo(f.pts[j].sx, f.pts[j].sy);
    }
    ctx.closePath();
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = f.fill;
    ctx.fill();
    if (f.stroke) {
      ctx.strokeStyle = f.stroke;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/* ==========================================================================
   Touch & Mouse 3D Orbit, Pan & Pinch-Zoom Controls
   ========================================================================== */

function bindViewportControls() {
  let isPointerDown = false;
  let lastX = 0, lastY = 0;
  let isPanGesture = false;
  let lastPinchDist = 0;
  let lastMidX = 0, lastMidY = 0;

  const panByScreenDelta = (dx, dy) => {
    const panScale = camTarget.dist * 0.0022;
    const cy = Math.cos(camTarget.yaw);
    const sy = Math.sin(camTarget.yaw);
    // Screen right moves along (-cy, 0, sy), screen up moves along (-sy, 0, -cy)
    camTarget.tx = Math.max(-16, Math.min(16, camTarget.tx - (dx * cy + dy * sy) * panScale));
    camTarget.tz = Math.max(-16, Math.min(16, camTarget.tz - (-dx * sy + dy * cy) * panScale));
  };

  canvas.addEventListener('mousedown', (e) => {
    isPointerDown = true;
    lastX = e.clientX;
    lastY = e.clientY;
    isPanGesture = singleFingerPanMode || e.button === 2 || e.shiftKey;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (isPanGesture) {
      panByScreenDelta(dx, dy);
    } else {
      camTarget.yaw -= dx * 0.0075;
      camTarget.pitch = Math.max(0.24, Math.min(1.18, camTarget.pitch + dy * 0.006));
    }
  });

  window.addEventListener('mouseup', () => { isPointerDown = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camTarget.dist = Math.max(13, Math.min(54, camTarget.dist + e.deltaY * 0.025));
  }, { passive: false });

  // Mobile Touch: 1-finger Orbit (or Pan when toggled), 2-finger Pinch Zoom + Pan
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isPointerDown = true;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      isPointerDown = false;
      const [t0, t1] = e.touches;
      lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      lastMidX = (t0.clientX + t1.clientX) * 0.5;
      lastMidY = (t0.clientY + t1.clientY) * 0.5;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && isPointerDown) {
      const dx = e.touches[0].clientX - lastX;
      const dy = e.touches[0].clientY - lastY;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
      if (singleFingerPanMode) {
        panByScreenDelta(dx, dy);
      } else {
        camTarget.yaw -= dx * 0.008;
        camTarget.pitch = Math.max(0.24, Math.min(1.18, camTarget.pitch + dy * 0.0065));
      }
    } else if (e.touches.length === 2) {
      const [t0, t1] = e.touches;
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) * 0.5;
      const midY = (t0.clientY + t1.clientY) * 0.5;

      if (lastPinchDist > 0) {
        const deltaScale = lastPinchDist / Math.max(20, dist);
        camTarget.dist = Math.max(13, Math.min(54, camTarget.dist * deltaScale));
      }
      panByScreenDelta(midX - lastMidX, midY - lastMidY);

      lastPinchDist = dist;
      lastMidX = midX;
      lastMidY = midY;
    }
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    isPointerDown = false;
    lastPinchDist = 0;
  });
}

function focusCameraOnPoint(x, z, dist = 24, pitch = 0.62) {
  camTarget.tx = x;
  camTarget.tz = z;
  camTarget.dist = dist;
  camTarget.pitch = pitch;
}

function sendAgentToZone(agentId, zoneKey) {
  const ag = simAgents.find((a) => a.id === agentId);
  if (!ag) return;
  ag.userOverrideTimer = 600; // Hold user-commanded destination for ~10s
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
  focusCameraOnPoint(ag.targetX, ag.targetZ, 22);
  renderBottomSheet();
}

/* ==========================================================================
   Bottom Sheet Rendering: 區域 Cards, 1-Click Dispatch & 討論 Stream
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

  // Render Agent Cards filtered by activeZoneFilter
  const grid = document.getElementById('agents-cards-grid');
  grid.innerHTML = '';

  const filtered = AI_ROSTER.filter((r) => {
    if (activeZoneFilter === 'all') return true;
    const sim = simAgents.find((a) => a.id === r.id);
    return (sim && sim.currentZone === activeZoneFilter) || r.homeZone === activeZoneFilter;
  });

  filtered.forEach((r) => {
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
          <div class="agent-badge-mini">${BRAND_SVGS[r.id] || ''}</div>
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
        <button type="button" class="mini-action-btn" data-act="follow">🎯 鏡頭跟隨</button>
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
      if (sim) focusCameraOnPoint(sim.x, sim.z, 20);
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

  // Render Discussion Stream (HANDOFF.md entries)
  const discussEl = document.getElementById('panel-discuss');
  discussEl.innerHTML = '';
  handoffState.entries.forEach((entry) => {
    const mkList = (arr) =>
      arr.length
        ? `<ul>${arr.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
        : `<ul><li>暫無</li></ul>`;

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

function showToast(text) {
  const el = document.getElementById('toast-msg');
  el.textContent = text;
  el.classList.add('is-shown');
  setTimeout(() => el.classList.remove('is-shown'), 2300);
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

async function syncFromGitHub(preferRemote = false) {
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
          selectedAgentId = handoffState.currentBaton || 'ChatGPT';
          applyHandoffToSimulation();
          renderBottomSheet();
          return true;
        }
      }
    } catch {
      // Fall back cleanly
    }
  }

  handoffState = parseHandoffMarkdown(FALLBACK_HANDOFF_MD);
  applyHandoffToSimulation();
  renderBottomSheet();
  return false;
}

function buildGeneratedMarkdown() {
  const nextNum = String(handoffState.entries.length + 1).padStart(3, '0');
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
${bullets('f-c3', '尚未進行極端邊界壓力測試')}
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
${bullets('f-c4', '暫無')}`;
}

/* ==========================================================================
   Bootstrapping & UI Event Wiring
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  canvas = document.getElementById('office-3d-canvas');
  ctx = canvas.getContext('2d');
  overlayEl = document.getElementById('overlay-3d-layer');

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  bindViewportControls();

  // Time-of-day buttons (早上 / 傍晚 / 晚上)
  document.querySelectorAll('.hud-time-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      timeMode = btn.dataset.timeVal;
      document.documentElement.setAttribute('data-time', timeMode);
      document.querySelectorAll('.hud-time-btn').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.timeVal === timeMode)
      );
    });
  });

  // Landmark Vista Camera Presets (看台北 101 / 看信義象山)
  document.getElementById('btn-vista-101').addEventListener('click', () => {
    camTarget.tx = -6.5;
    camTarget.tz = -7.5;
    camTarget.yaw = 0.36;
    camTarget.pitch = 0.31;
    camTarget.dist = 35;
  });

  document.getElementById('btn-vista-xinyi').addEventListener('click', () => {
    camTarget.tx = 4.0;
    camTarget.tz = 2.0;
    camTarget.yaw = -2.25;
    camTarget.pitch = 0.35;
    camTarget.dist = 36;
  });

  // Toggle Single-Finger Pan vs Rotate mode (super handy on mobile!)
  const panBtn = document.getElementById('btn-toggle-pan');
  panBtn.addEventListener('click', () => {
    singleFingerPanMode = !singleFingerPanMode;
    panBtn.classList.toggle('is-active-mode', singleFingerPanMode);
    panBtn.textContent = singleFingerPanMode ? '✢ 平移中' : '✢ 平移模式';
    document.getElementById('hud-gesture-hint').textContent = singleFingerPanMode
      ? '平移模式：單指拖曳可自由移動辦公室位置（再點一次切回旋轉）'
      : '單指拖曳旋轉・雙指（或切換平移）移動畫面・點選 AI 圖標跟隨視角';
  });

  // Reset / Zoom Out / Zoom In
  document.getElementById('btn-cam-reset').addEventListener('click', () => {
    camTarget.yaw = 0.52;
    camTarget.pitch = 0.62;
    camTarget.dist = 31;
    camTarget.tx = 0;
    camTarget.tz = 0.5;
  });
  document.getElementById('btn-cam-zoomout').addEventListener('click', () => {
    camTarget.dist = Math.min(52, camTarget.dist + 5.5);
  });
  document.getElementById('btn-cam-zoomin').addEventListener('click', () => {
    camTarget.dist = Math.max(14, camTarget.dist - 5.5);
  });

  // Bottom Tabs: 區域 | 討論
  const tabZones = document.getElementById('tab-btn-zones');
  const tabDiscuss = document.getElementById('tab-btn-discuss');
  const panelZones = document.getElementById('panel-zones');
  const panelDiscuss = document.getElementById('panel-discuss');

  tabZones.addEventListener('click', () => {
    activeTab = 'zones';
    tabZones.classList.add('is-active');
    tabDiscuss.classList.remove('is-active');
    panelZones.classList.remove('is-hidden');
    panelDiscuss.classList.remove('is-visible');
  });

  tabDiscuss.addEventListener('click', () => {
    activeTab = 'discuss';
    tabDiscuss.classList.add('is-active');
    tabZones.classList.remove('is-active');
    panelZones.classList.add('is-hidden');
    panelDiscuss.classList.add('is-visible');
  });

  // 5 Zone Quick-Jump Square Icon Buttons (🏢 👑 💬 ☕ 🏊)
  document.querySelectorAll('.zone-sq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeZoneFilter = btn.dataset.zone;
      document.querySelectorAll('.zone-sq-btn').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.zone === activeZoneFilter)
      );

      if (activeZoneFilter === 'all') {
        focusCameraOnPoint(0, 0.5, 31, 0.62);
      } else if (activeZoneFilter === 'ceo') {
        focusCameraOnPoint(-10.0, 2.5, 22, 0.56);
      } else if (activeZoneFilter === 'meeting') {
        focusCameraOnPoint(0, -3.4, 21, 0.58);
      } else if (activeZoneFilter === 'cafe') {
        focusCameraOnPoint(8.8, -4.0, 20, 0.54);
      } else if (activeZoneFilter === 'pool') {
        focusCameraOnPoint(-1.5, -11.2, 22, 0.48);
      }

      renderBottomSheet();
    });
  });

  // Sync & Modal Composer
  document.getElementById('btn-sync-gh').addEventListener('click', async () => {
    const ok = await syncFromGitHub(true);
    showToast(ok ? '✓ 已與 GitHub 最新 HANDOFF.md 同步' : '已使用本機快取交接本');
  });

  const modal = document.getElementById('composer-modal');
  document.getElementById('btn-open-composer').addEventListener('click', () => modal.classList.add('is-open'));
  document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('is-open'); });

  document.getElementById('btn-copy-md').addEventListener('click', () => {
    copyToClipboard(buildGeneratedMarkdown(), '標準 5 格交接 Markdown');
  });

  syncFromGitHub(false);
  requestAnimationFrame(tickFrame);
});
