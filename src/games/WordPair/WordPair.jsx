import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'

const WORD_PAIRS = [
  { a: '太陽', b: '月亮', hint: '天上的' },
  { a: '筷子', b: '碗', hint: '吃飯用的' },
  { a: '鑰匙', b: '門鎖', hint: '開門用的' },
  { a: '牙刷', b: '牙膏', hint: '刷牙用的' },
  { a: '眼鏡', b: '眼睛', hint: '看東西的' },
  { a: '雨傘', b: '雨衣', hint: '下雨用的' },
  { a: '信封', b: '郵票', hint: '寄信用的' },
  { a: '鍋子', b: '鏟子', hint: '煮菜用的' },
  { a: '毛巾', b: '肥皂', hint: '洗澡用的' },
  { a: '針', b: '線', hint: '縫衣服用的' },
  { a: '茶壺', b: '茶杯', hint: '喝茶用的' },
  { a: '枕頭', b: '棉被', hint: '睡覺用的' },
  { a: '春聯', b: '鞭炮', hint: '過年用的' },
  { a: '粽子', b: '龍舟', hint: '端午節的' },
  { a: '月餅', b: '燈籠', hint: '中秋節的' },
]

const WordPair = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [pairQueue, setPairQueue] = useState([])
  const [currentPair, setCurrentPair] = useState(null)
  const [options, setOptions] = useState([])
  const [selected, setSelected] = useState(null)
  const [round, setRound] = useState(1)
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
      const t = setTimeout(() => speak('歡迎來到詞語配對！我會給你一個詞語，請從選項中找出最相關的配對。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const initGame = () => {
    const shuffled = [...WORD_PAIRS].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
    setPairQueue(shuffled)
    return shuffled
  }

  const setupRound = (pairs, roundIdx) => {
    const pair = pairs[roundIdx]
    setCurrentPair(pair)
    const wrongOptions = WORD_PAIRS.filter(p => p !== pair).sort(() => Math.random() - 0.5).slice(0, 3).map(p => Math.random() > 0.5 ? p.a : p.b)
    const allOpts = [pair.b, ...wrongOptions].sort(() => Math.random() - 0.5)
    setOptions(allOpts)
    setSelected(null)
  }

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    const pairs = initGame()
    setupRound(pairs, 0)
    setRound(1); setScore(0)
    await logGameAction('word-pair', '詞語配對', 'start', {})
    setGamePhase('playing')
    speak(`第 1 題，「${pairs[0].a}」的配對是什麼？提示：${pairs[0].hint}`)
  }

  const handleSelect = (opt) => {
    if (selected) return
    setSelected(opt)
    const correct = opt === currentPair.b
    if (correct) {
      setScore(s => s + 1)
      speak('答對了！太棒了！')
    } else {
      speak(`答案是「${currentPair.b}」，沒關係，下次會更好`)
    }
    setTimeout(() => {
      if (round < TOTAL_ROUNDS) {
        const nextRound = round + 1
        setRound(nextRound)
        setupRound(pairQueue, nextRound - 1)
        setGamePhase('playing')
        speak(`第 ${nextRound} 題，「${pairQueue[nextRound - 1].a}」的配對是什麼？`)
      } else {
        finishGame(correct ? score + 1 : score)
      }
    }, 2000)
  }

  const finishGame = async (finalScore) => {
    await logGameAction('word-pair', '詞語配對', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你答對了 ${finalScore} 題`)
  }

  return (
    <GameWrapper gameName="詞語配對" gameEmoji="🔗" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="詞語配對遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🔗</div>
                <h2>詞語配對</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">📌</span><span className="intro-rule__text">畫面會出現一個<strong>詞語</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🔗</span><span className="intro-rule__text">從選項中找出<strong>最相關的配對</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏆</span><span className="intro-rule__text">共 {TOTAL_ROUNDS} 題</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始詞語配對遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && currentPair && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 題</div>
              <h2 style={{ fontSize: '2em' }}>「{currentPair.a}」</h2>
              <p style={{ color: '#888', marginBottom: '1rem' }}>💡 提示：{currentPair.hint}</p>
              <h3>哪個詞語跟它最有關？</h3>
              <div className="game-grid" role="group" aria-label="配對選項">
                {options.map((opt, i) => (
                  <button key={i}
                    className={`game-option-btn ${selected === opt ? (opt === currentPair.b ? 'game-option-btn--correct' : 'game-option-btn--wrong') : ''} ${selected && opt === currentPair.b ? 'game-option-btn--correct' : ''}`}
                    onClick={() => handleSelect(opt)} disabled={!!selected}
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
                <div className="result-encouragement">{score >= TOTAL_ROUNDS - 1 ? '詞語能力超強！' : '做得很好，繼續加油！'}</div>
              </div>
              <div className="result-actions">
                <VoiceButton text="🔄 再玩一次" voiceText="再玩一次" onClick={() => { setRound(1); setScore(0); setSelected(null); setGamePhase('start') }} size="large" variant="primary" ariaLabel="再玩一次" />
                <VoiceButton text="🏠 回首頁" voiceText="回首頁" onClick={() => navigate('/')} size="large" variant="secondary" ariaLabel="回首頁" />
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default WordPair
