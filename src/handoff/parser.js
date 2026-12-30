/* ==========================================================================
   TAIPEI 101 AI HUB — Pure HANDOFF.md Parser, Numbering & Markdown Builder
   ========================================================================== */

import { AI_ROSTER, RAW_HANDOFF_URL } from '../config/roster.js';

const AGENT_MATCH_PATTERNS = AI_ROSTER.flatMap((seat) => {
  const keys = new Set([seat.id.toLowerCase(), ...seat.aliases.map((a) => a.toLowerCase())]);
  return [...keys].map((pattern) => ({ pattern, seatId: seat.id }));
}).sort((a, b) => b.pattern.length - a.pattern.length);

export function normalizeAgentId(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  const cleaned = rawText.replace(/`/g, '').trim().toLowerCase();
  if (!cleaned) return '';
  for (const { pattern, seatId } of AGENT_MATCH_PATTERNS) {
    if (cleaned.includes(pattern)) return seatId;
  }
  return '';
}

export function getNextHandoffNumber(entries) {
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

export function parseHandoffMarkdown(md) {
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

export function buildDispatchPrompt(seat, handoffState) {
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

export function formatHandoffMarkdown({
  entries,
  signer,
  nextAi,
  note,
  confirmedText = '',
  guessText = '',
  unverifiedText = '',
  bossText = '',
  now = new Date()
}) {
  const normalizeLines = (txt) =>
    String(txt || '')
      .split('\n')
      .map((l) => l.replace(/^-\s*/, '').trim())
      .filter(Boolean);

  const unverifiedLines = normalizeLines(unverifiedText);
  const invalidUnverified =
    unverifiedLines.length === 0 ||
    unverifiedLines.every((l) => /^(無|暫無|none|n\/a)$/i.test(l));

  if (invalidUnverified) {
    return {
      ok: false,
      error: '⚠️ 依交接鐵律 #2：「3. 我沒驗證的地方」為必填且不可填無'
    };
  }

  const nextNum = String(getNextHandoffNumber(entries)).padStart(3, '0');
  const pad = (n) => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const cleanNote = String(note || '').trim() || '請依職責接手下一棒';

  const toBullets = (txt, fallback) => {
    const lines = normalizeLines(txt);
    return lines.length ? lines.map((l) => `  - ${l}`).join('\n') : `  - ${fallback}`;
  };

  const markdown = `### [交接 #${nextNum}] ${ts} | 署名：${signer}
- **動作類型**：交接更新
- **下一棒點名**：\`${nextAi}\`（${cleanNote}）
- **1. 已確認完成（有憑據的事實／已落地的變更）**：
${toBullets(confirmedText, '已完成本棒次交辦事項')}
- **2. 還在猜（尚未證實的假設，下一棒請勿直接當成事實）**：
${toBullets(guessText, '暫無未驗證假設')}
- **3. 我沒驗證的地方（未測試的邊界情境，請品質長／下一棒重點檢查）**：
${unverifiedLines.map((l) => `  - ${l}`).join('\n')}
- **4. 需要老闆拍板（需人類裁決的選項；若無請填「暫無」）**：
${toBullets(bossText, '暫無')}`;

  return { ok: true, markdown };
}
