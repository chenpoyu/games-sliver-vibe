import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import './IdiomGame.scss'

const IdiomGame = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [startTime] = useState(Date.now())
  const [transitioning, setTransitioning] = useState(false)

  // 大幅擴充成語題庫
  const allIdioms = useMemo(() => [
    { full: '吉祥如意', blankIndex: 1, options: ['祥', '樣', '想', '香'], hint: '形容一切順利、美好' },
    { full: '龍鳳呈祥', blankIndex: 2, options: ['呈', '城', '承', '澄'], hint: '龍和鳳在一起，代表喜慶' },
    { full: '恭喜發財', blankIndex: 2, options: ['發', '法', '罰', '乏'], hint: '過年常說的祝福語' },
    { full: '歲歲平安', blankIndex: 1, options: ['歲', '隨', '雖', '碎'], hint: '年年都平安的意思' },
    { full: '大吉大利', blankIndex: 2, options: ['大', '帶', '待', '袋'], hint: '非常幸運和順利' },
    { full: '心想事成', blankIndex: 1, options: ['想', '向', '響', '鄉'], hint: '心裡想的事都能成真' },
    { full: '萬事如意', blankIndex: 0, options: ['萬', '灣', '晚', '碗'], hint: '所有事情都順心如意' },
    { full: '步步高升', blankIndex: 2, options: ['高', '告', '搞', '稿'], hint: '形容一步一步往上走' },
    { full: '花好月圓', blankIndex: 1, options: ['好', '號', '毫', '豪'], hint: '形容美滿幸福' },
    { full: '福星高照', blankIndex: 0, options: ['福', '服', '夫', '付'], hint: '好運氣照耀著自己' },
    { full: '事半功倍', blankIndex: 2, options: ['功', '工', '公', '宮'], hint: '做事效率高' },
    { full: '一帆風順', blankIndex: 1, options: ['帆', '翻', '凡', '反'], hint: '船帆乘風，一路順利' },
    { full: '天長地久', blankIndex: 2, options: ['地', '弟', '帝', '第'], hint: '像天地一樣長久' },
    { full: '笑口常開', blankIndex: 2, options: ['常', '長', '場', '唱'], hint: '總是笑嘻嘻的' },
    { full: '四季平安', blankIndex: 0, options: ['四', '思', '私', '司'], hint: '一年四季都平安' },
    { full: '五福臨門', blankIndex: 1, options: ['福', '服', '府', '夫'], hint: '五種福氣一起來' },
    { full: '喜氣洋洋', blankIndex: 1, options: ['氣', '器', '棄', '七'], hint: '形容歡樂的氛圍' },
    { full: '金玉滿堂', blankIndex: 1, options: ['玉', '育', '遇', '語'], hint: '家裡充滿財寶' },
    { full: '招財進寶', blankIndex: 2, options: ['進', '近', '盡', '勁'], hint: '把財寶招來的意思' },
    { full: '年年有餘', blankIndex: 2, options: ['有', '又', '友', '右'], hint: '每年都有多餘的東西' },
    { full: '和氣生財', blankIndex: 1, options: ['氣', '器', '棄', '汽'], hint: '待人和善就會有財運' },
    { full: '三陽開泰', blankIndex: 1, options: ['陽', '洋', '羊', '養'], hint: '新年帶來好運' },
    { full: '百年好合', blankIndex: 2, options: ['好', '號', '浩', '豪'], hint: '祝福新人白頭偕老' },
    { full: '馬到成功', blankIndex: 2, options: ['成', '城', '誠', '乘'], hint: '一去就能成功' },
    { full: '風調雨順', blankIndex: 2, options: ['雨', '語', '予', '遇'], hint: '天氣好，五穀豐收' },
  ], [])

  // 隨機抽取並打亂題目
  const [gameIdioms, setGameIdioms] = useState([])
  const TOTAL_ROUNDS = 8

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.7
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }, [])

  // 進入時語音導覽
  useEffect(() => {
    if (gamePhase === 'start') {
      const timer = setTimeout(() => {
        speak('歡迎來到成語填字遊戲！每道題目會顯示一個成語，其中有一個字被藏起來了。請從四個選項中選出正確的字。如果不確定，可以按提示按鈕。準備好就按開始吧！')
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [gamePhase, speak])

  // 初始化遊戲題目
  const initGame = () => {
    const shuffled = [...allIdioms].sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, TOTAL_ROUNDS).map((idiom) => {
      // 打亂選項順序
      const shuffledOptions = [...idiom.options].sort(() => Math.random() - 0.5)
      return { ...idiom, options: shuffledOptions }
    })
    setGameIdioms(selected)
  }

  const currentIdiom = gameIdioms[currentRoundIndex]

  const startGame = async () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    initGame()
    await logGameAction('idiom', '成語填字接龍', 'start', {})
    setGamePhase('playing')
    setCurrentRoundIndex(0)
    setScore(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setShowHint(false)
    setHintsUsed(0)
  }

  // 播報當前題目
  useEffect(() => {
    if (gamePhase === 'playing' && currentIdiom && !showResult) {
      const chars = currentIdiom.full.split('')
      chars[currentIdiom.blankIndex] = '什麼'
      const timer = setTimeout(() => {
        speak(`第${currentRoundIndex + 1}題。${chars.join('')}？請選出正確的字。`)
      }, 400)
      return () => clearTimeout(timer)
    }
  }, [gamePhase, currentRoundIndex, currentIdiom, showResult, speak])

  const handleSelectAnswer = async (option) => {
    if (showResult || !currentIdiom) return
    setSelectedAnswer(option)

    const correctChar = currentIdiom.full[currentIdiom.blankIndex]
    const isCorrect = option === correctChar

    await logGameAction('idiom', '成語填字接龍', 'answer_submit', {
      correct: isCorrect, answer: option, blank: correctChar, idiom: currentIdiom.full
    })

    setShowResult(true)

    if (isCorrect) {
      setScore((prev) => prev + 1)
      playSuccessSound()
      speak(`答對了！${currentIdiom.full}。`)
    } else {
      playErrorSound()
      speak(`可惜，正確答案是${correctChar}。${currentIdiom.full}。`)
    }
  }

  const handleHint = () => {
    if (showHint) return
    setShowHint(true)
    setHintsUsed((prev) => prev + 1)
    speak(`提示：${currentIdiom.hint}`)
  }

  const nextRound = () => {
    if (currentRoundIndex < TOTAL_ROUNDS - 1) {
      setTransitioning(true)
      setTimeout(() => {
        setCurrentRoundIndex((prev) => prev + 1)
        setSelectedAnswer(null)
        setShowResult(false)
        setShowHint(false)
        setTransitioning(false)
      }, 400)
    } else {
      endGame()
    }
  }

  const endGame = async () => {
    const duration = Math.round((Date.now() - startTime) / 1000)
    const finalScore = score + (selectedAnswer === currentIdiom?.full[currentIdiom?.blankIndex] ? 1 : 0)
    await logGameAction('idiom', '成語填字接龍', 'complete', {
      finalScore, totalRounds: TOTAL_ROUNDS, hintsUsed, duration
    })
    setResult({ score: finalScore, totalRounds: TOTAL_ROUNDS, hintsUsed, duration })
    setGamePhase('result')

    setTimeout(() => {
      const pct = Math.round((finalScore / TOTAL_ROUNDS) * 100)
      if (pct === 100) speak('太厲害了！全部答對！滿分！')
      else if (pct >= 60) speak(`做得好！答對了${finalScore}題，繼續加油！`)
      else speak(`答對了${finalScore}題，多練習幾次會更棒！`)
    }, 500)
  }

  const restartGame = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    setGamePhase('start')
    setCurrentRoundIndex(0)
    setScore(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setShowHint(false)
    setHintsUsed(0)
  }

  const handleGoHome = () => {
    window.speechSynthesis && window.speechSynthesis.cancel()
    navigate('/')
  }

  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const notes = [523, 659, 784]
      notes.forEach((freq, i) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator()
          const gain = audioCtx.createGain()
          osc.frequency.value = freq
          osc.type = 'sine'
          gain.gain.value = 0.1
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15)
          osc.connect(gain)
          gain.connect(audioCtx.destination)
          osc.start()
          osc.stop(audioCtx.currentTime + 0.15)
        }, i * 120)
      })
    } catch (e) {}
  }

  const playErrorSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.frequency.value = 200
      osc.type = 'square'
      gain.gain.value = 0.1
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.3)
    } catch (e) {}
  }

  // 渲染成語顯示（隱藏答案字）
  const renderIdiomDisplay = () => {
    if (!currentIdiom) return null
    return currentIdiom.full.split('').map((char, idx) => {
      if (idx === currentIdiom.blankIndex) {
        // 空格位置
        if (showResult && selectedAnswer) {
          const correctChar = currentIdiom.full[currentIdiom.blankIndex]
          const isCorrect = selectedAnswer === correctChar
          return (
            <span key={idx} className={`idiom-char idiom-char--answer ${isCorrect ? 'idiom-char--correct' : 'idiom-char--wrong'}`}>
              {correctChar}
            </span>
          )
        }
        return <span key={idx} className="idiom-char idiom-char--blank">？</span>
      }
      return <span key={idx} className="idiom-char">{char}</span>
    })
  }

  return (
    <GameWrapper
      gameId="idiom"
      gameName="成語填字接龍"
      gameEmoji="📚"
      categoryLabel="語言能力訓練"
    >
      <div className="idiom-game">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon">📚</div>
                <h2>成語填字遊戲</h2>
                <div className="intro-card__divider" />

                <div className="intro-rules">
                  <div className="intro-rule">
                    <span className="intro-rule__icon">📝</span>
                    <div className="intro-rule__text">
                      <strong>玩法：</strong>每個成語會藏起一個字，從四個選項中找出正確的字
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">💡</span>
                    <div className="intro-rule__text">
                      <strong>提示：</strong>不確定時可以按「提示」按鈕取得線索
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🎯</span>
                    <div className="intro-rule__text">
                      <strong>題數：</strong>共 {TOTAL_ROUNDS} 題，每次題目都不一樣
                    </div>
                  </div>
                  <div className="intro-rule">
                    <span className="intro-rule__icon">🔊</span>
                    <div className="intro-rule__text">
                      <strong>語音：</strong>系統會用語音唸出每一題，仔細聽喔！
                    </div>
                  </div>
                </div>

                <div className="intro-demo">
                  <p className="intro-demo__title">範例：</p>
                  <div className="intro-demo__example">
                    <span className="idiom-char">心</span>
                    <span className="idiom-char idiom-char--blank">？</span>
                    <span className="idiom-char">事</span>
                    <span className="idiom-char">成</span>
                  </div>
                  <p className="intro-demo__answer">答案是「想」→ 心想事成</p>
                </div>
              </div>

              <div className="start-button-area">
                <VoiceButton onClick={startGame} variant="primary" size="lg" emoji="👆" autoSpeak={false}>
                  準備好了，開始！
                </VoiceButton>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'playing' && currentIdiom && (
          <div className={`game-phase game-phase--playing ${transitioning ? 'game-phase--transitioning' : ''}`}>
            <div className="phase-content">
              <div className="game-header">
                <div className="progress">
                  <span className="progress__text">
                    第 {currentRoundIndex + 1} / {TOTAL_ROUNDS} 題
                  </span>
                  <div className="progress-bar">
                    <div className="progress-bar__fill" style={{ width: `${((currentRoundIndex + 1) / TOTAL_ROUNDS) * 100}%` }} />
                  </div>
                </div>
                <div className="score-display">
                  <span className="score-display__icon">⭐</span>
                  <span className="score-display__value">{score}</span>
                </div>
              </div>

              <div className="idiom-container">
                <h3 className="idiom-title">請找出缺少的字</h3>

                <div className="idiom-display">
                  <div className="idiom-text">
                    {renderIdiomDisplay()}
                  </div>
                </div>

                <div className="options-grid">
                  {currentIdiom.options.map((option, idx) => {
                    const correctChar = currentIdiom.full[currentIdiom.blankIndex]
                    let btnVariant = 'primary'
                    let btnClass = 'option-btn'

                    if (showResult) {
                      if (option === correctChar) {
                        btnVariant = 'success'
                        btnClass += ' option-btn--correct'
                      } else if (option === selectedAnswer) {
                        btnVariant = 'warning'
                        btnClass += ' option-btn--wrong'
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectAnswer(option)}
                        disabled={showResult}
                        className={`${btnClass} ${selectedAnswer === option ? 'option-btn--selected' : ''}`}
                        data-variant={btnVariant}
                      >
                        <span className="option-btn__char">{option}</span>
                      </button>
                    )
                  })}
                </div>

                {showResult && (
                  <div className={`answer-feedback ${selectedAnswer === currentIdiom.full[currentIdiom.blankIndex] ? 'answer-feedback--correct' : 'answer-feedback--wrong'}`}>
                    <div className="answer-feedback__icon">
                      {selectedAnswer === currentIdiom.full[currentIdiom.blankIndex] ? '✅' : '💡'}
                    </div>
                    <div className="answer-feedback__text">
                      {selectedAnswer === currentIdiom.full[currentIdiom.blankIndex]
                        ? (<><strong>答對了！</strong> {currentIdiom.full} — {currentIdiom.hint}</>)
                        : (<><strong>正確答案：{currentIdiom.full[currentIdiom.blankIndex]}</strong><br/>{currentIdiom.full} — {currentIdiom.hint}</>)
                      }
                    </div>
                  </div>
                )}

                {!showResult && (
                  <div className="hint-area">
                    <button
                      onClick={handleHint}
                      disabled={showHint}
                      className={`hint-button ${showHint ? 'hint-button--used' : ''}`}
                    >
                      💡 {showHint ? '提示已顯示' : '需要提示'}
                    </button>
                    {showHint && (
                      <p className="hint-text">{currentIdiom.hint}</p>
                    )}
                  </div>
                )}

                {showResult && (
                  <div className="next-button-area">
                    <VoiceButton
                      onClick={nextRound}
                      variant="primary"
                      size="lg"
                      emoji={currentRoundIndex === TOTAL_ROUNDS - 1 ? '🏆' : '👉'}
                      autoSpeak={false}
                    >
                      {currentRoundIndex === TOTAL_ROUNDS - 1 ? '查看成績' : '下一題'}
                    </VoiceButton>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'result' && result && (
          <div className={`game-phase game-phase--result ${
            result.score === result.totalRounds ? 'game-phase--perfect' :
            result.score >= Math.ceil(result.totalRounds / 2) ? 'game-phase--good' :
            'game-phase--ok'
          }`}>
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon">
                  {result.score === result.totalRounds ? '🏆' :
                   result.score >= Math.ceil(result.totalRounds * 0.7) ? '🌟' : '📖'}
                </div>
                <h2>
                  {result.score === result.totalRounds ? '完美通關！' :
                   result.score >= Math.ceil(result.totalRounds * 0.7) ? '表現優秀！' : '繼續加油！'}
                </h2>
                <div className="result-card__divider" />

                <div className="result-score-circle">
                  <div className="result-score-circle__number">{result.score}</div>
                  <div className="result-score-circle__total">/ {result.totalRounds}</div>
                </div>

                <div className="result-detail-stats">
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">✅ 正確</span>
                    <span className="result-stat-item__value">{result.score} 題</span>
                  </div>
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">💡 提示</span>
                    <span className="result-stat-item__value">{result.hintsUsed} 次</span>
                  </div>
                  <div className="result-stat-item">
                    <span className="result-stat-item__label">⏱️ 耗時</span>
                    <span className="result-stat-item__value">{result.duration} 秒</span>
                  </div>
                </div>

                <div className="result-encouragement">
                  {result.score === result.totalRounds
                    ? '太了不起了！您的成語知識非常豐富！'
                    : result.score >= Math.ceil(result.totalRounds * 0.7)
                    ? '表現得很好！再多練習就能滿分了！'
                    : '成語是中華文化的智慧，多練習就會越來越熟悉！'}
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

export default IdiomGame
