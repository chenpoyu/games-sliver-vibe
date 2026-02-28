import React, { useEffect, useRef } from 'react'
import './VoiceButton.scss'

/**
 * VoiceButton - 帶語音的大按鈕（WCAG 2.1 AA 無障礙）
 * 自動朗讀按鈕文字，適合長輩使用
 */
const VoiceButton = ({
  children,
  text,
  onClick,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  autoSpeak = true,
  speakText = null,
  voiceText = null,
  className = '',
  emoji = null,
  ariaLabel = null,
  role = 'button',
  ...props
}) => {
  // Support both children and text prop patterns
  const displayContent = children || text
  const resolvedSpeakText = speakText || voiceText
  const buttonRef = useRef(null)
  const hasSpoken = useRef(false)

  // 文字轉語音
  useEffect(() => {
    if (autoSpeak && !disabled && !hasSpoken.current) {
      resolvedSpeakText && speak(resolvedSpeakText)
      hasSpoken.current = true
    }
  }, [autoSpeak, disabled, resolvedSpeakText])

  const speak = (text) => {
    if (!window.speechSynthesis) return

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.7 // 語速較慢
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }

  const handleClick = (e) => {
    if (!disabled && onClick) {
      // 播放點擊音效
      playClickSound()
      onClick(e)
    }
  }

  // 支援 Enter 和 Space 鍵盤操作
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick(e)
    }
  }

  const playClickSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()

      osc.frequency.value = 440 // A4
      osc.type = 'sine'
      gain.gain.value = 0.1
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1)

      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.1)
    } catch (error) {
      // 瀏覽器可能不支援 Web Audio API
    }
  }

  const computedAriaLabel = ariaLabel || (typeof displayContent === 'string' ? displayContent : resolvedSpeakText || '')

  return (
    <button
      ref={buttonRef}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      className={`voice-button voice-button--${variant} voice-button--${size} ${className}`}
      aria-label={computedAriaLabel}
      aria-disabled={disabled}
      role={role}
      tabIndex={disabled ? -1 : 0}
      {...props}
    >
      {emoji && <span className="voice-button__emoji" aria-hidden="true">{emoji}</span>}
      <span className="voice-button__text">{displayContent}</span>
    </button>
  )
}

export default VoiceButton
