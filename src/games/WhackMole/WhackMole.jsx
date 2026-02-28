import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './WhackMole.scss'

const WhackMole = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [score, setScore] = useState(0)
  const [errors, setErrors] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [isGameActive, setIsGameActive] = useState(false)
  const [moles, setMoles] = useState(Array(9).fill(null))
  const [hitEffect, setHitEffect] = useState(null)
  const startTimeRef = useRef(Date.now())
  const gameTimerRef = useRef(null)
  const moleTimersRef = useRef([])
  const hasEndedRef = useRef(false)
  // 追蹤每個洞的版本號，避免 setTimeout 清除錯誤的項目
  const moleVersionRef = useRef(Array(9).fill(0))
  // 使用 ref 追蹤已過時間，避免 spawn effect 每秒重啟
  const timeLeftRef = useRef(GAME_DURATION)

  const HOLES = 9
  const MAX_ERRORS = 5
  const GAME_DURATION = 30

  // Keep timeLeftRef in sync
  useEffect(() => {
    timeLeftRef.current = timeLeft
  }, [timeLeft])

  const themes = [
    {
      name: '打害蟲',
      target: { emoji: '🐛', label: '害蟲' },
      decoys: [
        { emoji: '🌸', label: '花朵' },
        { emoji: '🌻', label: '向日葵' },
        { emoji: '🍀', label: '幸運草' },
      ],
      instruction: '點擊出現的害蟲，不要碰到花朵！'
    },
    {
      name: '抓老鼠',
      target: { emoji: '🐭', label: '老鼠' },
      decoys: [
        { emoji: '🐱', label: '貓咪' },
        { emoji: '🐶', label: '小狗' },
        { emoji: '🐰', label: '兔子' },
      ],
      instruction: '點擊出現的老鼠，不要碰到可愛的動物！'
    },
    {
      name: '摘壞果',
      target: { emoji: '🍂', label: '枯葉' },
      decoys: [
        { emoji: '🍎', label: '蘋果' },
        { emoji: '🍊', label: '橘子' },
        { emoji: '🍇', label: '葡萄' },
      ],
      instruction: '點擊掉落的枯葉，不要碰到新鮮水果！'
    },
    {
      name: '拍蒼蠅',
      target: { emoji: '🪰', label: '蒼蠅' },
      decoys: [
        { emoji: '🦋', label: '蝴蝶' },
        { emoji: '🐝', label: '蜜蜂' },
        { emoji: '🐞', label: '瓢蟲' },
      ],
      instruction: '拍打討厭的蒼蠅，不要傷到蝴蝶和蜜蜂！'
    }
  ]

  const [currentTheme, setCurrentTheme] = useState(() =>
    themes[Math.floor(Math.random() * themes.length)]
  )

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.7
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const timer = setTimeout(() => {
        speak(`歡迎來到${currentTheme.name}遊戲！${currentTheme.instruction}你有${GAME_DURATION}秒的時間，錯誤${MAX_ERRORS}次就遊戲結束。準備好就按下開始吧！`)
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [gamePhase, currentTheme, speak])

  const startGame = async () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    hasEndedRef.current = false
    startTimeRef.current = Date.now()
    moleVersionRef.current = Array(HOLES).fill(0)
    await logGameAction('whack-mole', '反應力訓練', 'start', { theme: currentTheme.name })
    setGamePhase('playing')
    setIsGameActive(true)
    setScore(0)
    setErrors(0)
    setTimeLeft(GAME_DURATION)
    setMoles(Array(HOLES).fill(null))
    speak('遊戲開始！')
  }

  useEffect(() => {
    if (!isGameActive || gamePhase !== 'playing') return
    gameTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsGameActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(gameTimerRef.current)
  }, [isGameActive, gamePhase])

  useEffect(() => {
    if (gamePhase === 'playing' && timeLeft === 0 && !isGameActive && !hasEndedRef.current) {
      endGame()
    }
  }, [timeLeft, isGameActive, gamePhase])

  useEffect(() => {
    if (errors >= MAX_ERRORS && isGameActive) {
      setIsGameActive(false)
      if (!hasEndedRef.current) endGame()
    }
  }, [errors, isGameActive])

  useEffect(() => {
    if (!isGameActive || gamePhase !== 'playing') return

    const spawnMole = () => {
      const elapsed = GAME_DURATION - timeLeftRef.current

      setMoles((prev) => {
        const newMoles = [...prev]
        const emptyHoles = []
        for (let i = 0; i < newMoles.length; i++) {
          if (newMoles[i] === null) emptyHoles.push(i)
        }
        if (emptyHoles.length === 0) return newMoles

        const holeIndex = emptyHoles[Math.floor(Math.random() * emptyHoles.length)]
        const isTarget = Math.random() < 0.65
        const decoy = currentTheme.decoys[Math.floor(Math.random() * currentTheme.decoys.length)]

        // 遞增版本號以追蹤此次生成的項目
        moleVersionRef.current[holeIndex] = (moleVersionRef.current[holeIndex] || 0) + 1
        const spawnVersion = moleVersionRef.current[holeIndex]

        newMoles[holeIndex] = {
          isTarget,
          emoji: isTarget ? currentTheme.target.emoji : decoy.emoji,
          label: isTarget ? currentTheme.target.label : decoy.label,
          version: spawnVersion,
        }

        // 根據遊戲進度計算顯示時間 (2500ms 到 1200ms)
        const showDuration = Math.max(1200, 2500 - Math.floor(elapsed * 40))
        const timer = setTimeout(() => {
          setMoles((prev2) => {
            const updated = [...prev2]
            // 只在版本號匹配時才清除
            if (updated[holeIndex] && updated[holeIndex].version === spawnVersion) {
              updated[holeIndex] = null
            }
            return updated
          })
        }, showDuration)
        moleTimersRef.current.push(timer)

        return newMoles
      })
    }

    // 首次生成延遲較短，讓遊戲快速開始
    const firstSpawn = setTimeout(spawnMole, 300)
    // 固定間隔生成（不依賴 timeLeft）
    const interval = setInterval(() => {
      const elapsed = GAME_DURATION - timeLeftRef.current
      const spawnInterval = Math.max(700, 1200 - Math.floor(elapsed * 15))
      // 隨機偏移讓節奏不那麼機械
      setTimeout(spawnMole, Math.random() * spawnInterval * 0.3)
    }, 900)

    return () => {
      clearTimeout(firstSpawn)
      clearInterval(interval)
      moleTimersRef.current.forEach(clearTimeout)
      moleTimersRef.current = []
    }
  }, [isGameActive, gamePhase, currentTheme])

  const handleHoleClick = (holeIndex) => {
    if (!isGameActive) return
    const mole = moles[holeIndex]
    if (!mole) return

    if (mole.isTarget) {
      playSuccessSound()
      setScore((prev) => prev + 1)
      setHitEffect(holeIndex)
      setTimeout(() => setHitEffect(null), 300)
    } else {
      playErrorSound()
      setErrors((prev) => prev + 1)
    }

    setMoles((prev) => {
      const updated = [...prev]
      // 遞增版本號，讓待執行的 setTimeout 失效
      moleVersionRef.current[holeIndex] = (moleVersionRef.current[holeIndex] || 0) + 1
      updated[holeIndex] = null
      return updated
    })
  }

  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.frequency.value = 600
      osc.type = 'sine'
      gain.gain.value = 0.1
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.2)
    } catch (e) {}
  }

  const playErrorSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.frequency.value = 150
      osc.type = 'square'
      gain.gain.value = 0.15
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.3)
    } catch (e) {}
  }

  const endGame = async () => {
    if (hasEndedRef.current) return
    hasEndedRef.current = true
    setIsGameActive(false)
    clearInterval(gameTimerRef.current)
    moleTimersRef.current.forEach(clearTimeout)
    const duration = Math.round((Date.now() - startTimeRef.current) / 1000)
    await logGameAction('whack-mole', '反應力訓練', 'complete', {
      finalScore: score, errors, duration, theme: currentTheme.name
    })
    setGamePhase('result')
    setTimeout(() => {
      if (errors < MAX_ERRORS) {
        speak(`太棒了！你得到了${score}分！`)
      } else {
        speak(`遊戲結束，你得到了${score}分，再接再厲！`)
      }
    }, 500)
  }

  const restartGame = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    setCurrentTheme(themes[Math.floor(Math.random() * themes.length)])
    setGamePhase('start')
    setScore(0)
    setErrors(0)
    setTimeLeft(GAME_DURATION)
    setMoles(Array(HOLES).fill(null))
    hasEndedRef.current = false
  }

  const handleGoHome = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    navigate('/')
  }

  return (
    <GameWrapper
      gameId="whack-mole"
      gameName="反應力訓練"
      gameEmoji="🎯"
      categoryLabel="手眼協調訓練"
    >
      <div className="whack-mole">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon">{currentTheme.target.emoji}</div>
                <h2>{currentTheme.name}</h2>
                <div className="intro-card__divider" />

                <div className="intro-rules">
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🎯</span>
                    <div className="intro-rule__text">
                      <strong>目標：</strong>點擊「{currentTheme.target.label}」{currentTheme.target.emoji}
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🚫</span>
                    <div className="intro-rule__text">
                      <strong>避開：</strong>
                      {currentTheme.decoys.map((d, i) => (
                        <span key={i}>{d.emoji} {d.label}{i < currentTheme.decoys.length - 1 ? '、' : ''}</span>
                      ))}
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">⏱️</span>
                    <div className="intro-rule__text">
                      <strong>限時：</strong>{GAME_DURATION} 秒
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">❤️</span>
                    <div className="intro-rule__text">
                      <strong>生命：</strong>最多錯 {MAX_ERRORS} 次
                    </div>
                  </div>
                </div>

                <div className="intro-demo">
                  <p className="intro-demo__title">示範：</p>
                  <div className="intro-demo__items">
                    <div className="intro-demo__item intro-demo__item--target">
                      <span className="intro-demo__emoji">{currentTheme.target.emoji}</span>
                      <span className="intro-demo__label">← 要打！</span>
                    </div>
                    <div className="intro-demo__item intro-demo__item--decoy">
                      <span className="intro-demo__emoji">{currentTheme.decoys[0].emoji}</span>
                      <span className="intro-demo__label">← 不要碰！</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="start-button-area">
                <VoiceButton
                  onClick={startGame}
                  variant="primary"
                  size="lg"
                  emoji="👆"
                  speakText=""
                  autoSpeak={false}
                >
                  準備好了，開始！
                </VoiceButton>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'playing' && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="game-stats">
                <div className="stat">
                  <span className="stat__label">🎯 分數</span>
                  <span className="stat__value">{score}</span>
                </div>
                <div className="stat stat--timer">
                  <span className="stat__label">⏱️ 時間</span>
                  <span className={`stat__value ${timeLeft <= 10 ? 'stat__value--urgent' : ''}`}>
                    {timeLeft}秒
                  </span>
                </div>
                <div className="stat">
                  <span className="stat__label">❤️ 生命</span>
                  <span className="stat__value stat__value--lives">
                    {'❤️'.repeat(Math.max(0, MAX_ERRORS - errors))}{'🖤'.repeat(Math.min(errors, MAX_ERRORS))}
                  </span>
                </div>
              </div>

              <div className="game-target-hint">
                打 {currentTheme.target.emoji} {currentTheme.target.label}！
              </div>

              <div className="game-board">
                {moles.map((mole, index) => (
                  <div key={index} className="hole">
                    <button
                      className={`hole__button ${mole ? 'hole__button--active' : ''} ${hitEffect === index ? 'hole__button--hit' : ''}`}
                      onClick={() => handleHoleClick(index)}
                      disabled={!mole}
                      aria-label={mole ? mole.label : '空洞'}
                    >
                      <span className="hole__emoji">
                        {mole ? mole.emoji : ''}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'result' && (
          <div className={`game-phase game-phase--result ${errors < MAX_ERRORS ? 'game-phase--success' : 'game-phase--failed'}`}>
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon">
                  {score >= 15 ? '🏆' : score >= 8 ? '🎉' : errors < MAX_ERRORS ? '👍' : '💪'}
                </div>
                <h2>{score >= 15 ? '太厲害了！' : score >= 8 ? '表現很棒！' : errors < MAX_ERRORS ? '做得不錯！' : '再試一次！'}</h2>
                <div className="result-card__divider" />

                <div className="result-detail-stats">
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">�� 得分</span>
                    <span className="result-stat-item__value">{score} 分</span>
                  </div>
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">❌ 失誤</span>
                    <span className="result-stat-item__value">{errors} 次</span>
                  </div>
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">🎮 主題</span>
                    <span className="result-stat-item__value">{currentTheme.name}</span>
                  </div>
                </div>

                <div className="result-encouragement">
                  {score >= 15 ? '您的反應速度非常出色！' :
                   score >= 8 ? '反應很靈敏，繼續保持！' :
                   '多練習幾次，會越來越厲害的！'}
                </div>
              </div>

              <div className="result-actions">
                <VoiceButton onClick={restartGame} variant="primary" size="lg" emoji="🔄" speakText="再玩一次" autoSpeak={false}>
                  再玩一次
                </VoiceButton>
                <VoiceButton onClick={handleGoHome} variant="secondary" size="lg" emoji="🏠" speakText="返回首頁" autoSpeak={false}>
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

export default WhackMole
