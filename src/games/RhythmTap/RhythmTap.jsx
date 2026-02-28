import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'
import './RhythmTap.scss'

const RhythmTap = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [pattern, setPattern] = useState([])
  const [playerTaps, setPlayerTaps] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [isShowingPattern, setIsShowingPattern] = useState(false)
  const TOTAL_ROUNDS = 5
  const PADS = ['🔴', '🟢', '🔵', '🟡']
  const timerRef = useRef(null)

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到節奏拍拍！看我示範的節奏，然後照著拍。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [gamePhase, speak])

  const playSound = useCallback((idx) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.value = [262, 330, 392, 523][idx]
      osc.type = 'sine'
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
      osc.start(); osc.stop(ctx.currentTime + 0.3)
    } catch { /* audio not supported */ }
  }, [])

  const generatePattern = useCallback(() => {
    const len = Math.min(3 + round, 7)
    return Array.from({ length: len }, () => Math.floor(Math.random() * 4))
  }, [round])

  const showPattern = useCallback((pat) => {
    setIsShowingPattern(true)
    let i = 0
    const show = () => {
      if (i < pat.length) {
        setActiveIndex(pat[i])
        playSound(pat[i])
        timerRef.current = setTimeout(() => {
          setActiveIndex(-1)
          i++
          timerRef.current = setTimeout(show, 400)
        }, 600)
      } else {
        setIsShowingPattern(false)
        speak('輪到你了！請照著剛才的順序拍')
      }
    }
    timerRef.current = setTimeout(show, 800)
  }, [playSound, speak])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const pat = generatePattern()
    setPattern(pat)
    setPlayerTaps([])
    setFeedback('')
    setRound(1); setScore(0)
    await logGameAction('rhythm-tap', '節奏拍拍', 'start', {})
    setGamePhase('playing')
    speak('注意看示範！')
    showPattern(pat)
  }

  const nextRound = () => {
    const pat = generatePattern()
    setPattern(pat)
    setPlayerTaps([])
    setFeedback('')
    speak(`第 ${round + 1} 題，看好了！`)
    setRound(r => r + 1)
    showPattern(pat)
  }

  const handleTap = (padIdx) => {
    if (isShowingPattern) return
    playSound(padIdx)
    const newTaps = [...playerTaps, padIdx]
    setPlayerTaps(newTaps)
    const tapIndex = newTaps.length - 1
    if (padIdx !== pattern[tapIndex]) {
      setFeedback('❌ 順序錯了！')
      speak('順序錯了，沒關係')
      setTimeout(() => {
        if (round < TOTAL_ROUNDS) nextRound()
        else finishGame(score)
      }, 1500)
      return
    }
    if (newTaps.length === pattern.length) {
      setScore(s => s + 1)
      setFeedback('✅ 完美！')
      speak('太棒了！節奏完全正確！')
      setTimeout(() => {
        if (round < TOTAL_ROUNDS) nextRound()
        else finishGame(score + 1)
      }, 1500)
    }
  }

  const finishGame = async (finalScore) => {
    await logGameAction('rhythm-tap', '節奏拍拍', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="節奏拍拍" gameEmoji="🥁" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="節奏拍拍遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🥁</div>
                <h2>節奏拍拍</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👀</span><span className="intro-rule__text">先<strong>看示範</strong>的閃爍順序</span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👆</span><span className="intro-rule__text">再按照<strong>相同順序</strong>點擊</span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始節奏拍拍遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 題</div>
              <h2>{isShowingPattern ? '👀 看好順序...' : '👆 輪到你了！'}</h2>
              <div className="rhythm-pads" role="group" aria-label="節奏墊">
                {PADS.map((pad, i) => (
                  <button key={i}
                    className={`rhythm-pad ${activeIndex === i ? 'rhythm-pad--active' : ''}`}
                    onClick={() => handleTap(i)}
                    disabled={isShowingPattern}
                    aria-label={`節奏墊 ${i + 1}`}
                    style={{ fontSize: '3em' }}>
                    {pad}
                  </button>
                ))}
              </div>
              <div className="game-stats-bar">
                <div>進度：<span>{playerTaps.length} / {pattern.length}</span></div>
              </div>
              {feedback && <p aria-live="assertive" style={{ fontSize: '1.3em', marginTop: '1rem' }}>{feedback}</p>}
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '節奏感太棒了！' : '做得很好，繼續練習！'}</div>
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

export default RhythmTap
