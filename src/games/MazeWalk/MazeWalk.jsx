import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../contexts/UserContext'
import GameWrapper from '../../components/GameWrapper'
import VoiceButton from '../../components/VoiceButton'
import '../shared/SharedGame.scss'
import './MazeWalk.scss'

/**
 * BFS to check if a path exists from start to end, avoiding walls.
 */
const bfs = (size, walls, start, end) => {
  const wallSet = new Set(walls.map(([r, c]) => `${r},${c}`))
  const visited = new Set()
  const queue = [[...start]]
  visited.add(`${start[0]},${start[1]}`)
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]]
  while (queue.length > 0) {
    const [r, c] = queue.shift()
    if (r === end[0] && c === end[1]) return true
    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      const key = `${nr},${nc}`
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !wallSet.has(key) && !visited.has(key)) {
        visited.add(key)
        queue.push([nr, nc])
      }
    }
  }
  return false
}

/**
 * Generate a random maze that is guaranteed solvable via BFS validation.
 * Places walls randomly, then checks solvability. Retries if unsolvable.
 */
const generateSolvableMaze = () => {
  const size = 5
  const start = [0, 0]
  const end = [4, 4]
  const protectedCells = new Set([`${start[0]},${start[1]}`, `${end[0]},${end[1]}`])

  for (let attempt = 0; attempt < 50; attempt++) {
    const wallCount = 6 + Math.floor(Math.random() * 4) // 6~9 walls
    const walls = []
    const candidates = []

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!protectedCells.has(`${r},${c}`)) {
          candidates.push([r, c])
        }
      }
    }

    // Shuffle and pick walls
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
    }
    for (let i = 0; i < Math.min(wallCount, candidates.length); i++) {
      walls.push(candidates[i])
    }

    if (bfs(size, walls, start, end)) {
      return { size, walls, start, end }
    }
  }

  // Failsafe: minimal walls that are always solvable
  return {
    size,
    walls: [[0, 2], [1, 2], [2, 2], [3, 0], [3, 4]],
    start,
    end,
  }
}

