# 🌿 SilverVibe — 銀髮族益智護照平台

> 專為 **70 歲以上長輩** 打造的純前端認知訓練遊戲平台  
> 極簡介面 · 語音輔助 · 無障礙操作 · 16 款多元遊戲

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite" alt="Vite 7" />
  <img src="https://img.shields.io/badge/SCSS-1.97-CC6699?logo=sass" alt="SCSS" />
  <img src="https://img.shields.io/badge/WCAG_2.1-AA-green" alt="WCAG 2.1 AA" />
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="MIT License" />
</p>

---

## ✨ 功能亮點

| 特性 | 說明 |
|------|------|
| 🏠 **純前端架構** | 無需後端伺服器，使用 `localStorage` 儲存資料，離線即可使用 |
| 👴 **長輩友善** | 大字體（24px+）、高對比度、慢速語音朗讀（0.7x） |
| 🎮 **16 款益智遊戲** | 涵蓋記憶力、注意力、邏輯、語言、手眼協調、身心調適等認知領域 |
| 📊 **隱形行為追蹤** | 自動記錄使用行為（反應時間、正確率等），預留 API 升級介面 |
| 📱 **響應式設計** | 手機、平板、桌面全裝置適配 |
| ♿ **無障礙合規** | 遵循 WCAG 2.1 AA 規範，焦點指示器、螢幕閱讀器支援、`prefers-reduced-motion` |
| 🛂 **護照風格 UI** | 溫暖的復健護照主題設計，每款遊戲如同一頁護照蓋章 |

---

## 🎮 遊戲清單（16 款）

### 🧠 記憶力
| 遊戲 | 說明 |
|------|------|
| 🛒 **超市採買清單** | 記憶 3 樣蔬果，5 秒後從 8 個選項中選出 |
| 🎨 **顏色配對** | 記憶顏色序列並正確重現 |
| 🃏 **翻牌記憶** | 翻開卡牌找出成對配對 |

### 👁️ 注意力
| 遊戲 | 說明 |
|------|------|
| 🔍 **大家來找碴** | 找出左右兩幅圖中的 3 處差異 |
| 🔷 **形狀配對** | 辨識與配對各種幾何形狀 |
| 🔔 **聲音配對** | 聆聽聲音並找出相同配對 |

### 🧩 邏輯力
| 遊戲 | 說明 |
|------|------|
| 🔢 **數字排排看** | 將數字按照由小到大排列 |
| 🏞️ **迷宮散步** | 引導角色走出迷宮 |

### 💬 語言能力
| 遊戲 | 說明 |
|------|------|
| 📚 **成語填字接龍** | 補全成語空白字，附提示系統 |
| 🔗 **詞語配對** | 找出語意相關的詞語配對 |

### 🖐️ 手眼協調
| 遊戲 | 說明 |
|------|------|
| 🎯 **反應力訓練** | 快速反應點擊正確目標（打地鼠） |
| 🥁 **節奏拍拍** | 跟著節奏正確點擊 |

### 📖 知識力 / 其他
| 遊戲 | 說明 |
|------|------|
| ❓ **每日常識問答** | 生活常識選擇題 |
| 🌸 **四季分類** | 將物品歸類到正確的季節 |
| 😊 **表情猜猜** | 辨識面部表情與情緒（社交認知） |
| 🌬️ **呼吸放鬆** | 引導式呼吸練習（身心調適） |

---

## 🛠️ 技術棧

| 技術 | 版本 | 用途 |
|------|------|------|
| **React** | 19.2 | UI 元件框架 |
| **React Router** | 7.13 | 客戶端路由管理 |
| **Vite** | 7.3 | 開發建構工具 |
| **SCSS (Sass)** | 1.97 | CSS 預處理器 |
| **Web Speech API** | — | 語音朗讀 (TTS)，語速 0.7 |
| **Web Audio API** | — | 互動音效（正弦波、方波） |
| **localStorage** | — | 本地資料持久化 |

---

## 📂 項目結構

```
src/
├── App.jsx                      # 應用程式入口、路由配置（Lazy Loading）
├── main.jsx                     # React DOM 掛載點
│
├── components/                  # 共用元件
│   ├── GameWrapper.jsx/.scss    # 遊戲包裝器（統一追蹤邏輯 + 護照頁頭）
│   └── VoiceButton.jsx/.scss    # 語音朗讀按鈕（TTS + 音效回饋）
│
├── contexts/                    # 全域狀態管理
│   └── UserContext.jsx          # 使用者狀態 Context（檔案、切換、行為紀錄）
│
├── services/                    # 資料服務層
│   └── dataService.js           # localStorage async 封裝（預留 API 遷移）
│
├── games/                       # 遊戲模組（16 款）
│   ├── Breathing/               # 🌬️ 呼吸放鬆
│   ├── CardFlip/                # 🃏 翻牌記憶
│   ├── ColorMatch/              # 🎨 顏色配對
│   ├── DailyQuiz/               # ❓ 每日常識問答
│   ├── EmotionRead/             # 😊 表情猜猜
│   ├── GroceryGame/             # 🛒 超市採買清單
│   ├── IdiomGame/               # 📚 成語填字接龍
│   ├── MazeWalk/                # 🏞️ 迷宮散步
│   ├── NumberSort/              # 🔢 數字排排看
│   ├── RhythmTap/               # 🥁 節奏拍拍
│   ├── SeasonSort/              # 🌸 四季分類
│   ├── ShapeMatch/              # 🔷 形狀配對
│   ├── SoundMatch/              # 🔔 聲音配對
│   ├── SpotDifference/          # 🔍 大家來找碴
│   ├── WhackMole/               # 🎯 反應力訓練
│   ├── WordPair/                # 🔗 詞語配對
│   └── shared/                  # 🎨 共用遊戲樣式
│       └── SharedGame.scss
│
├── pages/                       # 頁面
│   ├── Home.jsx/.scss           # 首頁（護照選擇 + 遊戲列表 + 每週計劃）
│   └── CreateProfile.jsx/.scss  # 建立使用者檔案頁
│
└── styles/                      # 全域樣式系統
    ├── global.scss              # 全域基礎樣式（WCAG 焦點指示器、高對比）
    ├── _variables.scss          # SCSS 變數（色彩、字體、間距、陰影）
    ├── _mixins.scss             # SCSS Mixin（佈局、按鈕、響應式、護照風格）
    └── _animations.scss         # 動畫關鍵影格（淡入、彈跳、脈衝等）
```

