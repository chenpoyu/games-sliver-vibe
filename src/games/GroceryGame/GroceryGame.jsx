import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './GroceryGame.scss'

const GroceryGame = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [selectedItems, setSelectedItems] = useState([])
  const [correctItems, setCorrectItems] = useState([])
  const [displayItems, setDisplayItems] = useState([])
  const [result, setResult] = useState(null)
  const [startTime] = useState(Date.now())
  const [countdown, setCountdown] = useState(5)
  const [round, setRound] = useState(1)

  // 大幅擴充物品庫
  const allItemPool = useMemo(() => [
    { id: 1, name: '番茄', emoji: '🍅' },
    { id: 2, name: '黃瓜', emoji: '🥒' },
    { id: 3, name: '胡蘿蔔', emoji: '🥕' },
    { id: 4, name: '蘋果', emoji: '🍎' },
    { id: 5, name: '香蕉', emoji: '🍌' },
    { id: 6, name: '葡萄', emoji: '🍇' },
    { id: 7, name: '生菜', emoji: '🥬' },
    { id: 8, name: '花椰菜', emoji: '🥦' },
    { id: 9, name: '西瓜', emoji: '🍉' },
    { id: 10, name: '草莓', emoji: '🍓' },
    { id: 11, name: '鳳梨', emoji: '🍍' },
    { id: 12, name: '櫻桃', emoji: '🍒' },
    { id: 13, name: '玉米', emoji: '🌽' },
    { id: 14, name: '茄子', emoji: '🍆' },
    { id: 15, name: '辣椒', emoji: '🌶️' },
    { id: 16, name: '蘑菇', emoji: '🍄' },
    { id: 17, name: '桃子', emoji: '🍑' },
    { id: 18, name: '檸檬', emoji: '🍋' },
    { id: 19, name: '椰子', emoji: '🥥' },
    { id: 20, name: '花生', emoji: '🥜' },
    { id: 21, name: '地瓜', emoji: '🍠' },
    { id: 22, name: '洋蔥', emoji: '🧅' },
    { id: 23, name: '大蒜', emoji: '🧄' },
    { id: 24, name: '橘子', emoji: '🍊' },
  ], [])

  const ITEMS_TO_REMEMBER = 3 + Math.min(round - 1, 2) // 第1關3個, 第2關4個, 第3關5個
  const TOTAL_OPTIONS = 8

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.7
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }, [])

  // 入場語音
  useEffect(() => {
    if (gamePhase === 'start') {
      const timer = setTimeout(() => {
        speak('歡迎來到超市採買遊戲！我會給你看幾樣蔬菜水果，請記住它們。倒數結束後，從選項中挑出剛才看到的物品。準備好就按開始吧！')
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [gamePhase, speak])

  // 初始化每一關的物品
  const initRound = useCallback(() => {
    const shuffled = [...allItemPool].sort(() => Math.random() - 0.5)
    const correct = shuffled.slice(0, ITEMS_TO_REMEMBER)
    const others = shuffled.slice(ITEMS_TO_REMEMBER, ITEMS_TO_REMEMBER + (TOTAL_OPTIONS - ITEMS_TO_REMEMBER))
    const allDisplay = [...correct, ...others].sort(() => Math.random() - 0.5)
    setCorrectItems(correct)
    setDisplayItems(allDisplay)
    setSelectedItems([])
  }, [allItemPool, ITEMS_TO_REMEMBER])

  // 開始記憶階段
  const startMemorizing = async () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    initRound()
    await logGameAction('grocery', '超市採買清單', 'memorize_start', { round })
    setGamePhase('memorizing')
    setCountdown(5)
  }

  // 記憶倒數
  useEffect(() => {
    if (gamePhase !== 'memorizing') return
    if (countdown <= 0) {
      setGamePhase('answering')
      speak('時間到！請選出剛才看到的物品。')
      return
    }

    // 第一秒時語音報出物品
    if (countdown === 5) {
      const names = correctItems.map(i => i.name).join('、')
      speak(`請記住：${names}`)
    }

    const timer = setTimeout(() => setCountdown(prev => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [gamePhase, countdown, correctItems, speak])

  const toggleItemSelection = (item) => {
    setSelectedItems((prev) => {
      const isSelected = prev.some((i) => i.id === item.id)
      if (isSelected) {
        return prev.filter((i) => i.id !== item.id)
      }
      return [...prev, item]
    })
  }

  const submitAnswer = async () => {
    const correctIds = new Set(correctItems.map((i) => i.id))
    const selectedIds = new Set(selectedItems.map((i) => i.id))

    let correctCount = 0
    selectedIds.forEach((id) => { if (correctIds.has(id)) correctCount++ })

    const isAllCorrect = correctCount === correctItems.length && selectedItems.length === correctItems.length
    const duration = Math.round((Date.now() - startTime) / 1000)

    await logGameAction('grocery', '超市採買清單', 'answer_submit', {
      correct: isAllCorrect, selectedCount: selectedItems.length, correctCount: correctItems.length, duration
    })

    setResult({
      isAllCorrect,
      correctCount,
      totalCorrect: correctItems.length,
      selectedItems,
      correctItems,
    })
    setGamePhase('result')

    setTimeout(() => {
      if (isAllCorrect) {
        speak(`太棒了！全部答對！你記住了所有${correctItems.length}樣物品！`)
      } else {
        speak(`答對了${correctCount}個，正確答案有${correctItems.length}個，再試試看！`)
      }
    }, 300)
  }

  const handleGoHome = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    navigate('/')
  }

  const restartGame = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    setGamePhase('start')
    setSelectedItems([])
    setResult(null)
    setRound(1)
  }

  const nextRound = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    setRound(prev => prev + 1)
    setSelectedItems([])
    setResult(null)
    setGamePhase('start')
  }

  return (
    <GameWrapper
      gameId="grocery"
      gameName="超市採買清單"
      gameEmoji="🛒"
      categoryLabel="記憶力訓練"
    >
      <div className="grocery-game">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon">🛒</div>
                <h2>超市採買清單</h2>
                {round > 1 && <p className="round-badge">第 {round} 關</p>}
                <div className="intro-card__divider" />

                <div className="intro-rules">
                  <div className="intro-rule">
                    <span className="intro-rule__icon">👀</span>
                    <div className="intro-rule__text">
                      <strong>步驟一：</strong>我會給你看 <strong>{ITEMS_TO_REMEMBER}</strong> 樣蔬菜水果
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🧠</span>
                    <div className="intro-rule__text">
                      <strong>步驟二：</strong>你有 5 秒鐘記住它們
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">✅</span>
                    <div className="intro-rule__text">
                      <strong>步驟三：</strong>從 {TOTAL_OPTIONS} 個選項中選出你看到的
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🔊</span>
                    <div className="intro-rule__text">
                      <strong>小提示：</strong>系統會用語音唸出物品名稱，仔細聽喔
                    </div>
                  </div>
                </div>
              </div>

              <div className="start-button-area">
                <VoiceButton onClick={startMemorizing} variant="primary" size="lg" emoji="👆" autoSpeak={false}>
                  準備好了，開始！
                </VoiceButton>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'memorizing' && (
          <div className="game-phase game-phase--memorizing">
            <div className="phase-content">
              <h2>記住這些物品！</h2>
              <div className="countdown-display">
                <div className="countdown-display__number">{countdown}</div>
                <div className="countdown-display__text">秒後消失</div>
              </div>

              <div className="items-display">
                {correctItems.map((item, idx) => (
                  <div key={item.id} className="item-card item-card--large" style={{ animationDelay: `${idx * 0.15}s` }}>
                    <div className="item-card__emoji">{item.emoji}</div>
                    <div className="item-card__name">{item.name}</div>
                  </div>
                ))}
              </div>

              <p className="memorize-hint">仔細看，等一下要選出來喔！</p>
            </div>
          </div>
        )}

        {gamePhase === 'answering' && (
          <div className="game-phase game-phase--answering">
            <div className="phase-content">
              <h2>選出你剛才看到的物品</h2>
              <p className="selected-count">
                已選擇 <strong>{selectedItems.length}</strong> / {correctItems.length} 個
              </p>

              <div className="items-grid">
                {displayItems.map((item) => {
                  const isSelected = selectedItems.some((i) => i.id === item.id)
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleItemSelection(item)}
                      className={`item-select-btn ${isSelected ? 'item-select-btn--selected' : ''}`}
                    >
                      <span className="item-select-btn__emoji">{item.emoji}</span>
                      <span className="item-select-btn__name">{item.name}</span>
                      {isSelected && <span className="item-select-btn__check">✓</span>}
                    </button>
                  )
                })}
              </div>

              <div className="submit-area">
                <VoiceButton onClick={submitAnswer} variant="success" size="lg" emoji="✅" autoSpeak={false}>
                  確認送出
                </VoiceButton>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'result' && result && (
          <div className={`game-phase game-phase--result ${result.isAllCorrect ? 'game-phase--success' : 'game-phase--partial'}`}>
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon">
                  {result.isAllCorrect ? '🎉' : '💪'}
                </div>
                <h2>{result.isAllCorrect ? '完美！全部正確！' : '再接再厲！'}</h2>
                <div className="result-card__divider" />

                <div className="result-comparison">
                  <div className="result-comparison__section">
                    <h3>✅ 正確答案</h3>
                    <div className="result-comparison__items">
                      {result.correctItems.map((item) => {
                        const wasSelected = result.selectedItems.some(i => i.id === item.id)
                        return (
                          <div key={item.id} className={`result-comparison__item ${wasSelected ? 'result-comparison__item--correct' : 'result-comparison__item--missed'}`}>
                            {item.emoji} {item.name} {wasSelected ? '✅' : '❌'}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="result-encouragement">
                  {result.isAllCorrect
                    ? '您的記憶力非常好！要不要挑戰下一關？'
                    : `答對了 ${result.correctCount} / ${result.totalCorrect} 個，多練習記憶力會越來越好！`}
                </div>
              </div>

              <div className="result-actions">
                {result.isAllCorrect && round < 3 && (
                  <VoiceButton onClick={nextRound} variant="success" size="lg" emoji="⬆️" autoSpeak={false}>
                    挑戰下一關
                  </VoiceButton>
                )}
                <VoiceButton onClick={restartGame} variant="primary" size="lg" emoji="🔄" autoSpeak={false}>
                  重新開始
                </VoiceButton>
                <VoiceButton onClick={handleGoHome} variant="secondary" size="lg" emoji="🏠" autoSpeak={false}>
                  返回首頁
                </VoiceButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </GameWrapper>
  )
}

export default GroceryGame
