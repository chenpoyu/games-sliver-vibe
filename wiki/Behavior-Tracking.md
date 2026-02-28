# 📊 行為追蹤系統

SilverVibe 的行為追蹤系統是**完全隱形**的 — 自動記錄長輩的遊戲行為，前端介面不呈現任何數據分析或報表，保持介面清爽。

---

## 設計原則

- 🔇 **隱形記錄**：使用者完全無感的背景追蹤
- 📝 **自動觸發**：遊戲行為自動記錄，無需手動操作
- 🔌 **預留介面**：使用 `async/await` 封裝，未來可直接遷移至後端 API
- 🚫 **無需呈現**：前端不展示任何追蹤數據

---

## 追蹤記錄點

每款遊戲在以下時機自動記錄行為：

| 時機 | 說明 |
|------|------|
| 🎬 遊戲開始 | 記錄遊戲啟動時間 |
| 🖱️ 每次點擊 | 記錄點擊是否正確、反應時間 |
| 💡 使用提示 | 記錄提示按鈕被點擊 |
| ✅ 遊戲完成 | 記錄完成時間、最終得分 |

---

## 行為日誌動作類型

| 動作 (action) | 說明 | 適用遊戲 |
|---------------|------|----------|
| `start` | 遊戲開始 | 全部 |
| `complete` | 遊戲完成 | 全部 |
| `memorize_start` | 開始記憶階段 | 超市採買、顏色配對、翻牌記憶 |
| `answer_submit` | 提交答案 | 超市採買、成語填字、常識問答、四季分類 |
| `spot_click` | 點擊找碴區域 | 大家來找碴 |
| `hint_used` | 使用提示 | 大家來找碴、成語填字 |
| `correct_hit` | 正確點擊 | 反應力訓練、節奏拍拍 |
| `wrong_hit` | 錯誤點擊 | 反應力訓練、節奏拍拍 |
| `card_flip` | 翻牌 | 翻牌記憶 |
| `match_found` | 配對成功 | 翻牌記憶、聲音配對、形狀配對、詞語配對 |
| `sort_attempt` | 排序嘗試 | 數字排排看、四季分類 |
| `maze_move` | 迷宮移動 | 迷宮散步 |
| `emotion_select` | 情緒選擇 | 表情猜猜 |
| `breath_cycle` | 呼吸循環 | 呼吸放鬆 |

---

## 日誌資料結構

每筆日誌記錄包含以下欄位：

```json
{
  "id": "log_1709123456789",
  "userId": "user_1709123456789",
  "gameId": "grocery",
  "gameName": "超市採買清單",
  "action": "answer_submit",
  "details": {
    "correct": true,
    "selectedCount": 3,
    "correctCount": 3,
    "duration": 25,
    "reactionTime": 2500
  },
  "timestamp": "2026-02-28T09:05:30.000Z",
  "reactionTime": 2500
}
```

### 欄位說明

| 欄位 | 類型 | 說明 |
|------|------|------|
| `id` | String | 日誌唯一 ID（`log_` + 時間戳） |
| `userId` | String | 使用者 ID |
| `gameId` | String | 遊戲識別碼 |
| `gameName` | String | 遊戲中文名稱 |
| `action` | String | 行為動作類型 |
| `details` | Object | 行為詳細資訊（依遊戲而異） |
| `timestamp` | String | ISO 8601 時間戳 |
| `reactionTime` | Number | 反應時間（毫秒） |

---

## 各遊戲追蹤重點

| 遊戲 | 追蹤重點 |
|------|----------|
| 🛒 超市採買 | 哪些物品最常被記錯、選取正確性 |
| 🔍 大家來找碴 | 找到第一個差異所需時間、是否使用提示 |
| 🎯 反應力訓練 | 誤擊率、反應速度、最終得分 |
| 📚 成語填字 | 提示使用次數、每題正確性 |
| 🎨 顏色配對 | 記憶準確率、重現錯誤次數 |
| 🃏 翻牌記憶 | 翻牌次數、配對成功率 |
| 🔢 數字排排看 | 排序嘗試次數、完成時間 |
| 🏞️ 迷宮散步 | 移動步數、走錯次數 |
| 🥁 節奏拍拍 | 節奏準確率、連續正確次數 |
| 🌸 四季分類 | 分類正確率 |
| 😊 表情猜猜 | 情緒辨識正確率 |
| 🌬️ 呼吸放鬆 | 完成循環次數 |

---

## 程式碼使用方式

### 透過 UserContext 記錄

```jsx
const { logGameAction } = useUser()

// 記錄遊戲開始
logGameAction('grocery', '超市採買清單', 'start', {})

// 記錄答案提交
logGameAction('grocery', '超市採買清單', 'answer_submit', {
  correct: true,
  selectedCount: 3,
  reactionTime: 2500
})

// 記錄遊戲完成
logGameAction('grocery', '超市採買清單', 'complete', {
  score: 3,
  duration: 30,
  accuracy: 100
})
```

### 透過 GameWrapper 自動記錄

`GameWrapper` 元件會自動記錄遊戲的 `start` 和 `complete` 事件，開發者只需關注遊戲特定的行為記錄。
