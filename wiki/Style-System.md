# 🎨 樣式系統

SilverVibe 使用 SCSS 建立模組化的樣式系統，確保整體視覺一致性與長輩友善的介面設計。

---

## SCSS 架構

```
src/styles/
├── global.scss        # 全域基礎樣式（WCAG 無障礙、通用類別）
├── _variables.scss    # SCSS 變數（色彩、字體、間距、陰影）
├── _mixins.scss       # SCSS Mixin（佈局、按鈕、響應式、護照風格）
└── _animations.scss   # 動畫關鍵影格（淡入、彈跳、脈衝等）
```

---

## 設計規範

| 項目 | 規格 |
|------|------|
| 基礎字體大小 | 24px |
| 標題字體大小 | 36px ~ 64px |
| 按鈕最小尺寸 | 80 × 80px |
| 主色調 | `#003D5C`（深藍） |
| 輔色調 | `#2D5A3D`（墨綠） |
| 背景色 | `#FFFFFF` / `#F5F5F5`（米白） |
| 成功色 | `#4CAF50`（綠） |
| 錯誤色 | `#E57373`（溫和紅） |
| 圓角 | 8px ~ 30px |
| 色彩對比度 | ≥ 4.5:1（WCAG AA） |

---

## 主要 SCSS 變數 (`_variables.scss`)

```scss
// 色彩系統
$color-primary: #2C5F7C;       // 護照深藍
$color-secondary: #3A7D5C;     // 生機綠
$color-background: #FAF6F0;    // 暖米白
$color-success: #4CAF50;       // 成功綠
$color-error: #E57373;         // 溫和紅

// 字體大小
$font-size-base: 24px;
$font-size-lg: 36px;
$font-size-xl: 48px;
$font-size-xxl: 64px;

// 間距
$spacing-xs: 8px;
$spacing-sm: 16px;
$spacing-md: 24px;
$spacing-lg: 32px;
$spacing-xl: 48px;

// 按鈕尺寸
$btn-min-size: 80px;
```

---

## 常用 Mixin (`_mixins.scss`)

```scss
// 遊戲頁面容器
@include game-container;

// 護照風格卡片
@include passport-page;

// 主要按鈕
@include btn-primary;

// Flex 居中
@include flex-center;

// 響應式斷點
@include mobile { ... }     // ≤ 768px
@include tablet { ... }     // 769px ~ 1024px
@include desktop { ... }    // ≥ 1025px
```

---

## 響應式斷點

| 斷點 | 範圍 | 目標裝置 |
|------|------|----------|
| Mobile | ≤ 768px | 手機 |
| Tablet | 769px ~ 1024px | 平板電腦 |
| Desktop | ≥ 1025px | 桌面電腦 |

---

## 動畫系統 (`_animations.scss`)

| 動畫名稱 | 用途 |
|----------|------|
| `fade-in` | 元素淡入，帶向上位移 |
| `scale-in` | 元素縮放進入 |
| `bounce-in` | 元素彈跳進入 |
| `shake` | 錯誤回饋抖動 |
| `pulse` | 脈衝呼吸效果 |
| `spin` | 旋轉動畫 |
| `success-pop` | 成功彈出 |
| `error-shake` | 錯誤搖晃 |
| `float` | 漂浮懸停效果 |

> ⚠️ 所有動畫皆支援 `prefers-reduced-motion` 媒體查詢。當使用者系統設定為減少動態效果時，動畫將自動停用。

---

## 共用遊戲樣式 (`SharedGame.scss`)

> 📂 `src/games/shared/SharedGame.scss`

提供所有遊戲共用的基本樣式，包括：
- 遊戲容器佈局
- 分數/進度顯示區域
- 結果頁面（成功/失敗）
- 按鈕群組排列
- 提示區域

---

## 全域樣式 (`global.scss`)

### 無障礙基礎樣式

```scss
// 焦點指示器
*:focus-visible {
  outline: 4px solid $color-primary;
  outline-offset: 2px;
  box-shadow: 0 0 0 6px rgba($color-primary, 0.2);
}

// 減少動態效果
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

// 高對比模式
@media (prefers-contrast: high) {
  // 增強對比度的樣式覆蓋
}

// 螢幕閱讀器專用文字
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
```
