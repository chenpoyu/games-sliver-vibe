import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'
import './SoundMatch.scss'

const SOUNDS = [
  { id: 'dog', name: '狗叫', emoji: '🐶', freq: 400, type: 'sawtooth' },
  { id: 'cat', name: '貓叫', emoji: '🐱', freq: 600, type: 'sine' },
  { id: 'bird', name: '鳥叫', emoji: '🐦', freq: 1200, type: 'sine' },
  { id: 'bell', name: '鈴聲', emoji: '🔔', freq: 800, type: 'triangle' },
  { id: 'drum', name: '鼓聲', emoji: '🥁', freq: 150, type: 'square' },
  { id: 'horn', name: '喇叭', emoji: '📯', freq: 350, type: 'sawtooth' },
]

const SoundMatch = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [targetSound, setTargetSound] = useState(null)
  const [options, setOptions] = useState([])
  const [selected, setSelected] = useState(null)
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const TOTAL_ROUNDS = 5
  const audioCtxRef = useRef(null)

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到聽聲辨位！先聽一段聲音，再從選項中找出它是什麼。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const playTone = useCallback((sound) => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.value = sound.freq
      osc.type = sound.type
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.start(); osc.stop(ctx.currentTime + 0.5)
    } catch { /* audio not supported */ }
  }, [])

  const setupRound = useCallback(() => {
    const shuffled = [...SOUNDS].sort(() => Math.random() - 0.5)
    const target = shuffled[0]
    const opts = shuffled.slice(0, 4).sort(() => Math.random() - 0.5)
    setTargetSound(target)
    setOptions(opts)
    setSelected(null)
    return target
  }, [])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    setRound(1); setScore(0)
    const target = setupRound()
    await logGameAction('sound-match', '聽聲辨位', 'start', {})
    setGamePhase('playing')
    speak('聽好這個聲音')
    setTimeout(() => playTone(target), 1500)
  }

  const handleSelect = (sound) => {
    if (selected) return
    setSelected(sound.id)
    playTone(sound)
    const correct = sound.id === targetSound.id
    if (correct) {
      setScore(s => s + 1)
      speak(`答對了！是${sound.name}的聲音！`)
    } else {
      speak(`不對喔，正確答案是${targetSound.name}`)
    }
    setTimeout(() => {
      if (round < TOTAL_ROUNDS) {
        setRound(r => r + 1)
        const target = setupRound()
        speak('聽下一個聲音')
        setTimeout(() => playTone(target), 1500)
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2500)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('sound-match', '聽聲辨位', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="聽聲辨位" gameEmoji="🔊" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="聽聲辨位遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🔊</div>
                <h2>聽聲辨位</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👂</span><span className="intro-rule__text">先<strong>聽一段聲音</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🤔</span><span className="intro-rule__text">猜猜它是<strong>什麼聲音</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始聽聲辨位遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && targetSound && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 題</div>
              <h2>這是什麼聲音？</h2>
              <button className="replay-btn" onClick={() => playTone(targetSound)} aria-label="再聽一次聲音">
                🔊 再聽一次
              </button>
              <div className="game-grid" role="group" aria-label="聲音選項">
                {options.map((sound) => (
                  <button key={sound.id}
                    className={`game-option-btn sound-option ${selected === sound.id ? (sound.id === targetSound.id ? 'game-option-btn--correct' : 'game-option-btn--wrong') : ''} ${selected && sound.id === targetSound.id ? 'game-option-btn--correct' : ''}`}
                    onClick={() => handleSelect(sound)} disabled={!!selected}
                    aria-label={sound.name}>
                    <span style={{ fontSize: '2em' }} aria-hidden="true">{sound.emoji}</span>
                    <span style={{ fontSize: '1.1em', marginTop: '0.3rem', display: 'block' }}>{sound.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'result' && (
          <div className="game-phase game-phase--result">
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon" aria-hidden="true">{score >= TOTAL_ROUNDS - 1 ? '🏆' : '👍'}</div>
                <div className="result-score">答對 {score} / {TOTAL_ROUNDS} 題</div>
                <div className="result-card__divider" />
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '聽覺超靈敏！' : '做得很好！多聽多練！'}</div>
              </div>
              <div className="result-actions">
                <VoiceButton text="🔄 再玩一次" voiceText="再玩一次" onClick={() => { setRound(1); setScore(0); setGamePhase('start') }} size="large" variant="primary" ariaLabel="再玩一次" />
                <VoiceButton text="🏠 回首頁" voiceText="回首頁" onClick={() => navigate('/')} size="large" variant="secondary" ariaLabel="回首頁" />
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default SoundMatch
