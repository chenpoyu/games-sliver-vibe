import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './CardFlip.scss'

const CARD_PAIRS = [
  { id: 'apple', emoji: '🍎', name: '蘋果' },
  { id: 'banana', emoji: '🍌', name: '香蕉' },
  { id: 'grape', emoji: '🍇', name: '葡萄' },
  { id: 'watermelon', emoji: '🍉', name: '西瓜' },
  { id: 'strawberry', emoji: '🍓', name: '草莓' },
  { id: 'peach', emoji: '🍑', name: '桃子' },
  { id: 'cherry', emoji: '🍒', name: '櫻桃' },
  { id: 'orange', emoji: '🍊', name: '橘子' },
]

const CardFlip = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [cards, setCards] = useState([])
  const [flippedIndices, setFlippedIndices] = useState([])
  const [matchedIds, setMatchedIds] = useState([])
  const [moves, setMoves] = useState(0)
  const [pairCount, setPairCount] = useState(4)
  const lockRef = useRef(false)

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到翻牌記憶！翻開兩張牌，找出一樣的配對。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const initCards = useCallback(() => {
    const pairs = [...CARD_PAIRS].sort(() => Math.random() - 0.5).slice(0, pairCount)
    const allCards = [...pairs, ...pairs].sort(() => Math.random() - 0.5).map((c, i) => ({ ...c, index: i }))
    setCards(allCards)
    setFlippedIndices([])
    setMatchedIds([])
    setMoves(0)
    lockRef.current = false
  }, [pairCount])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    initCards()
    await logGameAction('card-flip', '翻牌記憶', 'start', { pairs: pairCount })
    setGamePhase('playing')
    speak('開始翻牌，找出配對吧！')
  }

  const flipCard = (idx) => {
    if (lockRef.current || flippedIndices.includes(idx) || matchedIds.includes(cards[idx].id)) return
    const newFlipped = [...flippedIndices, idx]
    setFlippedIndices(newFlipped)

    if (newFlipped.length === 2) {
      lockRef.current = true
      setMoves(m => m + 1)
      const [a, b] = newFlipped
      if (cards[a].id === cards[b].id) {
        const newMatched = [...matchedIds, cards[a].id]
        setMatchedIds(newMatched)
        speak(`配對成功！${cards[a].name}！`)
        setTimeout(() => {
          setFlippedIndices([])
          lockRef.current = false
          if (newMatched.length === pairCount) {
            finishGame(moves + 1)
          }
        }, 600)
      } else {
        speak('不一樣，再試試')
        setTimeout(() => {
          setFlippedIndices([])
          lockRef.current = false
        }, 1000)
      }
    }
  }

  const finishGame = async (finalMoves) => {
    await logGameAction('card-flip', '翻牌記憶', 'complete', { moves: finalMoves, pairs: pairCount })
    setGamePhase('result')
    speak(`太棒了！你用了 ${finalMoves} 次翻牌就配對完成了！`)
  }

  const isFlipped = (idx) => flippedIndices.includes(idx) || matchedIds.includes(cards[idx]?.id)

  return (
    <GameWrapper gameName="翻牌記憶" gameEmoji="🃏" onBack={() => navigate('/')}>
      <div className="card-flip-game" role="region" aria-label="翻牌記憶遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🃏</div>
                <h2>翻牌記憶</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👆</span><span className="intro-rule__text">每次翻開<strong>兩張牌</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🎯</span><span className="intro-rule__text">找出<strong>相同的配對</strong></span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🧠</span><span className="intro-rule__text">盡量<strong>少翻幾次</strong>完成</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始翻牌記憶遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="game-stats-bar">
                <div>翻牌次數：<span>{moves}</span></div>
                <div>已配對：<span>{matchedIds.length} / {pairCount}</span></div>
              </div>
              <div className="flip-grid" role="group" aria-label="記憶卡牌">
                {cards.map((card, idx) => (
                  <button key={idx}
                    className={`flip-card ${isFlipped(idx) ? 'flip-card--flipped' : ''} ${matchedIds.includes(card.id) ? 'flip-card--matched' : ''}`}
                    onClick={() => flipCard(idx)}
                    aria-label={isFlipped(idx) ? card.name : '未翻開的牌'}
                    disabled={matchedIds.includes(card.id)}>
                    <span className="flip-card__face flip-card__face--back" aria-hidden="true">❓</span>
                    <span className="flip-card__face flip-card__face--front">{card.emoji}</span>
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
                <div className="result-icon" aria-hidden="true">{moves <= pairCount + 2 ? '🏆' : '👍'}</div>
                <div className="result-score">用了 {moves} 次翻牌完成配對</div>
                <div className="result-card__divider" />
                <div className="result-encouragement">{moves <= pairCount + 2 ? '記憶力超強！' : '做得很好！多練習記憶力會更好！'}</div>
              </div>
              <div className="result-actions">
                <VoiceButton text="🔄 再玩一次" voiceText="再玩一次" onClick={() => { setGamePhase('start') }} size="large" variant="primary" ariaLabel="再玩一次" />
                <VoiceButton text="🏠 回首頁" voiceText="回首頁" onClick={() => navigate('/')} size="large" variant="secondary" ariaLabel="回首頁" />
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default CardFlip
