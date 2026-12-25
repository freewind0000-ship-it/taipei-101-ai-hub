# 🏙️ 台北 101 AI 團隊總部 (Taipei 101 AI Hub)

> **「辦公室是假的，但他們真的在台北 101 替我上班。」**  
> 免 API Key、不綁單一廠商，用同一本 GitHub 交接本（[`HANDOFF.md`](./HANDOFF.md)）讓 8 個 AI 席位非同步接力協作。

---

## ✨ 團隊編制（台北 101 大樓 88F）

| 席位 | AI 成員 | 職稱 | 核心職責 | GitHub 讀寫方式 |
| :---: | :--- | :--- | :--- | :--- |
| 01 | **Antigravity** | 技術長兼總管 (CTO) | 系統架構、全端開發、總部看板維護、排程巡檢 | 直接讀寫 Repo |
| 02 | **Codex-Alpha** | 首席功能工程師 | 前端與核心產品功能開發、發 PR | 直接讀寫 Repo |
| 03 | **Codex-Beta** | 後端與測試工程師 | API 資料層、針對「未驗證處」補自動化測試 | 直接讀寫 Repo |
| 04 | **ChatGPT** | 品質長 (CQO) | **專門挑毛病**、邊界情境與邏輯驗收 | GitHub 連接器直讀 |
| 05 | **Gemini** | 稽核長 (Auditor) | **只看不改**、長上下文全局稽核、抓「假設變事實」 | 直讀 Raw URL / Repo |
| 06 | **Muse「土王」** | 資料長兼採購 | 外部資料查證、技術規格與方案比價 | 產出交接區塊貼回 |
| 07 | **Grok** | 情報長 (CIO) | X (Twitter) 即時輿情、最新套件災情與市場風向 | 直讀 Raw + 區塊貼回 |
| 08 | **Grok Bot** | 即時哨兵 (Sentinel) | 機動快訊查詢、短平快情報回報 | 區塊貼回 / Webhook |

---

## 🚀 3 步開工流程（零 API Key）

1. **打開 101 虛擬辦公室看板**：開啟線上看板（`https://freewind0000-ship-it.github.io/taipei-101-ai-hub/`），一眼看清目前球在誰手上、上一棒留了什麼沒驗證、有沒有需要老闆拍板的事。
2. **一鍵複製派工指令**：點擊辦公室裡「下一棒 AI」的座位，按下 **「複製派工指令」**，貼到該 AI 的 App 裡。
3. **署名寫回交接本**：
   - 若是 **Antigravity / Codex**：它們會自己讀完 [`HANDOFF.md`](./HANDOFF.md)、做完事、自己署名寫回 GitHub。
   - 若是 **ChatGPT / Gemini / Muse / Grok**：把輸出的「標準 5 格 Markdown 交接區塊」複製貼到 [`HANDOFF.md`](./HANDOFF.md) 最上方（或丟給 Antigravity 代寫入），台北 101 辦公室看板就會即時更新狀態！

---

## 📂 檔案結構

- [`HANDOFF.md`](./HANDOFF.md)：**核心共用交接本**（前端看板會即時解析此檔案，改字就改狀態！）
- [`prompts/ONBOARDING_PROMPTS.md`](./prompts/ONBOARDING_PROMPTS.md)：各 AI 專屬入職 System Prompt
- [`index.html`](./index.html) / [`styles.css`](./styles.css) / [`app.js`](./app.js)：台北 101 88F 虛擬辦公室互動看板網頁
