import React, { createContext, useContext, useState, useEffect } from 'react'
import * as dataService from '../services/dataService'

const UserContext = createContext()

export const UserProvider = ({ children }) => {
  const [profiles, setProfiles] = useState([])
  const [activeProfile, setActiveProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // 載入使用者檔案
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const loadedProfiles = await dataService.getProfiles()
        setProfiles(loadedProfiles)
        setLoading(false)
      } catch (error) {
        console.error('載入使用者檔案失敗:', error)
        setLoading(false)
      }
    }
    loadProfiles()
  }, [])

  // 建立新使用者
  const createNewProfile = async (name, avatar) => {
    try {
      const newProfile = await dataService.createProfile(name, avatar)
      setProfiles([...profiles, newProfile])
      setActiveProfile(newProfile)
      return newProfile
    } catch (error) {
      console.error('建立使用者檔案失敗:', error)
      throw error
    }
  }

  // 切換使用者
  const switchProfile = (profileId) => {
    const profile = profiles.find((p) => p.id === profileId)
    if (profile) {
      setActiveProfile(profile)
    }
  }

  // 刪除使用者
  const removeProfile = async (profileId) => {
    try {
      await dataService.deleteProfile(profileId)
      setProfiles(profiles.filter((p) => p.id !== profileId))
      if (activeProfile?.id === profileId) {
        setActiveProfile(null)
      }
    } catch (error) {
      console.error('刪除使用者檔案失敗:', error)
      throw error
    }
  }

  // 儲存遊戲日誌
  const logGameAction = async (gameId, gameName, action, details = {}) => {
    if (!activeProfile) return
    try {
      await dataService.saveLog(activeProfile.id, gameId, gameName, action, details)
    } catch (error) {
      console.error('儲存遊戲日誌失敗:', error)
    }
  }

  const value = {
    profiles,
    activeProfile,
    loading,
    createNewProfile,
    switchProfile,
    removeProfile,
    logGameAction
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within UserProvider')
  }
  return context
}
