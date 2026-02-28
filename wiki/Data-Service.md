# 💾 資料服務層

> 📂 `src/services/dataService.js`

## 設計理念

所有資料存取操作封裝在 `dataService.js` 中，使用 `async/await` 非同步介面。目前內部操作 `localStorage`，未來遷移至後端 API 時，**僅需修改此檔案內部實作，上層程式碼無需任何修改**。

```
目前：  dataService.js → localStorage
未來：  dataService.js → axios → REST API → 資料庫
```

---

## API 方法

| 方法 | 參數 | 回傳值 | 說明 |
|------|------|--------|------|
| `getProfiles()` | — | `Profile[]` | 取得所有使用者檔案 |
| `createProfile(name, avatar)` | 名字、頭像 | `Profile` | 建立新使用者檔案 |
| `deleteProfile(profileId)` | 檔案 ID | `boolean` | 刪除使用者檔案 |
| `saveLog(userId, gameId, gameName, action, details)` | 五個參數 | `LogEntry` | 儲存行為日誌 |
| `getUserLogs(userId)` | 使用者 ID | `LogEntry[]` | 取得使用者所有日誌 |
| `updateGameProgress(userId, gameId, progress)` | 三個參數 | `Progress` | 更新遊戲進度 |
| `getGameProgress(userId, gameId)` | 使用者 ID、遊戲 ID | `Progress \| null` | 取得遊戲進度 |

---

## localStorage 鍵值設計

| 鍵名 | 用途 | 資料型態 |
|------|------|----------|
| `silvervibe_data` | 使用者檔案與遊戲進度 | JSON Object |
| `silvervibe_logs` | 行為追蹤日誌陣列 | JSON Array |

---

## 資料結構

### 使用者檔案 (`silvervibe_data`)

```json
{
  "profiles": [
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
  ],
  "gameProgress": {}
}
```

### 行為日誌 (`silvervibe_logs`)

```json
[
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
      "reactionTime": 0
    },
    "timestamp": "2026-02-28T09:05:30.000Z",
    "reactionTime": 0
  }
]
```

---

## 使用範例

### 讀取使用者檔案

```javascript
import { getProfiles } from '../services/dataService'

const profiles = await getProfiles()
console.log(profiles) // [{ id, name, avatar, ... }]
```

### 建立新使用者

```javascript
import { createProfile } from '../services/dataService'

const newProfile = await createProfile('王爺爺', '👴')
```

### 儲存行為日誌

```javascript
import { saveLog } from '../services/dataService'

await saveLog(
  'user_1709123456789',  // userId
  'grocery',              // gameId
  '超市採買清單',          // gameName
  'answer_submit',        // action
  {                       // details
    correct: true,
    reactionTime: 2500
  }
)
```

---

## 未來 API 遷移策略

遷移至後端 API 時的步驟：

1. 安裝 HTTP 客戶端套件（如 `axios`）
2. 將每個方法內部的 `localStorage` 操作替換為 HTTP 請求
3. 設定 API 基底 URL（如 `https://api.silvervibe.com`）
4. **上層程式碼完全不需修改**

```javascript
// 遷移前（localStorage）
export const getProfiles = async () => {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
  return data.profiles || []
}

// 遷移後（REST API）
export const getProfiles = async () => {
  const response = await axios.get('/api/profiles')
  return response.data
}
```
