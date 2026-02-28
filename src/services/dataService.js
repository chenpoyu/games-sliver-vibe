/**
 * dataService.js - 資料服務層
 * 負責與 localStorage 交互，所有方法都是非同步的，便於未來遷移至 API
 */

const STORAGE_KEY = 'silvervibe_data'
const LOGS_KEY = 'silvervibe_logs'

// 初始化資料結構
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        profiles: [],
        gameProgress: {}
      })
    )
  }
  if (!localStorage.getItem(LOGS_KEY)) {
    localStorage.setItem(LOGS_KEY, JSON.stringify([]))
  }
}

// 取得所有使用者檔案
export const getProfiles = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      initializeStorage()
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      resolve(data.profiles || [])
    }, 0)
  })
}

// 建立新使用者檔案
export const createProfile = async (name, avatar) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      initializeStorage()
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      const newProfile = {
        id: `user_${Date.now()}`,
        name,
        avatar,
        createdAt: new Date().toISOString(),
        gameProgress: {}
      }
      data.profiles.push(newProfile)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      resolve(newProfile)
    }, 0)
  })
}

// 刪除使用者檔案
export const deleteProfile = async (profileId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      initializeStorage()
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      data.profiles = data.profiles.filter((p) => p.id !== profileId)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      resolve(true)
    }, 0)
  })
}

// 儲存遊戲日誌（追蹤使用者行為）
export const saveLog = async (userId, gameId, gameName, action, details = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const logs = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]')
      const logEntry = {
        id: `log_${Date.now()}`,
        userId,
        gameId,
        gameName,
        action,
        details,
        timestamp: new Date().toISOString(),
        reactionTime: details.reactionTime || 0
      }
      logs.push(logEntry)
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
      resolve(logEntry)
    }, 0)
  })
}

// 取得使用者的遊戲日誌
export const getUserLogs = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const logs = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]')
      const userLogs = logs.filter((log) => log.userId === userId)
      resolve(userLogs)
    }, 0)
  })
}

// 更新遊戲進度
export const updateGameProgress = async (userId, gameId, progress) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      initializeStorage()
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      const profile = data.profiles.find((p) => p.id === userId)
      if (profile) {
        if (!profile.gameProgress) {
          profile.gameProgress = {}
        }
        profile.gameProgress[gameId] = {
          ...profile.gameProgress[gameId],
          ...progress,
          lastPlayedAt: new Date().toISOString()
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      }
      resolve(progress)
    }, 0)
  })
}

// 取得遊戲進度
export const getGameProgress = async (userId, gameId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      initializeStorage()
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      const profile = data.profiles.find((p) => p.id === userId)
      if (profile && profile.gameProgress && profile.gameProgress[gameId]) {
        resolve(profile.gameProgress[gameId])
      } else {
        resolve(null)
      }
    }, 0)
  })
}

// 初始化
initializeStorage()
