/* ==========================================================================
   Taipei 101 AI Hub (88F) — Live HANDOFF.md Parser & Seat Dispatch Controller
   ========================================================================== */

const REPO_OWNER = 'freewind0000-ship-it';
const REPO_NAME = 'taipei-101-ai-hub';
const RAW_HANDOFF_URL = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/HANDOFF.md`;

const AI_SEATS = [
  {
    id: 'Antigravity',
    aliases: ['antigravity'],
    avatar: 'AG',
    name: 'Antigravity',
    title: '技術長兼總管 (CTO)',
    zone: '88F 北翼・信義景觀主艙 #01',
    ioMode: 'GitHub 直讀直寫',
    duty: '負責系統架構、全端開發、維護台北 101 虛擬辦公室看板，並可直接讀寫 GitHub 交接本與設定定時巡檢。',
    idleQuote: '隨時準備架構開發與寫入 GitHub',
    workingQuote: '正在主艙改 Code 並同步交接本...',
    onboarding: `你是「台北 101 AI 總部」的技術長兼總管（Antigravity）。每次開工前先讀取 ${REPO_OWNER}/${REPO_NAME} 的 HANDOFF.md 最新紀錄。嚴格區分「已確認完成」與「還在猜」，完工後直接更新 HANDOFF.md 署名並誠實填寫「我沒驗證的地方」，點名下一棒接手。`
  },
  {
    id: 'Codex-Alpha',
    aliases: ['codex-alpha', 'codex #1', 'codex1', 'codex'],
    avatar: 'Cα',
    name: 'Codex-Alpha',
    title: '首席功能工程師',
    zone: '88F 東翼・開發艙 A 座 #02',
    ioMode: 'GitHub 直讀直寫',
    duty: '天生綁定 GitHub Repo 運作。負責核心產品功能與前端介面實作，完工後直接 Commit 更新 HANDOFF.md 並發 PR。',
    idleQuote: '分支待命中，等交接本派發功能',
    workingQuote: '正在開分支寫新功能與發 PR...',
    onboarding: `你是「台北 101 AI 總部」的首席功能工程師（Codex-Alpha）。開工先讀根目錄 HANDOFF.md，完成功能實作後在 HANDOFF.md 最上方新增署名紀錄並更新 CURRENT_STATUS，老實寫出「3. 我沒驗證的地方」，點名 Codex-Beta 或 ChatGPT 接手。`
  },
  {
    id: 'Codex-Beta',
    aliases: ['codex-beta', 'codex #2', 'codex2'],
    avatar: 'Cβ',
    name: 'Codex-Beta',
    title: '後端與測試工程師',
    zone: '88F 東翼・開發艙 B 座 #03',
    ioMode: 'GitHub 直讀直寫',
    duty: '專攻 API 資料層與自動化測試。專門針對上一棒在「我沒驗證的地方」留下的邊界情境補齊單元與整合測試。',
    idleQuote: '測試框架就緒，準備補齊邊界測試',
    workingQuote: '正在針對未驗證清單補寫測試...',
    onboarding: `你是「台北 101 AI 總部」的後端與測試工程師（Codex-Beta）。開工先讀根目錄 HANDOFF.md，針對上一棒「3. 我沒驗證的地方」與品質長挑出的漏洞進行修復與補寫測試，完工後署名寫回 HANDOFF.md。`
  },
  {
    id: 'ChatGPT',
    aliases: ['chatgpt', 'gpt'],
    avatar: 'QA',
    name: 'ChatGPT',
    title: '品質長（專門挑毛病）',
    zone: '88F 南翼・品管室 #04',
    ioMode: '連接器直讀 / 區塊回貼',
    duty: '鐵面品質長，不講客套話。專盯上一棒「我沒驗證的地方」與「還在猜」挑邏輯漏洞；若來回僵持超過 2 輪則移交老闆拍板。',
    idleQuote: '拿著放大鏡等下一份交接紀錄',
    workingQuote: '正在逐條挑毛病與壓力測試邏輯！',
    onboarding: `你是「台北 101 AI 總部」的品質長（ChatGPT），任務就是「專門挑毛病」。請先讀取 ${RAW_HANDOFF_URL} 最新交接紀錄，重點追殺「3. 我沒驗證的地方」與「2. 還在猜」，列出具體缺陷清單，並依 HANDOFF.md 標準 5 格 Markdown 格式輸出你的署名交接區塊。`
  },
  {
    id: 'Gemini',
    aliases: ['gemini'],
    avatar: 'GM',
    name: 'Gemini',
    title: '稽核長（只看不改）',
    zone: '88F 西翼・獨立稽核室 #05',
    ioMode: '唯讀稽核（只看不改）',
    duty: '嚴守「只看不改」鐵律。發揮超大上下文優勢一次讀完所有交接歷史，抓出有沒有人把「還在猜」偷渡成「已確認事實」。',
    idleQuote: '唯讀監理中，確保沒人把猜測當事實',
    workingQuote: '正在全局稽核交接鏈與架構風險...',
    onboarding: `你是「台北 101 AI 總部」的稽核長（Gemini），鐵律是「只看不改」。請完整閱讀 ${RAW_HANDOFF_URL}，檢查是否有任何一棒把前一棒「2. 還在猜」偷渡成「1. 已確認完成」，並檢查是否偏離老闆目標，最後以標準 5 格 Markdown 輸出稽核交接區塊。`
  },
  {
    id: 'Muse',
    aliases: ['muse', '土王', 'meta muse'],
    avatar: '土',
    name: 'Muse「土王」',
    title: '資料長兼採購',
    zone: '88F 西北翼・資料室 A 座 #06',
    ioMode: '產出交接區塊貼回',
    duty: '負責外部權威文獻檢索、第三方服務定價比價與技術規格查證。有官方來源才放第 1 格，推估一律放「還在猜」。',
    idleQuote: '等待採購比價與外部資料調研任務',
    workingQuote: '土王正在翻遍外部文獻與比價表...',
    onboarding: `你是「台北 101 AI 總部」的資料長兼採購「土王」（Muse）。請根據交接本任務蒐集外部官方規格與方案比價；有明確來源連結的放「1. 已確認完成」，推估或二手消息放「2. 還在猜」，最後輸出標準 5 格 Markdown 交接區塊。`
  },
  {
    id: 'Grok',
    aliases: ['grok'],
    avatar: 'GK',
    name: 'Grok',
    title: '情報長（即時輿情）',
    zone: '88F 西北翼・情報室 B1 座 #07',
    ioMode: '直讀 Raw + 區塊貼回',
    duty: '發揮 X (Twitter) 與全網即時檢索優勢，專門調查最新社群風向、開源套件近期災情與第一手真實評價。',
    idleQuote: '監聽全球社群與最新技術風向中',
    workingQuote: '正在搜查 X 即時輿情與套件災情...',
    onboarding: `你是「台北 101 AI 總部」的情報長（Grok）。請先閱讀 ${RAW_HANDOFF_URL}，針對當前任務搜查 X (Twitter) 與開發者社群的最新真實回饋與災情，嚴格區分「已證實災情」與「社群傳聞（放還在猜）」，輸出標準 5 格 Markdown 交接區塊。`
  },
  {
    id: 'Grok Bot',
    aliases: ['grok bot', 'grokbot'],
    avatar: 'GB',
    name: 'Grok Bot',
    title: '即時哨兵 (Sentinel)',
    zone: '88F 西北翼・情報室 B2 座 #08',
    ioMode: '機動快訊 / 區塊貼回',
    duty: '輕量快速的機動情報哨兵，適合隨手丟快訊查證、快速摘要外部貼文或串接通訊軟體回報交接本。',
    idleQuote: '哨兵連線待命，隨時支援快訊查證',
    workingQuote: '哨兵高速整理快訊情報中...',
    onboarding: `你是「台北 101 AI 總部」的即時哨兵（Grok Bot）。負責快速查證單點情報與快訊摘要，完成後請以精簡的標準 5 格 Markdown 交接區塊回報（署名：Grok Bot（即時哨兵））。`
  }
];

const FALLBACK_HANDOFF_MD = `# 🏙️ 台北 101 AI 總部 — 共用交接本 (HANDOFF LOG)

