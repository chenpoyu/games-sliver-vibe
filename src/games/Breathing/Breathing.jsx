import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './Breathing.scss'

const Breathing = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [breathPhase, setBreathPhase] = useState('') // inhale, hold, exhale, rest
  const [cycleCount, setCycleCount] = useState(0)
  const [timer, setTimer] = useState(0)
  const TOTAL_CYCLES = 5
  const timerRef = useRef(null)
  const phaseRef = useRef('')

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到呼吸放鬆！跟著畫面的提示，慢慢吸氣、吐氣，讓身心放鬆。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const runCycle = useCallback((cycle) => {
    if (cycle > TOTAL_CYCLES) {
      finishExercise(TOTAL_CYCLES)
      return
    }
    const phases = [
      { name: 'inhale', label: '吸氣...', duration: 4, voice: '慢慢吸氣' },
      { name: 'hold', label: '屏住呼吸...', duration: 4, voice: '屏住呼吸' },
      { name: 'exhale', label: '慢慢吐氣...', duration: 6, voice: '慢慢吐氣' },
      { name: 'rest', label: '休息...', duration: 2, voice: '' },
    ]
    let phaseIdx = 0
    const nextPhase = () => {
      if (phaseIdx >= phases.length) {
        setCycleCount(cycle)
        runCycle(cycle + 1)
        return
      }
      const p = phases[phaseIdx]
      setBreathPhase(p.name)
      phaseRef.current = p.name
      setTimer(p.duration)
      if (p.voice) speak(p.voice)
      let remaining = p.duration
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        remaining--
        setTimer(remaining)
        if (remaining <= 0) {
          clearInterval(timerRef.current)
          phaseIdx++
          nextPhase()
        }
      }, 1000)
    }
    nextPhase()
  }, [speak])

  const startExercise = async () => {
    window.speechSynthesis?.cancel()
    setCycleCount(0)
    await logGameAction('breathing', '呼吸放鬆', 'start', {})
    setGamePhase('playing')
    speak('開始呼吸練習，跟著節奏來')
    setTimeout(() => runCycle(1), 2000)
  }

  const finishExercise = async (cycles) => {
    if (timerRef.current) clearInterval(timerRef.current)
    await logGameAction('breathing', '呼吸放鬆', 'complete', { cycles })
    setGamePhase('result')
    speak('呼吸練習完成！你做得很好，感覺是不是輕鬆多了？')
  }

  const getBreathLabel = () => {
    switch (breathPhase) {
      case 'inhale': return '🌬️ 吸氣...'
      case 'hold': return '⏸️ 屏住...'
      case 'exhale': return '💨 吐氣...'
      case 'rest': return '😌 休息...'
      default: return '準備中...'
    }
  }

  return (
    <GameWrapper gameName="呼吸放鬆" gameEmoji="🌬️" onBack={() => navigate('/')}>
      <div className="breathing-game" role="region" aria-label="呼吸放鬆練習區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🧘</div>
                <h2>呼吸放鬆</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🌬️</span><span className="intro-rule__text">跟著提示<strong>吸氣 4 秒</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">⏸️</span><span className="intro-rule__text"><strong>屏住 4 秒</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">💨</span><span className="intro-rule__text">慢慢<strong>吐氣 6 秒</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🔁</span><span className="intro-rule__text">共 {TOTAL_CYCLES} 個循環</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始練習" voiceText="開始練習" onClick={startExercise} size="large" variant="primary" ariaLabel="開始呼吸放鬆練習" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {Math.min(cycleCount + 1, TOTAL_CYCLES)} / {TOTAL_CYCLES} 循環</div>
              <div className={`breath-circle breath-circle--${breathPhase}`} role="img" aria-label={getBreathLabel()}>
                <div className="breath-circle__inner">
                  <span className="breath-circle__timer">{timer}</span>
                </div>
              </div>
              <h2 aria-live="assertive" style={{ marginTop: '1.5rem' }}>{getBreathLabel()}</h2>
              <p style={{ color: '#888', marginTop: '0.5rem' }}>
                {breathPhase === 'inhale' && '鼻子慢慢吸氣，感覺肚子鼓起來'}
                {breathPhase === 'hold' && '輕輕閉住，放鬆身體'}
                {breathPhase === 'exhale' && '嘴巴慢慢吐氣，身體放鬆'}
                {breathPhase === 'rest' && '自然呼吸，準備下一次'}
              </p>
            </div>
          </div>
        )}
        {gamePhase === 'result' && (
          <div className="game-phase game-phase--result game-phase--success">
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon" aria-hidden="true">🧘</div>
                <div className="result-score">完成 {TOTAL_CYCLES} 個呼吸循環</div>
                <div className="result-card__divider" />
                <div className="result-encouragement">太好了！持續練習可以幫助放鬆身心、改善睡眠品質喔！</div>
              </div>
              <div className="result-actions">
                <VoiceButton text="🔄 再練一次" voiceText="再練一次" onClick={() => { setCycleCount(0); setGamePhase('start') }} size="large" variant="primary" ariaLabel="再練一次" />
                <VoiceButton text="🏠 回首頁" voiceText="回首頁" onClick={() => navigate('/')} size="large" variant="secondary" ariaLabel="回首頁" />
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default Breathing
