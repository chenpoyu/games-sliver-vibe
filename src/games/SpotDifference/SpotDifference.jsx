import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './SpotDifference.scss'

const GRID_SIZE = 4
const TOTAL_ROUNDS = 3

const SpotDifference = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [round, setRound] = useState(0)
  const [puzzleData, setPuzzleData] = useState(null)
  const [foundDiffs, setFoundDiffs] = useState([])
  const [wrongTaps, setWrongTaps] = useState(0)
  const [flashCell, setFlashCell] = useState(null)
  const [startTime, setStartTime] = useState(null)
  const [roundResults, setRoundResults] = useState([])
  const [hintUsed, setHintUsed] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const timerRef = useRef(null)

  const emojiThemes = useMemo(() => [
    { name: 'water', label: 'water', pool: ['🐟','🐠','🐡','🦈','🐙','🦑','🦐','🐬','🐳','🦀','🐚','🪸'] },
    { name: 'farm', label: 'farm', pool: ['🐄','🐑','🐖','🐔','🐴','🐰','🦆','🐕','🐈','🐐','🦃','🐓'] },
    { name: 'garden', label: 'garden', pool: ['🌸','🌺','🌻','🌹','🌷','💐','🌼','🌿','🍀','🌵','🌾','🪷'] },
    { name: 'food', label: 'food', pool: ['🍕','🍔','🍟','🌭','🍩','🍰','🧁','🍪','🎂','🍫','🍬','🍭'] },
    { name: 'vehicle', label: 'vehicle', pool: ['🚗','🚕','🚌','🚎','🏎️','🚓','🚑','🚒','🛻','🚜','🏍️','🚲'] },
    { name: 'fruit', label: 'fruit', pool: ['🍎','🍊','🍋','🍇','🍉','🍓','🫐','🍑','🥭','🍍','🥝','🍈'] },
  ], [])

  const themeLabels = {
    water: '海洋世界',
    farm: '開心農場',
    garden: '美麗花園',
    food: '美食天堂',
    vehicle: '交通工具',
    fruit: '繽紛水果',
  }

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'
    u.rate = 0.7
    u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => {
        speak('歡迎來到大家來找碴！我會給你兩張圖，裡面有一些不一樣的地方。請在右邊的圖中，找出跟左邊不同的格子，點一下就好囉！')
      }, 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const generatePuzzle = useCallback(() => {
    const theme = emojiThemes[Math.floor(Math.random() * emojiThemes.length)]
    const shuffled = [...theme.pool].sort(() => Math.random() - 0.5)
    const cells = GRID_SIZE * GRID_SIZE
    const baseGrid = []
    for (let i = 0; i < cells; i++) {
      baseGrid.push(shuffled[i % shuffled.length])
    }

    const diffCount = 3
    const diffIndices = []
    const available = Array.from({ length: cells }, (_, i) => i).sort(() => Math.random() - 0.5)
    for (let i = 0; i < diffCount; i++) {
      diffIndices.push(available[i])
    }

    const modifiedGrid = [...baseGrid]
    diffIndices.forEach(idx => {
      const current = modifiedGrid[idx]
      const others = shuffled.filter(e => e !== current)
      modifiedGrid[idx] = others[Math.floor(Math.random() * others.length)]
    })

    return {
      theme: theme.name,
      baseGrid,
      modifiedGrid,
      diffIndices,
      diffCount,
    }
  }, [emojiThemes])

  const startGame = async () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    const puzzle = generatePuzzle()
    setPuzzleData(puzzle)
    setRound(1)
    setFoundDiffs([])
    setWrongTaps(0)
    setHintUsed(false)
    setShowHint(false)
    setRoundResults([])
    setStartTime(Date.now())
    setGamePhase('playing')

    await logGameAction('spot-difference', 'spot_game_start', 'start', { round: 1 })
    setTimeout(() => {
      speak(`第一關，主題是${themeLabels[puzzle.theme]}，請找出右邊圖片中，有${puzzle.diffCount}個格子跟左邊不一樣喔！`)
    }, 300)
  }

  const handleCellClick = (idx) => {
    if (!puzzleData) return
    if (foundDiffs.includes(idx)) return

    if (puzzleData.diffIndices.includes(idx)) {
      const newFound = [...foundDiffs, idx]
      setFoundDiffs(newFound)
      setFlashCell({ idx, type: 'correct' })
      setTimeout(() => setFlashCell(null), 600)

      playSound('success')

      if (newFound.length === puzzleData.diffCount) {
        const elapsed = Math.round((Date.now() - startTime) / 1000)
        const res = { round, wrongTaps, time: elapsed, hintUsed, found: newFound.length, total: puzzleData.diffCount }
        const newResults = [...roundResults, res]
        setRoundResults(newResults)

        if (round < TOTAL_ROUNDS) {
          setTimeout(() => {
            speak('找到了！好厲害！準備下一關。')
            setTimeout(() => {
              const puzzle = generatePuzzle()
              setPuzzleData(puzzle)
              setRound(prev => prev + 1)
              setFoundDiffs([])
              setWrongTaps(0)
              setHintUsed(false)
              setShowHint(false)
              setStartTime(Date.now())
              setTimeout(() => {
                speak(`第${round + 1}關，主題是${themeLabels[puzzle.theme]}，找出${puzzle.diffCount}個不同！`)
              }, 300)
            }, 1500)
          }, 500)
        } else {
          setTimeout(() => {
            setGamePhase('result')
            const totalWrong = newResults.reduce((s, r) => s + r.wrongTaps, 0)
            if (totalWrong === 0) {
              speak('全部完成了！你的觀察力非常敏銳，太厲害了！')
            } else {
              speak(`全部完成了！你總共答錯了${totalWrong}次，繼續加油！`)
            }
          }, 800)
        }
      } else {
        speak('找到一個！')
      }
    } else {
      setWrongTaps(prev => prev + 1)
      setFlashCell({ idx, type: 'wrong' })
      setTimeout(() => setFlashCell(null), 500)
      playSound('error')
    }
  }

  const handleHint = () => {
    if (hintUsed || !puzzleData) return
    setHintUsed(true)
    setShowHint(true)
    speak('提示：不同的格子會閃爍三秒鐘！')
    setTimeout(() => setShowHint(false), 3000)
  }

  const playSound = (type) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      if (type === 'success') {
        ;[523, 659, 784].forEach((freq, i) => {
          setTimeout(() => {
            const o = ctx.createOscillator()
            const g = ctx.createGain()
            o.frequency.value = freq
            o.type = 'sine'
            g.gain.value = 0.08
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
            o.connect(g); g.connect(ctx.destination)
            o.start(); o.stop(ctx.currentTime + 0.2)
          }, i * 100)
        })
      } else {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.frequency.value = 200; o.type = 'square'
        g.gain.value = 0.06
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
        o.connect(g); g.connect(ctx.destination)
        o.start(); o.stop(ctx.currentTime + 0.25)
      }
    } catch(e) {}
  }

  const handleGoHome = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    navigate('/')
  }

  const restartGame = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    setGamePhase('start')
    setPuzzleData(null)
    setFoundDiffs([])
    setWrongTaps(0)
    setRoundResults([])
    setHintUsed(false)
    setShowHint(false)
  }

  const renderGrid = (grid, isRight = false) => (
    <div className="sd-grid">
      {grid.map((emoji, idx) => {
        const isFound = isRight && foundDiffs.includes(idx)
        const isFlash = flashCell && flashCell.idx === idx && isRight
        const isHintTarget = showHint && isRight && puzzleData.diffIndices.includes(idx) && !foundDiffs.includes(idx)
        return (
          <button
            key={idx}
            className={[
              'sd-cell',
              isRight ? 'sd-cell--clickable' : '',
              isFound ? 'sd-cell--found' : '',
              isFlash && flashCell.type === 'correct' ? 'sd-cell--flash-correct' : '',
              isFlash && flashCell.type === 'wrong' ? 'sd-cell--flash-wrong' : '',
              isHintTarget ? 'sd-cell--hint' : '',
            ].filter(Boolean).join(' ')}
            onClick={isRight ? () => handleCellClick(idx) : undefined}
            disabled={!isRight}
          >
            <span className="sd-cell__emoji">{emoji}</span>
            {isFound && <span className="sd-cell__check">&#10003;</span>}
          </button>
        )
      })}
    </div>
  )

  return (
    <GameWrapper
      gameId="spot-difference"
      gameName="大家來找碴"
      gameEmoji="🔍"
      categoryLabel="注意力訓練"
    >
      <div className="spot-difference">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon">&#128269;</div>
                <h2>大家來找碴</h2>
                <div className="intro-card__divider" />

                <div className="intro-rules">
                  <div className="intro-rule">
                    <span className="intro-rule__icon">&#128064;</span>
                    <div className="intro-rule__text">
                      <strong>玩法：</strong>左右兩邊各有一張圖，看起來幾乎一樣
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">&#128073;</span>
                    <div className="intro-rule__text">
                      <strong>操作：</strong>在<strong>右邊的圖</strong>中，點一下跟左邊不一樣的格子
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">&#127942;</span>
                    <div className="intro-rule__text">
                      <strong>目標：</strong>每關找出 <strong>3</strong> 個不同，共 <strong>{TOTAL_ROUNDS}</strong> 關
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">&#128161;</span>
                    <div className="intro-rule__text">
                      <strong>小提示：</strong>找不到的話，可以按「提示」按鈕幫忙
                    </div>
                  </div>
                </div>

                <div className="intro-demo">
                  <p className="intro-demo__title">範例：</p>
                  <div className="intro-demo__example">
                    <span className="intro-demo__item">&#127822; &#127818; &#127819;</span>
                    <span className="intro-demo__vs">VS</span>
                    <span className="intro-demo__item">&#127822; <strong className="intro-demo__diff">&#127820;</strong> &#127819;</span>
                  </div>
                  <p className="intro-demo__note">&#9757; 中間那個不一樣！點它就對了</p>
                </div>
              </div>

              <div className="start-button-area">
                <VoiceButton onClick={startGame} variant="primary" size="lg" emoji="👀" autoSpeak={false}>
                  準備好了，開始找碴！
                </VoiceButton>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'playing' && puzzleData && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="game-status-bar">
                <span className="game-status-bar__round">第 {round} / {TOTAL_ROUNDS} 關</span>
                <span className="game-status-bar__theme">{themeLabels[puzzleData.theme]}</span>
                <span className="game-status-bar__found">
                  已找到 {foundDiffs.length} / {puzzleData.diffCount}
                </span>
              </div>

              <div className="sd-comparison">
                <div className="sd-side">
                  <div className="sd-side__label">&#128313; 原圖</div>
                  {renderGrid(puzzleData.baseGrid, false)}
                </div>
                <div className="sd-divider">VS</div>
                <div className="sd-side">
                  <div className="sd-side__label">&#128073; 點這邊</div>
                  {renderGrid(puzzleData.modifiedGrid, true)}
                </div>
              </div>

              <div className="game-controls-row">
                <button
                  className={`hint-btn ${hintUsed ? 'hint-btn--used' : ''}`}
                  onClick={handleHint}
                  disabled={hintUsed}
                >
                  &#128161; {hintUsed ? '已使用' : '提示'}
                </button>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'result' && (
          <div className="game-phase game-phase--result">
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon">&#127881;</div>
                <h2>全部完成！</h2>
                <div className="result-card__divider" />

                <div className="result-rounds">
                  {roundResults.map((r, i) => (
                    <div key={i} className="result-round-item">
                      <span className="result-round-item__label">第 {i + 1} 關</span>
                      <span className="result-round-item__stats">
                        {r.wrongTaps === 0 ? '⭐ 零失誤' : `錯 ${r.wrongTaps} 次`}
                        {r.hintUsed ? ' 💡用了提示' : ''}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="result-encouragement">
                  {roundResults.every(r => r.wrongTaps === 0)
                    ? '觀察力一級棒！您的注意力非常集中！'
                    : '很好的表現！多練習觀察力會越來越敏銳！'}
                </div>
              </div>

              <div className="result-actions">
                <VoiceButton onClick={restartGame} variant="primary" size="lg" emoji="🔄" autoSpeak={false}>
                  再玩一次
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

export default SpotDifference
