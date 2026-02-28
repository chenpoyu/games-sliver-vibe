# 🛣️ 路由設計

SilverVibe 使用 **React Router v7.13** 實現客戶端路由，所有遊戲元件均使用 **Lazy Loading** 動態載入以優化效能。

---

## 路由表

| 路徑 | 元件 | 載入方式 | 說明 |
|------|------|----------|------|
| `/` | `Home` | 直接引入 | 首頁（檔案選擇 / 遊戲列表 / 每週計劃） |
| `/create-profile` | `CreateProfile` | 直接引入 | 建立新使用者檔案 |
| `/games/grocery` | `GroceryGame` | Lazy | 🛒 超市採買清單 |
| `/games/spot-difference` | `SpotDifference` | Lazy | 🔍 大家來找碴 |
| `/games/whack-mole` | `WhackMole` | Lazy | 🎯 反應力訓練 |
| `/games/idiom` | `IdiomGame` | Lazy | 📚 成語填字接龍 |
| `/games/color-match` | `ColorMatch` | Lazy | 🎨 顏色配對 |
| `/games/number-sort` | `NumberSort` | Lazy | 🔢 數字排排看 |
| `/games/word-pair` | `WordPair` | Lazy | 🔗 詞語配對 |
| `/games/rhythm-tap` | `RhythmTap` | Lazy | 🥁 節奏拍拍 |
| `/games/daily-quiz` | `DailyQuiz` | Lazy | ❓ 每日常識問答 |
| `/games/card-flip` | `CardFlip` | Lazy | 🃏 翻牌記憶 |
| `/games/shape-match` | `ShapeMatch` | Lazy | 🔷 形狀配對 |
| `/games/breathing` | `Breathing` | Lazy | 🌬️ 呼吸放鬆 |
| `/games/maze-walk` | `MazeWalk` | Lazy | 🏞️ 迷宮散步 |
| `/games/emotion-read` | `EmotionRead` | Lazy | 😊 表情猜猜 |
| `/games/season-sort` | `SeasonSort` | Lazy | 🌸 四季分類 |
| `/games/sound-match` | `SoundMatch` | Lazy | 🔔 聲音配對 |

---

## Lazy Loading 實作

### 遊戲元件動態載入

```jsx
import React, { lazy, Suspense } from 'react'

// 所有遊戲元件使用 React.lazy() 動態載入
const GroceryGame = lazy(() => import('./games/GroceryGame/GroceryGame'))
const SpotDifference = lazy(() => import('./games/SpotDifference/SpotDifference'))
const WhackMole = lazy(() => import('./games/WhackMole/WhackMole'))
// ... 其餘 13 款遊戲
```

### 載入中狀態

```jsx
const Loading = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
    fontSize: '1.5rem',
    color: '#8B7355'
  }}>
    <span role="status" aria-live="polite">⏳ 載入中...</span>
  </div>
)
```

### Suspense 包裝

```jsx
<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/create-profile" element={<CreateProfile />} />
    <Route path="/games/grocery" element={<GroceryGame />} />
    {/* ... 其餘路由 */}
  </Routes>
</Suspense>
```

---

## 路由結構

```
App.jsx (BrowserRouter)
└── UserProvider (Context Provider)
    └── Suspense (Loading fallback)
        └── Routes
            ├── / → Home（直接載入）
            ├── /create-profile → CreateProfile（直接載入）
            └── /games/* → 各遊戲元件（Lazy Loading）
```

---

## 頁面流程

```
首頁 (/)
  │
  ├── 無使用者 → 建立檔案 (/create-profile) → 返回首頁
  │
  └── 有使用者 → 選擇遊戲
        │
        ├── /games/grocery
        ├── /games/spot-difference
        ├── /games/whack-mole
        ├── ... (16 款遊戲)
        │
        └── 遊戲結束 → 返回首頁 (/) 或重新開始
```

---

## 首頁狀態切換

| 狀態 | 條件 | 顯示內容 |
|------|------|----------|
| 檔案選擇 | 有已建立的檔案 | 大頭像按鈕列表 + 新建檔案按鈕 |
| 空白狀態 | 無任何檔案 | 歡迎訊息 + 建立檔案按鈕 |
| 遊戲列表 | 已選擇使用者 | 16 款遊戲卡片 + 每週復健計劃 + 切換檔案按鈕 |
