/* ==========================================================================
   TAIPEI 101 AI HUB — Bottom Sheet UI, Toast, Clipboard & Composer Helpers
   ========================================================================== */

import { AI_ROSTER, getBrandSvg } from '../config/roster.js';
import { buildDispatchPrompt, formatHandoffMarkdown } from '../handoff/parser.js';

export function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

let toastTimer = null;
export function showToast(text) {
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

export async function copyToClipboard(text, label) {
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

export function showWebGLFallback(stageEl, reason) {
  const box = document.createElement('div');
  box.className = 'webgl-fallback-banner';
  box.innerHTML = `
    <strong>🏙️ 3D 露台檢視模式暫時無法啟動</strong>
    <span>${escapeHtml(reason || '目前瀏覽器或裝置未啟用 WebGL')}</span>
    <span style="font-size:0.82rem;opacity:0.85;">下方交接本同步、派工指令與 5 格交接產生器皆可正常使用。</span>
  `;
  stageEl.appendChild(box);
}

export function renderBottomSheet({
  handoffState,
  simAgents,
  activeZoneFilter,
  selectedAgentId,
  onSelectAgent,
  onFocusAgent,
  onSendAgentToZone
}) {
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
      onSelectAgent(r.id);
      copyToClipboard(buildDispatchPrompt(r, handoffState), `${r.name} 派工指令`);
    });
    card.querySelector('[data-act="follow"]').addEventListener('click', () => {
      onSelectAgent(r.id);
      if (sim) onFocusAgent(sim);
    });
    card.querySelector('[data-act="meet"]').addEventListener('click', () => {
      onSelectAgent(r.id);
      onSendAgentToZone(r.id, 'meeting');
    });
    card.querySelector('[data-act="swim"]').addEventListener('click', () => {
      onSelectAgent(r.id);
      onSendAgentToZone(r.id, 'pool');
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

export function readComposerAndBuildMarkdown(handoffState) {
  const unverifiedEl = document.getElementById('f-c3');
  const result = formatHandoffMarkdown({
    entries: handoffState.entries,
    signer: document.getElementById('f-signer').value,
    nextAi: document.getElementById('f-next').value,
    note: document.getElementById('f-note').value,
    confirmedText: document.getElementById('f-c1').value,
    guessText: document.getElementById('f-c2').value,
    unverifiedText: unverifiedEl.value,
    bossText: document.getElementById('f-c4').value
  });

  if (!result.ok) {
    showToast(result.error);
    unverifiedEl.focus();
    return null;
  }
  return result.markdown;
}
