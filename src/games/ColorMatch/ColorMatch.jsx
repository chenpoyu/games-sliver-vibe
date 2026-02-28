import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './ColorMatch.scss'

const ColorMatch = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [targetColors, setTargetColors] = useState([])
  const [options, setOptions] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [countdown, setCountdown] = useState(5)
  const TOTAL_ROUNDS = 5

  const colorPool = useMemo(() => [
    { id: 'red', name: '紅色', hex: '#E74C3C', emoji: '🔴' },
    { id: 'blue', name: '藍色', hex: '#3498DB', emoji: '🔵' },
    { id: 'green', name: '綠色', hex: '#2ECC71', emoji: '🟢' },
    { id: 'yellow', name: '黃色', hex: '#F1C40F', emoji: '🟡' },
    { id: 'purple', name: '紫色', hex: '#9B59B6', emoji: '🟣' },
    { id: 'orange', name: '橘色', hex: '#E67E22', emoji: '🟠' },
    { id: 'brown', name: '棕色', hex: '#8B4513', emoji: '🟤' },
    { id: 'pink', name: '粉紅', hex: '#FF69B4', emoji: '💗' },
  ], [])

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到顏色配對遊戲！我會給你看幾個顏色，請記住它們，然後從選項中選出剛才看到的顏色。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const initRound = useCallback(() => {
    const count = Math.min(2 + round, 5)
    const shuffled = [...colorPool].sort(() => Math.random() - 0.5)
    const targets = shuffled.slice(0, count)
    const allOpts = [...shuffled].sort(() => Math.random() - 0.5)
    setTargetColors(targets)
    setOptions(allOpts)
    setSelectedColors([])
  }, [colorPool, round])

  const startMemorizing = async () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    initRound()
    await logGameAction('color-match', '顏色配對', 'start', { round })
    setGamePhase('memorizing')
    setCountdown(5)
  }

  useEffect(() => {
    if (gamePhase !== 'memorizing') return
    if (countdown <= 0) {
      setGamePhase('answering')
      speak('時間到！請選出剛才看到的顏色。')
      return
    }
    if (countdown === 5) {
      const names = targetColors.map(c => c.name).join('、')
      speak(`請記住：${names}`)
    }
    const timer = setTimeout(() => setCountdown(p => p - 1), 1000)
    return () => clearTimeout(timer)
  }, [gamePhase, countdown, targetColors, speak])

  const toggleColor = (color) => {
    setSelectedColors(prev => {
      if (prev.some(c => c.id === color.id)) return prev.filter(c => c.id !== color.id)
      return [...prev, color]
    })
  }

  const submitAnswer = async () => {
    const correctIds = new Set(targetColors.map(c => c.id))
    const selectedIds = new Set(selectedColors.map(c => c.id))
    let correct = 0
    selectedIds.forEach(id => { if (correctIds.has(id)) correct++ })
    const isAllCorrect = correct === targetColors.length && selectedColors.length === targetColors.length

    if (isAllCorrect) setScore(prev => prev + 1)
    await logGameAction('color-match', '顏色配對', 'answer', { round, correct: isAllCorrect })

    if (round < TOTAL_ROUNDS) {
      speak(isAllCorrect ? '答對了！進入下一關。' : `可惜，正確答案是${targetColors.map(c => c.name).join('、')}。`)
      setTimeout(() => {
        setRound(prev => prev + 1)
        setGamePhase('start')
      }, 1500)
    } else {
      const finalScore = score + (isAllCorrect ? 1 : 0)
      setGamePhase('result')
      setTimeout(() => speak(finalScore >= 4 ? `太棒了！全${TOTAL_ROUNDS}關答對了${finalScore}關！` : `答對了${finalScore}關，多練習會越來越好！`), 500)
    }
  }

  const restartGame = () => { window.speechSynthesis && window.speechSynthesis.cancel(); setGamePhase('start'); setRound(1); setScore(0) }
  const handleGoHome = () => { window.speechSynthesis && window.speechSynthesis.cancel(); navigate('/') }

  return (
    <GameWrapper gameId="color-match" gameName="顏色配對" gameEmoji="🎨" categoryLabel="記憶力訓練">
      <div className="color-match">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🎨</div>
                <h2>顏色配對</h2>
                <p className="round-badge">第 {round} / {TOTAL_ROUNDS} 關</p>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👀</span><div className="intro-rule__text"><strong>步驟一：</strong>記住出現的顏色</div></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🧠</span><div className="intro-rule__text"><strong>步驟二：</strong>5 秒後從選項中選出</div></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton onClick={startMemorizing} variant="primary" size="lg" emoji="👆" autoSpeak={false} ariaLabel="開始記憶顏色">準備好了，開始！</VoiceButton>
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'memorizing' && (
          <div className="game-phase game-phase--memorizing">
            <div className="phase-content">
              <h2>記住這些顏色！</h2>
              <div className="countdown-display" aria-live="polite"><div className="countdown-display__number">{countdown}</div><div className="countdown-display__text">秒後消失</div></div>
              <div className="color-display" role="list" aria-label="要記住的顏色">
                {targetColors.map(c => (<div key={c.id} className="color-card" role="listitem" style={{ backgroundColor: c.hex }}><span className="color-card__name">{c.name}</span></div>))}
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'answering' && (
          <div className="game-phase game-phase--answering">
            <div className="phase-content">
              <h2>選出你剛才看到的顏色</h2>
              <p className="selected-count" aria-live="polite">已選擇 <strong>{selectedColors.length}</strong> / {targetColors.length} 個</p>
              <div className="color-options" role="list" aria-label="顏色選項">
                {options.map(c => {
                  const sel = selectedColors.some(s => s.id === c.id)
                  return (<button key={c.id} onClick={() => toggleColor(c)} className={`color-option ${sel ? 'color-option--selected' : ''}`} style={{ backgroundColor: c.hex }} aria-pressed={sel} aria-label={`${c.name}${sel ? '，已選擇' : ''}`} role="listitem"><span className="color-option__name">{c.name}</span>{sel && <span className="color-option__check" aria-hidden="true">✓</span>}</button>)
                })}
              </div>
              <div className="submit-area"><VoiceButton onClick={submitAnswer} variant="success" size="lg" emoji="✅" autoSpeak={false} ariaLabel="確認送出答案">確認送出</VoiceButton></div>
            </div>
          </div>
        )}
        {gamePhase === 'result' && (
          <div className="game-phase game-phase--result game-phase--success">
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon" aria-hidden="true">{score >= 4 ? '🏆' : '💪'}</div>
                <h2>{score >= 4 ? '太厲害了！' : '再接再厲！'}</h2>
                <p className="result-score">答對 {score} / {TOTAL_ROUNDS} 關</p>
              </div>
              <div className="result-actions">
                <VoiceButton onClick={restartGame} variant="primary" size="lg" emoji="🔄" autoSpeak={false}>再玩一次</VoiceButton>
                <VoiceButton onClick={handleGoHome} variant="secondary" size="lg" emoji="🏠" autoSpeak={false}>返回首頁</VoiceButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default ColorMatch
