import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'

const NumberSort = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [numbers, setNumbers] = useState([])
  const [selected, setSelected] = useState([])
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState('')
  const TOTAL_ROUNDS = 5

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到數字排排看！請把出現的數字，按照由小到大的順序排好。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const generateNumbers = useCallback(() => {
    const count = Math.min(3 + round, 7)
    const nums = new Set()
    while (nums.size < count) nums.add(Math.floor(Math.random() * 99) + 1)
    return [...nums].sort(() => Math.random() - 0.5)
  }, [round])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const nums = generateNumbers()
    setNumbers(nums)
    setSelected([])
    setFeedback('')
    await logGameAction('number-sort', '數字排排看', 'start', { round })
    setGamePhase('playing')
    speak(`第 ${round} 題，請把這些數字由小到大排好`)
  }

  const selectNumber = (num) => {
    if (selected.includes(num)) return
    const sorted = [...numbers].sort((a, b) => a - b)
    const nextIndex = selected.length
    if (num === sorted[nextIndex]) {
      const newSelected = [...selected, num]
      setSelected(newSelected)
      if (newSelected.length === numbers.length) {
        setScore(s => s + 1)
        setFeedback('✅ 正確！排列完成！')
        speak('太棒了！排列正確！')
        setTimeout(() => {
          if (round < TOTAL_ROUNDS) {
            setRound(r => r + 1)
            const nums = generateNumbers()
            setNumbers(nums)
            setSelected([])
            setFeedback('')
            speak(`第 ${round + 1} 題`)
          } else {
            finishGame()
          }
        }, 1500)
      }
    } else {
      setFeedback('❌ 順序不對，再想想看！')
      speak('這個順序不對喔，再想想看')
    }
  }

  const finishGame = async () => {
    const finalScore = score + 1
    await logGameAction('number-sort', '數字排排看', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題，共 ${TOTAL_ROUNDS} 題`)
  }

  return (
    <GameWrapper gameName="數字排排看" gameEmoji="🔢" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="數字排排看遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🔢</div>
                <h2>數字排排看</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">📌</span><span className="intro-rule__text">畫面會出現一組<strong>亂序數字</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🔢</span><span className="intro-rule__text">請按照<strong>由小到大</strong>的順序點選</span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題，加油！</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始數字排排看遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 題</div>
              <h2>請由小到大點選數字</h2>
              <div className="game-stats-bar">
                <div>已選：<span>{selected.join(' → ')}</span></div>
              </div>
              <div className="game-grid" role="group" aria-label="數字選項">
                {numbers.map(num => (
                  <button key={num} className={`game-option-btn ${selected.includes(num) ? 'game-option-btn--selected' : ''}`}
                    onClick={() => selectNumber(num)} disabled={selected.includes(num)}
                    aria-label={`數字 ${num}`} aria-pressed={selected.includes(num)}>
                    <span style={{ fontSize: '1.8em', fontWeight: 'bold' }}>{num}</span>
                  </button>
                ))}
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '太厲害了！邏輯能力超強！' : '做得很好，繼續加油！'}</div>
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

export default NumberSort