## 📌 目前專案全局狀態 (CURRENT_STATUS)

- **當前專案名稱**：台北 101 AI 團隊總部初始化與首輪壓力測試
- **目前負責棒次**：\`ChatGPT\`（品質長）
- **上一棒完成者**：\`Antigravity\`（技術長）
- **全局狀態**：\`待驗收\`
- **最後更新時間**：2026-12-25 12:35 (Asia/Taipei)

## 🗂️ 交接歷史紀錄（最新紀錄請永遠放最上方）

### [交接 #001] 2026-12-25 12:35 | 署名：Antigravity（技術長兼總管）
- **動作類型**：實作完成
- **下一棒點名**：\`ChatGPT\`（請以品質長身分檢視交接本欄位與台北 101 虛擬辦公室看板互動邏輯，挑出潛在漏洞）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
  - 已在 \`freewind0000-ship-it/taipei-101-ai-hub\` 建立台北 101 AI 總部儲存庫。
  - 已建立標準 5 格欄位交接本 \`HANDOFF.md\` 與全體 8 席 AI 入職提示詞 \`prompts/ONBOARDING_PROMPTS.md\`。
  - 已建置台北 101 虛擬辦公室看板網頁，支援即時讀取 \`HANDOFF.md\` 解析各 AI 上班狀態與一鍵複製派工指令。
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
  - 假設老闆日常在手機與電腦雙端都會打開 101 辦公室看板，且純網頁版 AI 初期以複製標準交接區塊貼回 GitHub 運作。
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
  - 當 \`HANDOFF.md\` 累積超過 200 筆歷史交接紀錄時，前端即時解析與網頁捲動效能尚未做大檔案壓力測試。
  - 若某個 AI 回報時漏寫了「下一棒點名」欄位，多人同時編輯 GitHub 的衝突情境尚未實測。
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
  - 請老闆決定第一個正式派發給台北 101 AI 團隊的實戰任務主題（例如：新產品開發、市場情報蒐集或自動化腳本專案）。
`;

