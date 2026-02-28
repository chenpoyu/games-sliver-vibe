# 🧑‍💻 開發指南

本頁提供 SilverVibe 的開發規範，包含新增遊戲、樣式開發與程式碼慣例。

---

## 新增遊戲

新增一款遊戲需要完成以下 7 個步驟：

### 步驟 1：建立遊戲資料夾

在 `src/games/` 下新建資料夾：

```
src/games/MyGame/
├── MyGame.jsx
└── MyGame.scss
```

### 步驟 2：使用 GameWrapper 包裝

```jsx
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import { useUser } from '../../contexts/UserContext'
import '../../games/shared/SharedGame.scss'
import './MyGame.scss'

function MyGame() {
  const { logGameAction } = useUser()

  return (
    <GameWrapper gameId="my-game" gameName="我的遊戲">
      {/* 遊戲內容 */}
    </GameWrapper>
  )
}

export default MyGame
```

### 步驟 3：使用 VoiceButton 提供語音回饋

```jsx
<VoiceButton
  onClick={handleStart}
  speakText="開始遊戲"
>
  🎮 開始遊戲
</VoiceButton>
```

### 步驟 4：記錄行為日誌

```jsx
const { logGameAction } = useUser()

// 遊戲開始
logGameAction('my-game', '我的遊戲', 'start', {})

// 答對
logGameAction('my-game', '我的遊戲', 'answer_submit', {
  correct: true,
  reactionTime: 2000
})

// 遊戲完成
logGameAction('my-game', '我的遊戲', 'complete', {
  score: 5,
  duration: 30
})
```

### 步驟 5：在 App.jsx 新增 Lazy Loading 路由

```jsx
// 在 lazy import 區域加入
const MyGame = lazy(() => import('./games/MyGame/MyGame'))

// 在 Routes 中加入
<Route path="/games/my-game" element={<MyGame />} />
```

### 步驟 6：在 Home.jsx 新增遊戲卡片

在 `Home.jsx` 的 `games` 陣列中新增：

```javascript
{
  id: 'my-game',
  name: '我的遊戲',
  emoji: '🎮',
  category: '記憶力', // 依據認知領域分類
  path: '/games/my-game'
}
```

### 步驟 7：編寫遊戲專屬樣式

```scss
// MyGame.scss
@import '../../styles/variables';
@import '../../styles/mixins';

.my-game {
  @include game-container;

  &__title {
    font-size: $font-size-lg;
    color: $color-primary;
  }

  &__button {
    @include btn-primary;
    min-width: $btn-min-size;
    min-height: $btn-min-size;
  }
}
```

---

## 樣式開發規範

### 使用 SCSS 變數

始終使用 `_variables.scss` 中定義的變數，確保設計一致性：

```scss
@import '../../styles/variables';

.my-component {
  font-size: $font-size-base;     // 24px
  color: $color-primary;           // #2C5F7C
  padding: $spacing-md;            // 24px
  border-radius: $border-radius;   // 8px
}
```

### 使用 Mixin

```scss
@import '../../styles/mixins';

// 遊戲容器
@include game-container;

// 護照風格卡片
@include passport-page;

// 響應式
@include mobile {
  font-size: $font-size-base * 0.9;
}
```

### BEM 命名慣例

```scss
.game-name {           // Block
  &__element {         // Element
    &--modifier {      // Modifier
    }
  }
}
```

---

## 長輩友善設計規範

開發新功能時請遵循以下規範：

| 項目 | 規範 |
|------|------|
| 字體大小 | 最小 **24px** |
| 按鈕尺寸 | 最小 **80 × 80px** |
| 操作方式 | 僅使用**點擊**，禁止拖拽 |
| 色彩對比 | 對比度 ≥ **4.5:1** |
| 語音朗讀 | 語速 **0.7**，語言 `zh-TW` |
| 視覺回饋 | 成功/失敗需有**即時明確的視覺回饋** |
| 音效回饋 | 使用**溫暖低頻**音效 |

---

## 遊戲設計模式

所有遊戲應遵循統一的狀態機模式：

```
start → playing / memorizing → answering → result
```

### 結果頁面標準配置

- ✅ 成功：大型綠色勾號 + 上行音階
- ❌ 失敗：溫和紅色叉號 + 低音提示
- 🔄 重新開始按鈕
- 🏠 返回首頁按鈕

---

## 程式碼慣例

| 項目 | 慣例 |
|------|------|
| 元件命名 | PascalCase（如 `MyGame`） |
| 檔案命名 | PascalCase（如 `MyGame.jsx`） |
| CSS 類別 | kebab-case / BEM（如 `my-game__title`） |
| 資料方法 | camelCase + async（如 `async saveLog()`） |
| 遊戲 ID | kebab-case（如 `my-game`） |
| 路由路徑 | kebab-case（如 `/games/my-game`） |
