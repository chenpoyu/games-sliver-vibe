import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'

const QUIZ_BANK = [
  { q: '一年有幾個月？', opts: ['10個月', '12個月', '14個月', '8個月'], ans: 1 },
  { q: '太陽從哪個方向升起？', opts: ['西方', '北方', '東方', '南方'], ans: 2 },
  { q: '水的沸點是幾度？', opts: ['50度', '80度', '100度', '120度'], ans: 2 },
  { q: '台灣最高的山是？', opts: ['阿里山', '合歡山', '玉山', '雪山'], ans: 2 },
  { q: '一週有幾天？', opts: ['5天', '6天', '7天', '8天'], ans: 2 },
  { q: '紅綠燈中，哪個顏色代表可以走？', opts: ['紅色', '黃色', '綠色', '藍色'], ans: 2 },
  { q: '地球繞太陽一圈要多久？', opts: ['一個月', '半年', '一年', '兩年'], ans: 2 },
  { q: '人的正常體溫大約是？', opts: ['35度', '37度', '39度', '41度'], ans: 1 },
  { q: '台灣的國花是？', opts: ['玫瑰', '梅花', '蘭花', '菊花'], ans: 1 },
  { q: '一公斤等於幾公克？', opts: ['100', '500', '1000', '2000'], ans: 2 },
  { q: '端午節要吃什麼？', opts: ['月餅', '湯圓', '粽子', '年糕'], ans: 2 },
  { q: '人體最大的器官是？', opts: ['心臟', '肝臟', '皮膚', '肺臟'], ans: 2 },
  { q: '彩虹有幾個顏色？', opts: ['5個', '6個', '7個', '8個'], ans: 2 },
  { q: '下列哪個不是水果？', opts: ['蘋果', '芭樂', '高麗菜', '西瓜'], ans: 2 },
  { q: '農曆新年通常在哪個月？', opts: ['一月或二月', '三月', '四月', '六月'], ans: 0 },
]

const DailyQuiz = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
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
      const t = setTimeout(() => speak('歡迎來到每日常識問答！我會問你幾個生活常識問題，試試看你知不知道答案。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const qs = [...QUIZ_BANK].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
    setQuestions(qs)
    setCurrentQ(0); setScore(0); setSelected(null)
    await logGameAction('daily-quiz', '每日常識問答', 'start', {})
    setGamePhase('playing')
    speak(`第 1 題，${qs[0].q}`)
  }

  const handleAnswer = (idx) => {
    if (selected !== null) return
    setSelected(idx)
    const q = questions[currentQ]
    const correct = idx === q.ans
    if (correct) {
      setScore(s => s + 1)
      speak('答對了！很厲害！')
    } else {
      speak(`正確答案是「${q.opts[q.ans]}」`)
    }
    setTimeout(() => {
      if (currentQ < TOTAL_ROUNDS - 1) {
        const next = currentQ + 1
        setCurrentQ(next)
        setSelected(null)
        speak(`第 ${next + 1} 題，${questions[next].q}`)
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2500)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('daily-quiz', '每日常識問答', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="每日常識問答" gameEmoji="❓" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="每日常識問答遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">❓</div>
                <h2>每日常識問答</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">📌</span><span className="intro-rule__text">每題有<strong>4個選項</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">✅</span><span className="intro-rule__text">選出<strong>正確答案</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始每日常識問答遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && questions[currentQ] && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {currentQ + 1} / {TOTAL_ROUNDS} 題</div>
              <h2>{questions[currentQ].q}</h2>
              <div className="game-grid" role="group" aria-label="答案選項" style={{ flexDirection: 'column', maxWidth: '500px', margin: '1.5rem auto' }}>
                {questions[currentQ].opts.map((opt, i) => (
                  <button key={i}
                    className={`game-option-btn ${selected === i ? (i === questions[currentQ].ans ? 'game-option-btn--correct' : 'game-option-btn--wrong') : ''} ${selected !== null && i === questions[currentQ].ans ? 'game-option-btn--correct' : ''}`}
                    onClick={() => handleAnswer(i)} disabled={selected !== null}
                    aria-label={opt} style={{ width: '100%', textAlign: 'left', paddingLeft: '1.5rem' }}>
                    <span style={{ fontSize: '1.2em' }}>{['A', 'B', 'C', 'D'][i]}. {opt}</span>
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '博學多聞！真厲害！' : '知識又增加了！繼續加油！'}</div>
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

export default DailyQuiz