---

## 🚀 快速開始

### 前置需求

- **Node.js** ≥ 18
- **npm** ≥ 9

### 安裝與啟動

```bash
# 1. 安裝依賴
npm install

# 2. 開發模式（支援 HMR）
npm run dev

# 3. 生產構建
npm run build

# 4. 預覽構建結果
npm run preview
```

開發伺服器預設啟動於 `http://localhost:5173`。

---

## ♿ 長輩友善 / 無障礙設計規範

### 視覺設計
- 基礎字體 **24px**，標題 **36px ~ 64px**
- 配色使用深藍（`#2C5F7C`）、墨綠（`#3A7D5C`）、暖米白（`#FAF6F0`）
- 色彩對比度 ≥ **4.5:1**（WCAG AA）
- 按鈕最小尺寸 **80 × 80px**

### 操作設計
- 全部以「**點擊**」操作，無拖拽動作
- 大型、清晰的觸控目標
- 即時視覺回饋（成功 ✅ / 失敗 ❌）+ 溫暖音效

### 語音設計
- 整合 **Web Speech API**，題目與按鈕自動朗讀
- 語速 **0.7**（較慢），語言 `zh-TW`
- 低頻溫暖音效回饋（440Hz 正弦波 0.1s）

### 無障礙合規（WCAG 2.1 AA）
- `focus-visible` 焦點指示器（4px 外框 + 陰影）
- `prefers-reduced-motion` 減少動態效果
- `prefers-contrast: high` 高對比模式
- `aria-label`、`aria-live`、`role` 屬性完整標注
- `.sr-only` 螢幕閱讀器專用文字

---

## 📊 行為追蹤系統

所有遊戲行為會自動且隱形地記錄到 `localStorage`：

```json
{
  "userId": "user_1709123456789",
  "gameId": "grocery",
  "gameName": "超市採買清單",
  "action": "answer_submit",
  "details": {
    "correct": true,
    "selectedCount": 3,
    "reactionTime": 2500
  },
  "timestamp": "2026-02-28T09:05:30.000Z"
}
```

紀錄點包括：遊戲開始、每次點擊正確性、提示使用、完成時間等。  
未來遷移至後端 API 時，只需將 `dataService.js` 內部的 `localStorage` 操作替換為 HTTP 請求，上層程式碼無需修改。

---

## 🌐 瀏覽器相容性

| 瀏覽器 | 最低版本 |
|--------|---------|
| Chrome / Edge | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| iOS Safari | 14+ |

---

## 🔒 隱私政策

- ✅ **無需登入**，無需密碼或個人資料
- ✅ 所有資料**僅存於使用者本地端**，不進行任何網路傳輸
- ✅ 使用者可隨時清除 `localStorage` 資料

---

## 🧑‍💻 開發指南

### 新增遊戲

1. 在 `src/games/` 下新建資料夾（如 `MyGame/`）
2. 建立 `MyGame.jsx` 和 `MyGame.scss`
3. 使用 `GameWrapper` 元件包裝遊戲（自動處理追蹤邏輯）
4. 使用 `VoiceButton` 元件提供語音回饋按鈕
5. 透過 `UserContext` 的 `logGameAction()` 記錄行為
6. 在 `App.jsx` 中新增 lazy-load 路由
7. 在 `Home.jsx` 的 `games` 陣列中新增遊戲卡片資訊

### 樣式開發

使用 SCSS 變數和 Mixin 確保設計一致性：

```scss
// 主要變數
$color-primary: #2C5F7C;    // 護照深藍
$color-secondary: #3A7D5C;  // 生機綠
$font-size-base: 24px;      // 基礎字體

// 常用 Mixin
@include game-container;     // 遊戲頁面容器
@include passport-page;      // 護照風格卡片
@include btn-primary;        // 主要按鈕
@include flex-center;        // Flex 居中
@include mobile { ... }      // 響應式 ≤768px
```

---

## 📄 相關文件

- 📝 [產品需求文件 (PRD)](./docs/PRD.md)
- 📐 [系統分析設計書](./docs/SystemAnalysisDesign.md)

---

## 📜 許可證

[MIT License](./LICENSE)

---

> 🌿 **SilverVibe** — 讓每位長輩的每一天，都是認知健康的一天。
