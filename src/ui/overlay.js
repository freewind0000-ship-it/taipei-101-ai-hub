/* ==========================================================================
   TAIPEI 101 AI HUB — 2D Projected 3D Nameplates, Zone Orbs & AI Pins Overlay
   ========================================================================== */

import {
  BRAND_SVGS,
  STATIC_DESK_SIGNS,
  STATIC_ZONE_ORBS,
  getBrandSvg
} from '../config/roster.js';

export function createOverlayController({ overlayEl, getViewSize, onSelectAgent, onFocusPoint }) {
  const pinDomMap = new Map();
  const deskSignDomMap = new Map();

  function sync(renderer, simAgents, handoffState, selectedAgentId) {
    if (!renderer || !overlayEl) return;
    const { width: viewW, height: viewH } = getViewSize();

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
          if (ds.agentId) onSelectAgent(ds.agentId);
          onFocusPoint(ds.x, ds.z, 20);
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
          if (!ag.isBoss) onSelectAgent(ag.id);
          onFocusPoint(ag.x, ag.z, 18.5);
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

  return { sync };
}
