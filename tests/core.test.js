import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

import { getBrandSvg } from '../src/config/roster.js';
import {
  formatHandoffMarkdown,
  getNextHandoffNumber,
  normalizeAgentId,
  parseHandoffMarkdown
} from '../src/handoff/parser.js';
import { buildStaticWorld, createColorCache } from '../src/scene/world.js';
import {
  buildDynamicItems,
  createSimAgents,
  stepAgentAI
} from '../src/scene/characters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, '..');

// Load UMD/browser script webgl-engine.js in an isolated VM context
const engineCode = fs.readFileSync(path.join(repoRoot, 'webgl-engine.js'), 'utf8');
const sandbox = { window: {}, console };
sandbox.globalThis = sandbox;
vm.runInNewContext(engineCode, sandbox);
const engine = sandbox.window.DioramaEngine;

test('hexToVec3 handles 6-digit, 3-digit, missing hash, and invalid inputs safely', () => {
  assert.deepEqual(Array.from(engine.hexToVec3('#ff0080'), (v) => Number(v.toFixed(3))), [1, 0, 0.502]);
  assert.deepEqual(Array.from(engine.hexToVec3('#0f8'), (v) => Number(v.toFixed(3))), [0, 1, 0.533]);
  assert.deepEqual(Array.from(engine.hexToVec3('ffffff')), [1, 1, 1]);
  assert.deepEqual(Array.from(engine.hexToVec3('invalid')), [0.5, 0.5, 0.5]);
  assert.deepEqual(Array.from(engine.hexToVec3(null)), [0.5, 0.5, 0.5]);
});

test('Mat4.composeTRS and Mat4.multiply produce valid transforms', () => {
  const m = engine.Mat4.create();
  engine.Mat4.composeTRS(m, 3, 4, 5, 0, 0, 0, 2, 3, 4);
  assert.equal(m[0], 2);
  assert.equal(m[5], 3);
  assert.equal(m[10], 4);
  assert.equal(m[12], 3);
  assert.equal(m[13], 4);
  assert.equal(m[14], 5);

  const id = engine.Mat4.create();
  const out = engine.Mat4.create();
  engine.Mat4.multiply(out, id, m);
  const normZero = (arr) => Array.from(arr, (v) => (Object.is(v, -0) ? 0 : v));
  assert.deepEqual(normZero(out), normZero(m));
});

test('Geometry generators produce valid non-empty buffers with in-bounds indices', () => {
  const primitives = [
    engine.Geometry.roundedBox(1, 1, 1, 0.16, 4),
    engine.Geometry.sphere(0.5, 0.5, 0.5, 10, 14),
    engine.Geometry.capsule(0.32, 0.46, 6, 12),
    engine.Geometry.cylinder(0.5, 0.5, 1, 16),
    engine.Geometry.torus(0.42, 0.15, 16, 8),
    engine.Geometry.bambooTier(0.86, 1.0, 1.0, 0.09)
  ];

  for (const g of primitives) {
    assert.ok(g.verts.length > 0 && g.verts.length % 6 === 0);
    assert.ok(g.indices.length > 0 && g.indices.length % 3 === 0);
    const vertCount = g.verts.length / 6;
    for (let i = 0; i < g.indices.length; i++) {
      assert.ok(g.indices[i] < vertCount, `Index ${g.indices[i]} out of bounds (${vertCount})`);
    }
  }
});

test('normalizeAgentId prefers longer specific names over shorter prefixes', () => {
  assert.equal(normalizeAgentId('`Grok Bot`（即時哨兵）'), 'Grok Bot');
  assert.equal(normalizeAgentId('Grok（情報長）'), 'Grok');
  assert.equal(normalizeAgentId('Codex-Beta（後端與測試）'), 'Codex-Beta');
  assert.equal(normalizeAgentId('Codex-Alpha'), 'Codex-Alpha');
  assert.equal(normalizeAgentId('土王'), 'Muse');
  assert.equal(normalizeAgentId('未知角色'), '');
  assert.equal(normalizeAgentId(''), '');
});

test('parseHandoffMarkdown parses real HANDOFF.md and ignores fenced template blocks', () => {
  const md = fs.readFileSync(path.join(repoRoot, 'HANDOFF.md'), 'utf8');
  const parsed = parseHandoffMarkdown(md);
  assert.ok(parsed.entries.length >= 1);
  assert.ok(parsed.entries.every((e) => !e.header.includes('#編號')));
});

test('parseHandoffMarkdown stops section 4 before trailing headings/hr and avoids hardcoded fallbacks', () => {
  const sample = `
## 📌 目前專案全局狀態 (CURRENT_STATUS)
- **當前專案名稱**：測試專案
- **目前負責棒次**：
- **上一棒完成者**：
- **全局狀態**：\`進行中\`
- **最後更新時間**：2026-12-30 09:00

## 🗂️ 交接歷史紀錄

### [交接 #012] 2026-12-30 09:00 | 署名：未知人員
- **動作類型**：實作完成
- **下一棒點名**：待指派
- **1. 已確認完成**：
  - 完成 A
- **2. 還在猜**：
  - 假設 B
- **3. 我沒驗證的地方**：
  - 尚未測 C
- **4. 需要老闆拍板**：
  - 暫無

---

## 附註
- 這不應該被吞進第 4 格
`;

  const parsed = parseHandoffMarkdown(sample);
  assert.equal(parsed.currentBaton, '');
  assert.equal(parsed.lastSigner, '');
  assert.equal(parsed.currentBatonRaw, '待指派');
  assert.deepEqual(parsed.entries[0].boss, ['暫無']);
});