const MazeWalk = () => {
  const navigate = useNavigate()
  const { logGameAction } = useUser()
  const [gamePhase, setGamePhase] = useState('start')
  const [maze, setMaze] = useState(null)
  const [playerPos, setPlayerPos] = useState([0, 0])
  const [path, setPath] = useState([])
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const TOTAL_ROUNDS = 3

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-TW'; u.rate = 0.7; u.pitch = 1
    window.speechSynthesis.speak(u)
  }, [])

  useEffect(() => {
    if (gamePhase === 'start') {
      const t = setTimeout(() => speak('歡迎來到迷宮散步！點擊旁邊的格子，引導小人走到終點。準備好就按開始！'), 600)
      return () => clearTimeout(t)
    }
  }, [gamePhase, speak])

  const initMaze = useCallback(() => {
    const generated = generateSolvableMaze()
    setMaze(generated)
    setPlayerPos([...generated.start])
    setPath([[...generated.start]])
    setMoves(0)
  }, [])

  const startGame = async () => {
    window.speechSynthesis?.cancel()
    setRound(1); setScore(0)
    initMaze()
    await logGameAction('maze-walk', '迷宮散步', 'start', {})
    setGamePhase('playing')
    speak('點擊旁邊的格子來移動')
  }

  const isWall = (r, c) => {
    if (!maze) return false
    return maze.walls.some(w => w[0] === r && w[1] === c)
  }

  const isAdjacent = (r, c) => {
    const [pr, pc] = playerPos
    const dr = Math.abs(r - pr)
    const dc = Math.abs(c - pc)
    return (dr + dc === 1)
  }

  const handleCellClick = (r, c) => {
    if (!isAdjacent(r, c) || isWall(r, c)) return
    if (r < 0 || r >= maze.size || c < 0 || c >= maze.size) return
    const newPos = [r, c]
    setPlayerPos(newPos)
    setPath(p => [...p, newPos])
    setMoves(m => m + 1)
    if (r === maze.end[0] && c === maze.end[1]) {
      setScore(s => s + 1)
      speak('太棒了！走到終點了！')
      setTimeout(() => {
        if (round < TOTAL_ROUNDS) {
          setRound(prev => prev + 1)
          initMaze()
          speak(`第 ${round + 1} 關`)
        } else {
          finishGame(score + 1)
        }
      }, 1500)
    }
  }

  const finishGame = async (finalScore) => {
    await logGameAction('maze-walk', '迷宮散步', 'complete', { score: finalScore, total: TOTAL_ROUNDS })
    setGamePhase('result')
    speak(`遊戲結束！你完成了 ${finalScore} 個迷宮`)
  }

  return (
    <GameWrapper gameName="迷宮散步" gameEmoji="🏞️" onBack={() => navigate('/')}>
      <div className="simple-game" role="region" aria-label="迷宮散步遊戲區">
        {gamePhase === 'start' && (
          <div className="game-phase game-phase--start">
            <div className="phase-content">
              <div className="intro-card">
                <div className="intro-card__icon" aria-hidden="true">🏞️</div>
                <h2>迷宮散步</h2>
                <div className="intro-card__divider" />
                <div className="intro-rules">
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">👆</span><span className="intro-rule__text">點擊<strong>旁邊的格子</strong>移動</span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🧱</span><span className="intro-rule__text">避開<strong>牆壁</strong>（深色格子）</span></div>
                  <div className="intro-rule"><span className="intro-rule__icon" aria-hidden="true">🏁</span><span className="intro-rule__text">走到<strong>終點</strong>就過關</span></div>
                </div>
              </div>
              <div className="start-button-area">
                <VoiceButton text="▶️ 開始遊戲" voiceText="開始遊戲" onClick={startGame} size="large" variant="primary" ariaLabel="開始迷宮散步遊戲" />
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'playing' && maze && (
          <div className="game-phase game-phase--playing">
            <div className="phase-content">
              <div className="round-badge" aria-live="polite">第 {round} / {TOTAL_ROUNDS} 關</div>
              <h2>點擊旁邊的格子來移動 🚶</h2>
              <div className="game-stats-bar">
                <div>步數：<span>{moves}</span></div>
              </div>
              <div className="maze-grid" role="grid" aria-label="迷宮" style={{ gridTemplateColumns: `repeat(${maze.size}, 1fr)` }}>
                {Array.from({ length: maze.size }, (_, r) =>
                  Array.from({ length: maze.size }, (_, c) => {
                    const isPlayer = playerPos[0] === r && playerPos[1] === c
                    const isEnd = maze.end[0] === r && maze.end[1] === c
                    const wall = isWall(r, c)
                    const adj = isAdjacent(r, c) && !wall
                    return (
                      <button key={`${r}-${c}`}
                        className={`maze-cell ${wall ? 'maze-cell--wall' : ''} ${isPlayer ? 'maze-cell--player' : ''} ${isEnd ? 'maze-cell--end' : ''} ${adj ? 'maze-cell--adjacent' : ''}`}
                        onClick={() => handleCellClick(r, c)}
                        disabled={wall || !adj}
                        aria-label={isPlayer ? '你的位置' : isEnd ? '終點' : wall ? '牆壁' : `格子 ${r+1},${c+1}`}>
                        {isPlayer && '🧑'}
                        {isEnd && !isPlayer && '🏁'}
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        )}
        {gamePhase === 'result' && (
          <div className="game-phase game-phase--result">
            <div className="phase-content">
              <div className="result-card">
                <div className="result-icon" aria-hidden="true">{score >= TOTAL_ROUNDS ? '🏆' : '👍'}</div>
                <div className="result-score">完成 {score} / {TOTAL_ROUNDS} 個迷宮</div>
                <div className="result-card__divider" />
                <div className="result-encouragement">{score >= TOTAL_ROUNDS ? '迷宮高手！太厲害了！' : '做得很好！多走走對腦力有幫助！'}</div>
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

export default MazeWalk
