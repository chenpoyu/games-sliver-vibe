import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import './GameWrapper.scss'

/**
 * GameWrapper - 遊戲包裝器（護照內頁風格, WCAG 2.1 AA）
 * 統一處理遊戲的追蹤邏輯、語音朗讀和樣式
 */
const GameWrapper = ({
  gameId,
  gameName,
  gameEmoji = '🎮',
  categoryLabel = '認知訓練',
  onStartGame,
  onEndGame,
  children,
  showHeader = true
}) => {
  const navigate = useNavigate()
  const { activeProfile, logGameAction } = useUser()
  const [startTime] = useState(Date.now())

  // 遊戲開始時記錄
  useEffect(() => {
    const startGame = async () => {
      await logGameAction(gameId, gameName, 'start', {
        startTime: new Date().toISOString()
      })
      if (onStartGame) {
        onStartGame()
      }
    }
    startGame()
  }, [gameId, gameName, logGameAction, onStartGame])

  // 處理遊戲結束
  const handleGameEnd = async (result) => {
    const endTime = Date.now()
    const duration = Math.round((endTime - startTime) / 1000) // 轉換為秒

    await logGameAction(gameId, gameName, 'complete', {
      result,
      duration,
      endTime: new Date().toISOString()
    })

    if (onEndGame) {
      onEndGame(result)
    }
  }

  return (
    <div className="game-wrapper" role="main" aria-label={`${gameName}遊戲頁面`}>
      {/* 跳轉到主內容的無障礙連結 */}
      <a href="#game-content" className="skip-to-content">
        跳到遊戲內容
      </a>

      {showHeader && (
        <header className="game-wrapper__header" role="banner">
          <button
            className="game-wrapper__back"
            onClick={() => navigate('/')}
            aria-label="返回首頁"
          >
            ← 返回
          </button>
          <div className="game-wrapper__title-area">
            <span className="game-wrapper__emoji" aria-hidden="true">{gameEmoji}</span>
            <div>
              <h1 className="game-wrapper__title">{gameName}</h1>
              <span className="game-wrapper__category">{categoryLabel}</span>
            </div>
          </div>
          <div className="game-wrapper__player" aria-label={`目前玩家：${activeProfile?.name}`}>
            <span className="game-wrapper__player-avatar" aria-hidden="true">{activeProfile?.avatar}</span>
            <span className="game-wrapper__player-name">{activeProfile?.name}</span>
          </div>
        </header>
      )}

      <div className="game-wrapper__content" id="game-content" tabIndex="-1">
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, { onGameEnd: handleGameEnd })
          }
          return child
        })}
      </div>
    </div>
  )
}

export default GameWrapper
