import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import VoiceButton from '../components/VoiceButton'
import './CreateProfile.scss'

const CreateProfile = () => {
  const navigate = useNavigate()
  const { createNewProfile } = useUser()
  const [name, setName] = useState('')
  const [selectedAvatar, setSelectedAvatar] = useState('👴')
  const [error, setError] = useState('')

  // 進入頁面時播放引導語音
  useEffect(() => {
    const timer = setTimeout(() => {
      speak('歡迎建立您的益智護照！請先輸入您的名字，再選擇一個喜歡的頭像。')
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const speak = (text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.7
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }

  const avatarOptions = [
    { emoji: '👴', label: '爺爺' },
    { emoji: '👵', label: '奶奶' },
    { emoji: '🧓', label: '長輩' },
    { emoji: '🧒', label: '小朋友' },
    { emoji: '👨', label: '先生' },
    { emoji: '👩', label: '女士' }
  ]

  const handleCreateProfile = async () => {
    if (!name.trim()) {
      setError('請輸入名字')
      return
    }

    try {
      await createNewProfile(name, selectedAvatar)
      navigate('/')
    } catch (err) {
      setError('建立護照失敗，請重試')
    }
  }

  const handleCancel = () => {
    navigate('/')
  }

  const handleNameChange = (e) => {
    setName(e.target.value)
    if (error) setError('')
  }

  return (
    <div className="create-profile">
      <div className="create-profile__container">
        <div className="create-profile__header">
          <span className="create-profile__icon">📋</span>
          <h1>建立益智護照</h1>
          <p className="create-profile__hint">填寫基本資料，開始您的訓練旅程</p>
        </div>

        <div className="create-profile__form">
          <div className="form-group">
            <label htmlFor="name" className="form-group__label">
              <span className="form-group__label-icon">✏️</span>
              請輸入你的名字
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={handleNameChange}
              placeholder="輸入名字..."
              className="form-group__input"
              maxLength="20"
            />
          </div>

          <div className="form-group">
            <label className="form-group__label">
              <span className="form-group__label-icon">😊</span>
              選擇頭像
            </label>
            <div className="avatar-grid">
              {avatarOptions.map((avatar) => (
                <button
                  key={avatar.emoji}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar.emoji)}
                  className={`avatar-btn ${
                    selectedAvatar === avatar.emoji ? 'avatar-btn--selected' : ''
                  }`}
                >
                  <span className="avatar-btn__emoji">{avatar.emoji}</span>
                  <span className="avatar-btn__label">{avatar.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && <div className="error-message">⚠️ {error}</div>}

          <div className="form-actions">
            <VoiceButton
              onClick={handleCreateProfile}
              variant="success"
              size="lg"
              emoji="✅"
              speakText="確認建立"
              autoSpeak={false}
            >
              建立護照
            </VoiceButton>
            <VoiceButton
              onClick={handleCancel}
              variant="secondary"
              size="lg"
              emoji="↩️"
              speakText="取消"
              autoSpeak={false}
            >
              取消
            </VoiceButton>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateProfile
