import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'
import './ShapeMatch.scss'

const SHAPES = [
  { id: 'circle', name: '圓形', svg: '●', color: '#E74C3C' },
  { id: 'square', name: '正方形', svg: '■', color: '#3498DB' },
  { id: 'triangle', name: '三角形', svg: '▲', color: '#2ECC71' },
  { id: 'diamond', name: '菱形', svg: '◆', color: '#F1C40F' },
  { id: 'star', name: '星形', svg: '★', color: '#E67E22' },
  { id: 'heart', name: '愛心', svg: '♥', color: '#E91E63' },
]

const ShapeMatch = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [targetShape, setTargetShape] = useState(null)
  const [options, setOptions] = useState([])
  const [selected, setSelected] = useState(null)
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const TOTAL_ROUNDS = 6

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到形狀配對！我會顯示一個形狀，請從選項中找出一樣的。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const setupRound = useCallback(() => {
    const shuffled = [...SHAPES].sort(() => Math.random() - 0.5)
    const target = shuffled[0]
    const opts = shuffled.slice(0, 4).sort(() => Math.random() - 0.5)
    setTargetShape(target)
    setOptions(opts)
    setSelected(null)
  }, [])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    setRound(1); setScore(0)
    setupRound()
    await logGameAction('shape-match', '形狀配對', 'start', {})
    setGamePhase('playing')
    speak('找出跟上面一樣的形狀')
  }

  const handleSelect = (shape) => {
    if (selected) return
    setSelected(shape.id)
    const correct = shape.id === targetShape.id
    if (correct) {
      setScore(s => s + 1)
      speak(`答對了！是${shape.name}！`)
    } else {
      speak(`不對喔，正確答案是${targetShape.name}`)
    }
    setTimeout(() => {
      if (round < TOTAL_ROUNDS) {
        setRound(r => r + 1)
        setupRound()
        speak(`第 ${round + 1} 題`)
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2000)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('shape-match', '形狀配對', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="形狀配對" gameEmoji="🔷" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="形狀配對遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🔷</div>
                <h2>形狀配對</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👀</span><span className="intro-rule__text">看上方的<strong>目標形狀</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👆</span><span className="intro-rule__text">從下方選出<strong>相同形狀</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始形狀配對遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && targetShape && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 題</div>
              <h2>找出一樣的形狀</h2>
              <div className="shape-target" aria-label={`目標形狀：${targetShape.name}`}>
                <span style={{ fontSize: '5em', color: targetShape.color }}>{targetShape.svg}</span>
              </div>
              <div className="game-grid" role="group" aria-label="形狀選項">
                {options.map((shape) => (
                  <button key={shape.id}
                    className={`game-option-btn shape-btn ${selected === shape.id ? (shape.id === targetShape.id ? 'game-option-btn--correct' : 'game-option-btn--wrong') : ''} ${selected && shape.id === targetShape.id ? 'game-option-btn--correct' : ''}`}
                    onClick={() => handleSelect(shape)} disabled={!!selected}
                    aria-label={shape.name}>
                    <span style={{ fontSize: '3em', color: shape.color }}>{shape.svg}</span>
                    <span style={{ fontSize: '0.9em', marginTop: '0.3rem', display: 'block' }}>{shape.name}</span>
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '觀察力超棒！' : '做得很好！繼續加油！'}</div>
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

export default ShapeMatch
