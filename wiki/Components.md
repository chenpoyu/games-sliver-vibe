# 🧩 元件設計

SilverVibe 提供兩個核心共用元件，所有遊戲均使用這些元件確保一致的使用者體驗。

---

## VoiceButton 語音按鈕元件

> 📂 `src/components/VoiceButton.jsx`

### 職責

封裝 Web Speech API 的大型可點擊按鈕，自動朗讀文字，提供溫暖的音效回饋。

### Props

| 屬性 | 類型 | 預設值 | 說明 |
|------|------|--------|------|
| `children` | ReactNode | — | 按鈕內文字 |
| `onClick` | Function | — | 點擊回呼函式 |
| `variant` | String | `'primary'` | 樣式變體（`primary`、`secondary`、`success`、`warning`） |
| `size` | String | `'lg'` | 尺寸（`md`、`lg`） |
| `disabled` | Boolean | `false` | 是否停用 |
| `autoSpeak` | Boolean | `true` | 是否自動朗讀 |
| `speakText` | String | `null` | 自訂朗讀文字 |
| `emoji` | String | `null` | 前綴表情符號 |

### 使用範例

```jsx
import VoiceButton from '../components/VoiceButton'

// 基本使用
<VoiceButton onClick={handleStart} speakText="開始遊戲">
  🎮 開始遊戲
</VoiceButton>

// 成功按鈕
<VoiceButton variant="success" onClick={handleNext}>
  ✅ 下一題
</VoiceButton>

// 不自動朗讀
<VoiceButton autoSpeak={false} onClick={handleClick}>
  靜音按鈕
</VoiceButton>
```

### 內部行為

1. **語音朗讀**：元件掛載時，若 `autoSpeak=true` 且有 `speakText`，自動觸發 TTS 朗讀
2. **語音設定**：語言 `zh-TW`，語速 `0.7`
3. **音效回饋**：點擊時播放低頻溫暖音效（440Hz 正弦波，持續 0.1 秒）
4. **無障礙**：自動加上 `aria-label`，支援鍵盤操作

---

## GameWrapper 遊戲包裝器元件

> 📂 `src/components/GameWrapper.jsx`

### 職責

統一包裝所有遊戲，處理追蹤邏輯、計時與標頭顯示。確保每款遊戲的行為追蹤一致性。

### Props

| 屬性 | 類型 | 預設值 | 說明 |
|------|------|--------|------|
| `gameId` | String | — | 遊戲唯一識別碼 |
| `gameName` | String | — | 遊戲顯示名稱 |
| `onStartGame` | Function | — | 遊戲開始回呼 |
| `onEndGame` | Function | — | 遊戲結束回呼 |
| `showHeader` | Boolean | `true` | 是否顯示標頭 |
| `children` | ReactNode | — | 子元件（遊戲主體） |

### 使用範例

```jsx
import GameWrapper from '../components/GameWrapper'

function MyGame() {
  const handleGameEnd = (score) => {
    console.log('遊戲結束，分數：', score)
  }

  return (
    <GameWrapper
      gameId="my-game"
      gameName="我的遊戲"
      onEndGame={handleGameEnd}
    >
      {/* 遊戲內容 */}
    </GameWrapper>
  )
}
```

### 內部行為

1. **自動追蹤**：掛載時自動呼叫 `logGameAction()` 記錄遊戲開始事件
2. **計時功能**：自動計算遊戲持續時間（秒）
3. **子元件注入**：透過 `React.cloneElement` 向子元件注入 `onGameEnd` 回呼
4. **標頭顯示**：顯示遊戲名稱與當前玩家姓名
5. **返回按鈕**：提供返回首頁的導航按鈕

---

## UserContext 使用者狀態管理

> 📂 `src/contexts/UserContext.jsx`

### 職責

使用 React Context API 管理全域使用者狀態，包含使用者檔案的 CRUD 操作與遊戲行為日誌記錄。

### 提供的狀態與方法

| 名稱 | 類型 | 說明 |
|------|------|------|
| `profiles` | `Profile[]` | 所有使用者檔案列表 |
| `activeProfile` | `Profile \| null` | 當前活躍使用者 |
| `loading` | `boolean` | 資料載入狀態 |
| `createNewProfile(name, avatar)` | `async Function` | 建立新使用者檔案 |
| `switchProfile(profileId)` | `Function` | 切換當前使用者 |
| `removeProfile(profileId)` | `async Function` | 刪除使用者檔案 |
| `logGameAction(gameId, gameName, action, details)` | `async Function` | 記錄遊戲行為日誌 |

### 使用範例

```jsx
import { useUser } from '../contexts/UserContext'

function MyComponent() {
  const { activeProfile, logGameAction } = useUser()

  const handleCorrectAnswer = () => {
    logGameAction('my-game', '我的遊戲', 'answer_submit', {
      correct: true,
      reactionTime: 2500
    })
  }

  return (
    <div>
      <p>玩家：{activeProfile?.name}</p>
    </div>
  )
}
```

### Profile 資料結構

```json
{
  "id": "user_1709123456789",
  "name": "王爺爺",
  "avatar": "👴",
  "createdAt": "2026-02-28T08:00:00.000Z",
  "gameProgress": {
    "grocery": {
      "lastPlayedAt": "2026-02-28T09:00:00.000Z",
      "highScore": 3,
      "totalPlays": 5
    }
  }
}
```