test('getNextHandoffNumber computes max(#id) + 1 even after archiving older entries', () => {
  const entries = [
    { header: '[交接 #205] 2026-12-30 09:00 | 署名：Antigravity' },
    { header: '[交接 #204] 2026-12-29 18:00 | 署名：ChatGPT' }
  ];
  assert.equal(getNextHandoffNumber(entries), 206);
  assert.equal(getNextHandoffNumber([]), 1);
});

test('formatHandoffMarkdown enforces rule #2 (unverified section required and not "無")', () => {
  const bad1 = formatHandoffMarkdown({
    entries: [{ header: '[交接 #005]' }],
    signer: 'Antigravity',
    nextAi: 'ChatGPT',
    unverifiedText: ''
  });
  assert.equal(bad1.ok, false);

  const bad2 = formatHandoffMarkdown({
    entries: [{ header: '[交接 #005]' }],
    signer: 'Antigravity',
    nextAi: 'ChatGPT',
    unverifiedText: '無'
  });
  assert.equal(bad2.ok, false);

  const good = formatHandoffMarkdown({
    entries: [{ header: '[交接 #005]' }],
    signer: 'Antigravity（技術長）',
    nextAi: 'ChatGPT',
    note: '驗收模組化',
    confirmedText: '拆分完成',
    unverifiedText: '尚未在 iOS Safari 實測',
    now: new Date(2026, 11, 30, 10, 15)
  });
  assert.equal(good.ok, true);
  assert.match(good.markdown, /^### \[交接 #006\] 2026-12-30 10:15/);
  assert.match(good.markdown, /尚未在 iOS Safari 實測/);
});

test('parseHandoffMarkdown handles 250 historical entries quickly', () => {
  const chunks = [];
  for (let i = 250; i >= 1; i--) {
    const num = String(i).padStart(3, '0');
    chunks.push(`### [交接 #${num}] 2026-12-30 09:00 | 署名：Antigravity（技術長）
- **動作類型**：實作完成
- **下一棒點名**：\`ChatGPT\`（驗收）
- **1. 已確認完成**：
  - 項目 ${i}
- **2. 還在猜**：
  - 假設 ${i}
- **3. 我沒驗證的地方**：
  - 邊界 ${i}
- **4. 需要老闆拍板**：
  - 暫無`);
  }
  const bigMd = `## 📌 CURRENT_STATUS\n- **目前負責棒次**：\`ChatGPT\`\n\n${chunks.join('\n\n')}`;
  const t0 = performance.now();
  const parsed = parseHandoffMarkdown(bigMd);
  const elapsedMs = performance.now() - t0;

  assert.equal(parsed.entries.length, 250);
  assert.equal(getNextHandoffNumber(parsed.entries), 251);
  assert.ok(elapsedMs < 500, `Parsing 250 entries took too long: ${elapsedMs.toFixed(1)}ms`);
});

test('getBrandSvg generates unique linearGradient IDs for Gemini', () => {
  const svg1 = getBrandSvg('Gemini');
  const svg2 = getBrandSvg('Gemini');
  const id1 = svg1.match(/id="(gmG-\d+)"/)?.[1];
  const id2 = svg2.match(/id="(gmG-\d+)"/)?.[1];
  assert.ok(id1 && id2);
  assert.notEqual(id1, id2);
});

test('buildStaticWorld marks every item static with valid mesh and RGB colors', () => {
  const C = createColorCache(engine.hexToVec3);
  const items = buildStaticWorld(C);
  const validMeshes = new Set([
    'rbox', 'rboxSoft', 'panel', 'sphere', 'capsule',
    'cyl', 'cone', 'taperLeg', 'torus', 'thinRing', 'bambooTier', 'bambooBase'
  ]);
  assert.ok(items.length > 200);
  for (const it of items) {
    assert.equal(it.static, true);
    assert.ok(validMeshes.has(it.mesh), `Unexpected mesh name: ${it.mesh}`);
    assert.equal(it.rgb.length, 3);
  }
});

test('createSimAgents, stepAgentAI, and buildDynamicItems run cleanly with dtScale', () => {
  const C = createColorCache(engine.hexToVec3);
  const simAgents = createSimAgents();
  assert.equal(simAgents.length, 9);

  const beforeTimer = simAgents[0].nextMoveTimer;
  stepAgentAI(simAgents[0], 0, 2, { currentBaton: 'Antigravity' });
  assert.equal(simAgents[0].nextMoveTimer, beforeTimer - 2);

  const dyn = buildDynamicItems(1.5, 1, {
    simAgents,
    handoffState: { currentBaton: 'Antigravity', lastSigner: 'ChatGPT' },
    C
  });
  assert.ok(dyn.length > 100);
});
