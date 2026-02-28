# 🏗️ 系統架構

## 整體架構圖

```
┌──────────────────────────────────────────────────────────┐
│                      使用者介面層                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │   首頁   │ │ 建立檔案 │ │  遊戲頁  │ │  結果頁  │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │
├──────────────────────────────────────────────────────────┤
│                      共用元件層                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  VoiceButton │  │ GameWrapper  │  │ React Router │   │
│  └──────────────┘  └──────────────┘  └──────────────┘   │
├──────────────────────────────────────────────────────────┤
│                 遊戲模組層（16 款遊戲）                     │
│  記憶力 │ 注意力 │ 邏輯力 │ 語言 │ 手眼協調 │ 知識/其他    │
├──────────────────────────────────────────────────────────┤
│                      狀態管理層                           │
│               UserContext (React Context)                 │
├──────────────────────────────────────────────────────────┤
│                      資料服務層                           │
│            dataService.js (async/await API)               │
├──────────────────────────────────────────────────────────┤
│                      持久化層                             │
│                 localStorage (本地儲存)                    │
└──────────────────────────────────────────────────────────┘
```

---

## 技術堆疊

| 技術 | 版本 | 用途 |
|------|------|------|
| React | 19.2 | UI 元件框架 |
| React Router | 7.13 | 客戶端路由管理 |
| Vite | 7.3 | 開發建構工具 |
| SCSS | 1.97 | CSS 預處理器 |
| Web Speech API | — | 語音朗讀 (TTS) |
| Web Audio API | — | 互動音效 |
| localStorage | — | 本地資料持久化 |

---

## 目錄結構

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
│   └── UserContext.jsx          # 使用者狀態 Context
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
│
├── pages/                       # 頁面
│   ├── Home.jsx/.scss           # 首頁（護照選擇 + 遊戲列表）
│   └── CreateProfile.jsx/.scss  # 建立使用者檔案頁
│
└── styles/                      # 全域樣式系統
    ├── global.scss              # 全域基礎樣式
    ├── _variables.scss          # SCSS 變數
    ├── _mixins.scss             # SCSS Mixin
    └── _animations.scss         # 動畫關鍵影格
```

---

## 模組相依關係

```
App.jsx
  ├── UserContext (Provider)
  ├── Home (頁面)
  │   ├── VoiceButton
  │   └── UserContext (Consumer)
  ├── CreateProfile (頁面)
  │   ├── VoiceButton
  │   └── UserContext (Consumer)
  └── Games（16 款遊戲，皆為 Lazy Loading）
      ├── GameWrapper（遊戲包裝器）
      │   └── UserContext (Consumer)
      ├── VoiceButton（語音按鈕）
      ├── SharedGame.scss（共用遊戲樣式）
      └── UserContext (Consumer)

dataService.js ← UserContext ← GameWrapper / 各遊戲
```

---

## 系統特性

| 特性 | 說明 |
|------|------|
| **單頁應用 (SPA)** | 使用 React Router 實現客戶端路由 |
| **Lazy Loading** | 所有遊戲元件透過 `React.lazy()` 動態載入 |
| **純前端** | 不依賴任何後端伺服器，離線可用 |
| **無需登入** | 透過大圖示選擇身份，無密碼機制 |
| **隱形追蹤** | 自動記錄使用行為，前端不展示數據 |
| **非同步 API** | dataService 全面使用 `async/await`，方便未來遷移 |

---

## 效能目標

| 項目 | 目標 |
|------|------|
| 首次載入時間 | < 3 秒 |
| 頁面切換 | < 500ms |
| 動畫幀率 | ≥ 30 FPS |
| localStorage 讀寫 | < 50ms |
