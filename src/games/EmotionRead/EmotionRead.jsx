import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'

const EMOTION_DATA = [
  { emoji: '😊', name: '開心', options: ['開心', '難過', '生氣', '害怕'] },
  { emoji: '😢', name: '難過', options: ['開心', '難過', '驚訝', '無聊'] },
  { emoji: '😠', name: '生氣', options: ['害怕', '開心', '生氣', '難過'] },
  { emoji: '😨', name: '害怕', options: ['開心', '害怕', '生氣', '無聊'] },
  { emoji: '😲', name: '驚訝', options: ['難過', '無聊', '驚訝', '開心'] },
  { emoji: '😴', name: '想睡', options: ['想睡', '開心', '生氣', '難過'] },
  { emoji: '🥰', name: '喜愛', options: ['害怕', '喜愛', '生氣', '難過'] },
  { emoji: '😤', name: '不滿', options: ['開心', '難過', '不滿', '驚訝'] },
  { emoji: '🤔', name: '思考', options: ['思考', '害怕', '開心', '生氣'] },
  { emoji: '😌', name: '放鬆', options: ['難過', '生氣', '放鬆', '驚訝'] },
  { emoji: '🤗', name: '溫暖', options: ['溫暖', '害怕', '難過', '不滿'] },
  { emoji: '😎', name: '得意', options: ['難過', '得意', '害怕', '生氣'] },
]

const EmotionRead = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState(null)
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
      const t = setTimeout(() => speak('歡迎來到表情猜猜！看表情，猜猜它代表什麼情緒。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const qs = [...EMOTION_DATA].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
    setQuestions(qs)
    setCurrentQ(0); setScore(0); setSelected(null)
    await logGameAction('emotion-read', '表情猜猜', 'start', {})
    setGamePhase('playing')
    speak('看這個表情，猜猜他的心情是什麼？')
  }

  const handleAnswer = (opt) => {
    if (selected) return
    setSelected(opt)
    const q = questions[currentQ]
    const correct = opt === q.name
    if (correct) {
      setScore(s => s + 1)
      speak(`答對了！這是「${q.name}」的表情！`)
    } else {
      speak(`這個表情是「${q.name}」喔`)
    }
    setTimeout(() => {
      if (currentQ < TOTAL_ROUNDS - 1) {
        setCurrentQ(c => c + 1)
        setSelected(null)
        speak('看下一個表情')
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2000)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('emotion-read', '表情猜猜', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="表情猜猜" gameEmoji="😊" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="表情猜猜遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">😊</div>
                <h2>表情猜猜</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👀</span><span className="intro-rule__text">看畫面上的<strong>表情</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🤔</span><span className="intro-rule__text">猜猜它代表什麼<strong>情緒</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始表情猜猜遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && questions[currentQ] && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {currentQ + 1} / {TOTAL_ROUNDS} 題</div>
              <h2>這個表情代表什麼心情？</h2>
              <div style={{ fontSize: '6em', margin: '1rem 0' }} role="img" aria-label="表情圖案">
                {questions[currentQ].emoji}
              </div>
              <div className="game-grid" role="group" aria-label="情緒選項">
                {questions[currentQ].options.map((opt, i) => (
                  <button key={i}
                    className={`game-option-btn ${selected === opt ? (opt === questions[currentQ].name ? 'game-option-btn--correct' : 'game-option-btn--wrong') : ''} ${selected && opt === questions[currentQ].name ? 'game-option-btn--correct' : ''}`}
                    onClick={() => handleAnswer(opt)} disabled={!!selected}
                    aria-label={opt}>
                    <span style={{ fontSize: '1.4em' }}>{opt}</span>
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '情緒辨識能力超棒！' : '做得很好！多觀察表情有助社交！'}</div>
              </div>
              <div className="result-actions">
                <VoiceButton text="🔄 再玩一次" voiceText="再玩一次" onClick={() => { setCurrentQ(0); setScore(0); setSelected(null); setGamePhase('start') }} size="large" variant="primary" ariaLabel="再玩一次" />
                <VoiceButton text="🏠 回首頁" voiceText="回首頁" onClick={() => navigate('/')} size="large" variant="secondary" ariaLabel="回首頁" />
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default EmotionRead