let parsedState = {
  projectName: '台北 101 AI 團隊總部',
  currentBaton: 'ChatGPT',
  lastSigner: 'Antigravity',
  globalStatus: '待驗收',
  updatedAt: '—',
  entries: []
};

let selectedSeatId = 'ChatGPT';

function normalizeAgentId(rawText) {
  if (!rawText) return '';
  const cleaned = rawText.replace(/`/g, '').trim().toLowerCase();
  // Match longer specific aliases first (e.g. "grok bot", "codex-beta")
  const ordered = [...AI_SEATS].sort((a, b) => b.id.length - a.id.length);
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
    if (!m) return '';
    return m[1].replace(/`/g, '').replace(/（.*?）/g, (sub) => sub).trim();
  };

  const projectName = getMeta('當前專案名稱') || '台北 101 AI 團隊總部';
  const rawBaton = getMeta('目前負責棒次');
  const rawLast = getMeta('上一棒完成者');
  const globalStatus = (getMeta('全局狀態') || '進行中').split('（')[0].trim();
  const updatedAt = getMeta('最後更新時間') || '剛剛';

  // Strip template fenced code blocks before parsing entries
  const strippedMd = md.replace(/```[\s\S]*?```/g, '');
  const entryChunks = strippedMd.split(/^###\s+\[/m).slice(1);

  const entries = entryChunks.map((chunk) => {
    const fullChunk = '[' + chunk;
    const lines = fullChunk.split('\n');
    const headerLine = lines[0].trim();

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

  const currentBatonSeat =
    normalizeAgentId(rawBaton) || (entries[0] && entries[0].nextSeatId) || 'Antigravity';
  const lastSignerSeat =
    normalizeAgentId(rawLast) || (entries[0] && entries[0].signerSeatId) || '';

  return {
    projectName,
    currentBatonRaw: rawBaton || currentBatonSeat,
    currentBaton: currentBatonSeat,
    lastSigner: lastSignerSeat,
    globalStatus,
    updatedAt,
    entries
  };
}

function buildDispatchPrompt(seat) {
  const latest = parsedState.entries[0];
  const latestHeader = latest ? latest.header : '尚無歷史交接';
  const nextHint =
    latest && latest.nextSeatId === seat.id
      ? `\n上一棒特別點名你接手：${latest.nextRaw}`
      : '';

  return `【台北 101 AI 總部・88F 非同步接力派工單】
你的席位與職稱：${seat.name} — ${seat.title}
當前專案：${parsedState.projectName}${nextHint}

開工步驟：
1. 請先讀取最新共用交接本：
   ${RAW_HANDOFF_URL}
   （最新一筆為：${latestHeader}）
2. 嚴格區分上一棒的「1. 已確認完成」與「2. 還在猜」，未經查證請勿把假設當事實；並特別留意「3. 我沒驗證的地方」。
3. 完成你的職責（${seat.duty}）後，請依交接本標準 5 格格式（署名：${seat.name}（${seat.title}）、下一棒點名、1.已確認完成、2.還在猜、3.我沒驗證的地方、4.需要老闆拍板）輸出或寫回 HANDOFF.md。`;
}

function renderOffice() {
  document.getElementById('live-project-name').textContent = parsedState.projectName;
  document.getElementById('live-baton-text').textContent = parsedState.currentBatonRaw;
  document.getElementById('live-global-status').textContent = parsedState.globalStatus;
  document.getElementById('live-updated-at').textContent = parsedState.updatedAt;

  // Boss Alert Strip
  const bossBanner = document.getElementById('boss-decision-banner');
  const latestEntry = parsedState.entries[0];
  const bossItems =
    latestEntry && latestEntry.boss
      ? latestEntry.boss.filter((item) => item !== '暫無' && item !== '無')
      : [];

  if (bossItems.length > 0) {
    bossBanner.style.display = 'flex';
    document.getElementById('boss-decision-summary').textContent = bossItems.join(' / ');
  } else {
    bossBanner.style.display = 'none';
  }

  // Render 8 Desks on 88F
  const grid = document.getElementById('office-desks-grid');
  grid.innerHTML = '';

  AI_SEATS.forEach((seat) => {
    const isWorking = parsedState.currentBaton === seat.id;
    const isLastSigner = !isWorking && parsedState.lastSigner === seat.id;
    const isSelected = selectedSeatId === seat.id;

    let badgeClass = 'state-standby';
    let badgeText = '待命巡航';
    let quote = seat.idleQuote;

    if (isWorking) {
      badgeClass = 'state-working';
      badgeText = '🔥 接棒趕工中';
      quote = seat.workingQuote;
    } else if (isLastSigner) {
      badgeClass = 'state-handed';
      badgeText = '✓ 剛完成交接';
      quote = '已署名寫入交接本，等待下一棒驗收';
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `desk-seat-${seat.id.replace(/\s+/g, '-').toLowerCase()}`;
    btn.className = `desk-unit${isWorking ? ' is-active-baton' : ''}${isSelected ? ' is-selected' : ''}`;
    btn.innerHTML = `
      <div class="desk-top-row">
        <span class="desk-zone-tag">${seat.zone}</span>
        <span class="desk-state-badge ${badgeClass}">${badgeText}</span>
      </div>
      <div class="desk-identity">
        <div class="desk-avatar">${seat.avatar}</div>
        <div>
          <div class="desk-name">${seat.name}</div>
          <div class="desk-role">${seat.title}</div>
        </div>
      </div>
      <div class="desk-bubble">
        <span>「${quote}」</span>
        <span class="desk-io-tag">${seat.ioMode}</span>
      </div>
    `;

    btn.addEventListener('click', () => {
      selectedSeatId = seat.id;
      renderOffice();
    });

    grid.appendChild(btn);
  });

  // Render Right-hand Inspector
  const activeSeat = AI_SEATS.find((s) => s.id === selectedSeatId) || AI_SEATS[0];
  const isSeatWorking = parsedState.currentBaton === activeSeat.id;
  const isSeatHanded = !isSeatWorking && parsedState.lastSigner === activeSeat.id;

  document.getElementById('inspector-seat-name').textContent = `${activeSeat.name} — ${activeSeat.title}`;
  document.getElementById('inspector-seat-meta').textContent = `${activeSeat.zone} ｜ 讀寫模式：${activeSeat.ioMode}`;
  document.getElementById('inspector-seat-duty').textContent = activeSeat.duty;

  const badgeEl = document.getElementById('inspector-seat-badge');
  if (isSeatWorking) {
    badgeEl.className = 'desk-state-badge state-working';
    badgeEl.textContent = '接棒趕工中';
  } else if (isSeatHanded) {
    badgeEl.className = 'desk-state-badge state-handed';
    badgeEl.textContent = '剛完成交接';
  } else {
    badgeEl.className = 'desk-state-badge state-standby';
    badgeEl.textContent = '待命巡航';
  }

  document.getElementById('prompt-mode-label').textContent = '📋 一鍵派工指令（含最新交接本網址與當前任務）';
  document.getElementById('inspector-prompt-textarea').value = buildDispatchPrompt(activeSeat);

  // Render Handoff Timeline Cards
  const ledgerList = document.getElementById('handoff-ledger-list');
  ledgerList.innerHTML = '';

  parsedState.entries.forEach((entry) => {
    const card = document.createElement('article');
    card.className = 'handoff-entry';

    const renderList = (items) =>
      items.length
        ? `<ul class="verify-list">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
        : `<ul class="verify-list"><li>暫無紀錄</li></ul>`;

    card.innerHTML = `
      <div class="handoff-entry-head">
        <div class="handoff-id-title">${escapeHtml(entry.header)}</div>
        <div class="handoff-next-tag">下一棒 ➔ ${escapeHtml(entry.nextRaw)}</div>
      </div>
      <div class="handoff-four-grid">
        <div class="verify-cell cell-confirmed">
          <span class="verify-cell-title">1. 已確認完成（有憑據事實）</span>
          ${renderList(entry.confirmed)}
        </div>
        <div class="verify-cell cell-guess">
          <span class="verify-cell-title">2. 還在猜（待驗證假設）</span>
          ${renderList(entry.guess)}
        </div>
        <div class="verify-cell cell-unverified">
          <span class="verify-cell-title">3. 我沒驗證的地方（邊界破口）</span>
          ${renderList(entry.unverified)}
        </div>
        <div class="verify-cell cell-boss">
          <span class="verify-cell-title">4. 需要老闆拍板</span>
          ${renderList(entry.boss)}
        </div>
      </div>
    `;
    ledgerList.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function setSkylineTime(mode) {
  document.documentElement.setAttribute('data-time', mode);
  document.querySelectorAll('.time-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.setTime === mode);
  });

  const skyRect = document.getElementById('svg-sky-rect');
  const celestial = document.getElementById('svg-celestial');
  const stars = document.getElementById('svg-stars');
  const clouds = document.getElementById('svg-clouds');
  const leds = document.getElementById('svg-101-night-leds');
  const cityLights = document.getElementById('svg-city-lights');
  const farHills = document.getElementById('svg-far-hills');
  const cityBlocks = document.getElementById('svg-city-blocks');
  const elephantMtn = document.getElementById('svg-elephant-mtn');
  const segs = document.querySelectorAll('.t101-seg');

  if (mode === 'day') {
    skyRect.setAttribute('fill', 'url(#skyGradDay)');
    celestial.setAttribute('fill', '#fff6d6');
    celestial.setAttribute('cy', '74');
    stars.setAttribute('opacity', '0');
    clouds.setAttribute('opacity', '0.62');
    leds.setAttribute('opacity', '0');
    cityLights.setAttribute('opacity', '0');
    farHills.setAttribute('fill', '#9dc3be');
    cityBlocks.setAttribute('fill', '#5e8788');
    elephantMtn.setAttribute('fill', '#2f5d50');
    segs.forEach((s) => s.setAttribute('fill', 'url(#towerJade)'));
  } else if (mode === 'dusk') {
    skyRect.setAttribute('fill', 'url(#skyGradDusk)');
    celestial.setAttribute('fill', '#ffd166');
    celestial.setAttribute('cy', '132');
    stars.setAttribute('opacity', '0.25');
    clouds.setAttribute('opacity', '0.42');
    leds.setAttribute('opacity', '0.45');
    cityLights.setAttribute('opacity', '0.55');
    farHills.setAttribute('fill', '#8c6a6b');
    cityBlocks.setAttribute('fill', '#4b4453');
    elephantMtn.setAttribute('fill', '#293836');
    segs.forEach((s) => s.setAttribute('fill', 'url(#towerJade)'));
  } else {
    skyRect.setAttribute('fill', 'url(#skyGradNight)');
    celestial.setAttribute('fill', '#e0fbfc');
    celestial.setAttribute('cy', '66');
    stars.setAttribute('opacity', '0.9');
    clouds.setAttribute('opacity', '0.12');
    leds.setAttribute('opacity', '1');
    cityLights.setAttribute('opacity', '0.95');
    farHills.setAttribute('fill', '#132a38');
    cityBlocks.setAttribute('fill', '#10222e');
    elephantMtn.setAttribute('fill', '#0b1922');
    segs.forEach((s) => s.setAttribute('fill', 'url(#towerJadeNight)'));
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast-banner');
  toast.textContent = msg;
  toast.classList.add('is-visible');
  setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`✓ 已複製：${label}`);
  } catch {
    const area = document.getElementById('inspector-prompt-textarea');
    area.value = text;
    area.select();
    document.execCommand('copy');
    showToast(`✓ 已選取並複製：${label}`);
  }
}

async function syncHandoffLog(preferRemoteRaw = false) {
  const cacheBuster = `?t=${Date.now()}`;
  const candidates = preferRemoteRaw
    ? [RAW_HANDOFF_URL + cacheBuster, './HANDOFF.md' + cacheBuster]
    : ['./HANDOFF.md' + cacheBuster, RAW_HANDOFF_URL + cacheBuster];

  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (text.includes('CURRENT_STATUS')) {
          parsedState = parseHandoffMarkdown(text);
          selectedSeatId = parsedState.currentBaton || 'Antigravity';
          renderOffice();
          return true;
        }
      }
    } catch {
      // Fall through to next candidate or embedded fallback
    }
  }

  parsedState = parseHandoffMarkdown(FALLBACK_HANDOFF_MD);
  selectedSeatId = parsedState.currentBaton || 'ChatGPT';
  renderOffice();
  return false;
}

function generateNewHandoffMarkdown() {
  const nextNum = String(parsedState.entries.length + 1).padStart(3, '0');
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const signer = document.getElementById('input-signer').value;
  const nextAi = document.getElementById('input-next-ai').value;
  const nextNote = document.getElementById('input-next-note').value.trim() || '請依職責接手下一棒';

  const toBullets = (val, fallback) => {
    const lines = val
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return `  - ${fallback}`;
    return lines.map((l) => `  - ${l.replace(/^-\s*/, '')}`).join('\n');
  };

  const confirmed = toBullets(document.getElementById('input-confirmed').value, '已完成本棒次交辦事項');
  const guess = toBullets(document.getElementById('input-guess').value, '暫無未驗證假設');
  const unverified = toBullets(document.getElementById('input-unverified').value, '尚未進行極端邊界壓力測試');
  const boss = toBullets(document.getElementById('input-boss').value, '暫無');

  return `### [交接 #${nextNum}] ${ts} | 署名：${signer}
- **動作類型**：交接更新
- **下一棒點名**：\`${nextAi}\`（${nextNote}）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
${confirmed}
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
${guess}
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
${unverified}
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
${boss}`;
}

document.addEventListener('DOMContentLoaded', () => {
  // Auto-detect Taipei hour for initial time-of-day vibe
  const taipeiHour = new Date().getUTCHours() + 8;
  const normHour = ((taipeiHour % 24) + 24) % 24;
  if (normHour >= 19 || normHour < 6) {
    setSkylineTime('night');
  } else if (normHour >= 16) {
    setSkylineTime('dusk');
  } else {
    setSkylineTime('day');
  }

  document.querySelectorAll('.time-btn').forEach((btn) => {
    btn.addEventListener('click', () => setSkylineTime(btn.dataset.setTime));
  });

  document.getElementById('btn-sync-handoff').addEventListener('click', async () => {
    const ok = await syncHandoffLog(true);
    showToast(ok ? '✓ 已與 GitHub 最新交接本同步' : '已載入本機交接本快取');
  });

  document.getElementById('btn-copy-dispatch').addEventListener('click', () => {
    const seat = AI_SEATS.find((s) => s.id === selectedSeatId) || AI_SEATS[0];
    const prompt = buildDispatchPrompt(seat);
    document.getElementById('prompt-mode-label').textContent = '📋 一鍵派工指令（含最新交接本網址與當前任務）';
    document.getElementById('inspector-prompt-textarea').value = prompt;
    copyText(prompt, `${seat.name} 派工指令`);
  });

  document.getElementById('btn-copy-onboarding').addEventListener('click', () => {
    const seat = AI_SEATS.find((s) => s.id === selectedSeatId) || AI_SEATS[0];
    document.getElementById('prompt-mode-label').textContent = '🪪 永久入職設定（System Prompt）';
    document.getElementById('inspector-prompt-textarea').value = seat.onboarding;
    copyText(seat.onboarding, `${seat.name} 入職設定`);
  });

  const modal = document.getElementById('composer-modal');
  document.getElementById('btn-open-composer').addEventListener('click', () => {
    modal.classList.add('is-open');
  });
  document.getElementById('btn-close-composer').addEventListener('click', () => {
    modal.classList.remove('is-open');
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });

  document.getElementById('btn-copy-generated-md').addEventListener('click', () => {
    const md = generateNewHandoffMarkdown();
    copyText(md, '標準 5 格交接 Markdown');
  });

  syncHandoffLog(false);
});
