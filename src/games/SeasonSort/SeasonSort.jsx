import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'
import './SeasonSort.scss'

const SEASON_ITEMS = {
  '春天 🌸': ['櫻花', '春雨', '燕子', '清明節', '春捲'],
  '夏天 ☀️': ['西瓜', '冰棒', '游泳', '端午節', '蟬鳴'],
  '秋天 🍂': ['楓葉', '月餅', '柿子', '中秋節', '秋風'],
  '冬天 ❄️': ['圍巾', '火鍋', '雪花', '過年', '暖爐'],
}

const ALL_ITEMS = Object.entries(SEASON_ITEMS).flatMap(([season, items]) =>
  items.map(item => ({ item, season: season.split(' ')[0], seasonFull: season }))
)

const SeasonSort = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const TOTAL_ROUNDS = 8

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到四季分類！看到一個物品，請選擇它屬於哪個季節。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const qs = [...ALL_ITEMS].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
    setQuestions(qs)
    setCurrentQ(0); setScore(0); setSelected(null)
    await logGameAction('season-sort', '四季分類', 'start', {})
    setGamePhase('playing')
    speak(`第 1 題，「${qs[0].item}」是哪個季節的？`)
  }

  const handleAnswer = (season) => {
    if (selected) return
    setSelected(season)
    const q = questions[currentQ]
    const correct = season === q.season
    if (correct) {
      setScore(s => s + 1)
      speak(`答對了！「${q.item}」是${q.season}的！`)
    } else {
      speak(`「${q.item}」是${q.season}的喔`)
    }
    setTimeout(() => {
      if (currentQ < TOTAL_ROUNDS - 1) {
        const next = currentQ + 1
        setCurrentQ(next)
        setSelected(null)
        speak(`第 ${next + 1} 題，「${questions[next].item}」是哪個季節的？`)
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2000)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('season-sort', '四季分類', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  const seasons = ['春天', '夏天', '秋天', '冬天']
  const seasonEmojis = { '春天': '🌸', '夏天': '☀️', '秋天': '🍂', '冬天': '❄️' }

  return (
    <GameWrapper gameName="四季分類" gameEmoji="🌸" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="四季分類遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🌸</div>
                <h2>四季分類</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">📌</span><span className="intro-rule__text">看到一個<strong>物品或事物</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🌈</span><span className="intro-rule__text">選擇它屬於<strong>哪個季節</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始四季分類遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && questions[currentQ] && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {currentQ + 1} / {TOTAL_ROUNDS} 題</div>
              <h2>「{questions[currentQ].item}」是哪個季節的？</h2>
              <div className="season-grid" role="group" aria-label="季節選項">
                {seasons.map(s => (
                  <button key={s}
                    className={`season-card ${selected === s ? (s === questions[currentQ].season ? 'season-card--correct' : 'season-card--wrong') : ''} ${selected && s === questions[currentQ].season ? 'season-card--correct' : ''}`}
                    onClick={() => handleAnswer(s)} disabled={!!selected}
                    aria-label={s}>
                    <span className="season-card__emoji" aria-hidden="true">{seasonEmojis[s]}</span>
                    <span className="season-card__name">{s}</span>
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
                <div className="result-icon" aria-hidden="true">{score >= TOTAL_ROUNDS - 2 ? '🏆' : '👍'}</div>
                <div className="result-score">答對 {score} / {TOTAL_ROUNDS} 題</div>
                <div className="result-card__divider" />
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 2 ? '四季達人！太厲害了！' : '做得很好！繼續加油！'}</div>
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

export default SeasonSort
