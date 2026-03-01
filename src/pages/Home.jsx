import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import VoiceButton from '../components/VoiceButton'
import './Home.scss'

const Home = () => {
  const navigate = useNavigate()
  const { activeProfile, switchProfile, profiles } = useUser()
  const [showProfileSelect, setShowProfileSelect] = useState(!activeProfile)

  const games = [
    {
      id: 'grocery',
      name: '超市採買清單',
      emoji: '🛒',
      description: '考驗你的記憶力',
      category: '記憶力',
      categoryIcon: '🧠',
      path: '/games/grocery',
      color: '#E8725C'
    },
    {
      id: 'spot-difference',
      name: '大家來找碴',
      emoji: '🔍',
      description: '尋找不同之處',
      category: '注意力',
      categoryIcon: '👁️',
      path: '/games/spot-difference',
      color: '#5C9CE8'
    },
    {
      id: 'whack-mole',
      name: '反應力訓練',
      emoji: '🎯',
      description: '快速反應點擊訓練',
      category: '手眼協調',
      categoryIcon: '🖐️',
      path: '/games/whack-mole',
      color: '#5CC88A'
    },
    {
      id: 'idiom-game',
      name: '成語填字接龍',
      emoji: '📚',
      description: '中文成語學習',
      category: '語言能力',
      categoryIcon: '💬',
      path: '/games/idiom',
      color: '#C88A5C'
    },
    {
      id: 'color-match',
      name: '顏色配對',
      emoji: '🎨',
      description: '顏色記憶與辨識',
      category: '記憶力',
      categoryIcon: '🧠',
      path: '/games/color-match',
      color: '#9B59B6'
    },
    {
      id: 'number-sort',
      name: '數字排排看',
      emoji: '🔢',
      description: '由小到大排列數字',
      category: '邏輯力',
      categoryIcon: '🧩',
      path: '/games/number-sort',
      color: '#3498DB'
    },
    {
      id: 'word-pair',
      name: '詞語配對',
      emoji: '🔗',
      description: '找出相關詞語配對',
      category: '語言能力',
      categoryIcon: '💬',
      path: '/games/word-pair',
      color: '#E67E22'
    },
    {
      id: 'rhythm-tap',
      name: '節奏拍拍',
      emoji: '🥁',
      description: '跟著節奏點擊',
      category: '手眼協調',
      categoryIcon: '🖐️',
      path: '/games/rhythm-tap',
      color: '#E74C3C'
    },
    {
      id: 'daily-quiz',
      name: '每日常識問答',
      emoji: '❓',
      description: '生活常識問答題',
      category: '知識力',
      categoryIcon: '📖',
      path: '/games/daily-quiz',
      color: '#1ABC9C'
    },
    {
      id: 'card-flip',
      name: '翻牌記憶',
      emoji: '🃏',
      description: '翻牌找出配對',
      category: '記憶力',
      categoryIcon: '🧠',
      path: '/games/card-flip',
      color: '#F39C12'
    },
    {
      id: 'shape-match',
      name: '形狀配對',
      emoji: '🔷',
      description: '辨識與配對形狀',
      category: '注意力',
      categoryIcon: '👁️',
      path: '/games/shape-match',
      color: '#2ECC71'
    },
    {
      id: 'breathing',
      name: '呼吸放鬆',
      emoji: '🌬️',
      description: '跟著節奏呼吸放鬆',
      category: '身心調適',
      categoryIcon: '🧘',
      path: '/games/breathing',
      color: '#85C1E9'
    },
    {
      id: 'maze-walk',
      name: '迷宮散步',
      emoji: '🏞️',
      description: '引導角色走出迷宮',
      category: '邏輯力',
      categoryIcon: '🧩',
      path: '/games/maze-walk',
      color: '#58D68D'
    },
    {
      id: 'emotion-read',
      name: '表情猜猜',
      emoji: '😊',
      description: '辨識表情與情緒',
      category: '社交認知',
      categoryIcon: '🤝',
      path: '/games/emotion-read',
      color: '#FF8C94'
    },
    {
      id: 'season-sort',
      name: '四季分類',
      emoji: '🌸',
      description: '將物品歸類到正確季節',
      category: '知識力',
      categoryIcon: '📖',
      path: '/games/season-sort',
      color: '#F0B27A'
    },
    {
      id: 'sound-match',
      name: '聲音配對',
      emoji: '🔔',
      description: '聆聽並配對相同聲音',
      category: '聽覺注意',
      categoryIcon: '👂',
      path: '/games/sound-match',
      color: '#BB8FCE'
    }
  ]

  const handleSelectProfile = (profileId) => {
    switchProfile(profileId)
    setShowProfileSelect(false)
  }

  const handleNavigateToGame = (gamePath) => {
    if (activeProfile) {
      navigate(gamePath)
    }
  }

  const handleSwitchProfile = () => {
    setShowProfileSelect(true)
  }

  const handleCreateProfile = () => {
    navigate('/create-profile')
  }

  if (showProfileSelect && profiles.length > 0) {
    return (
      <div className="home home--profile-select" role="main" aria-label="選擇使用者護照">
        <a href="#profile-list" className="skip-to-content">跳到護照選擇</a>
        <div className="home__passport-cover">
          <div className="home__passport-emblem" aria-hidden="true">🌿</div>
          <h1>銀髮益智護照</h1>
          <p className="home__passport-subtitle">SilverVibe 快樂動腦平台</p>
          <div className="home__passport-divider" aria-hidden="true" />
          <p className="home__subtitle">請選擇你的護照</p>
        </div>

        <div className="home__profiles" id="profile-list" role="list" aria-label="護照列表">
          {profiles.map((profile, index) => (
            <div key={profile.id} className="profile-card" role="listitem" style={{ animationDelay: `${index * 0.1}s` }}>
              <VoiceButton
                onClick={() => handleSelectProfile(profile.id)}
                variant="primary"
                size="lg"
                emoji={profile.avatar}
                speakText={`選擇 ${profile.name}`}
                autoSpeak={false}
                ariaLabel={`選擇護照：${profile.name}`}
              >
                {profile.name}
              </VoiceButton>
            </div>
          ))}
        </div>

        <div className="home__action">
          <VoiceButton
            onClick={handleCreateProfile}
            variant="secondary"
            size="lg"
            emoji="➕"
            speakText="新建護照"
            ariaLabel="新建護照"
          >
            新建護照
          </VoiceButton>
        </div>
      </div>
    )
  }

  if (!activeProfile) {
    return (
      <div className="home home--empty" role="main" aria-label="歡迎頁面">
        <div className="home__passport-cover">
          <div className="home__passport-emblem" aria-hidden="true">🌿</div>
          <h1>銀髮益智護照</h1>
          <p className="home__passport-subtitle">SilverVibe 快樂動腦平台</p>
          <div className="home__passport-divider" aria-hidden="true" />
          <p className="home__subtitle">開始您的益智訓練旅程</p>
        </div>
        <div className="home__action">
          <VoiceButton
            onClick={handleCreateProfile}
            variant="primary"
            size="lg"
            emoji="👋"
            speakText="點擊建立新護照"
            ariaLabel="建立新護照"
          >
            建立護照
          </VoiceButton>
        </div>
      </div>
    )
  }

  return (
    <div className="home" role="main" aria-label="首頁">
      <a href="#game-list" className="skip-to-content">跳到遊戲列表</a>

      {/* 頂部護照風格標題列 */}
      <header className="home__header" role="banner">
        <div className="home__header-top">
          <span className="home__header-emblem" aria-hidden="true">🌿</span>
          <div className="home__header-info">
            <h1>銀髮益智護照</h1>
            <p className="home__welcome">
              <span className="home__welcome-avatar" aria-hidden="true">{activeProfile.avatar}</span>
              {activeProfile.name}，歡迎回來
            </p>
          </div>
        </div>
        <div className="home__header-badge" aria-label={`共${games.length}項認知訓練`}>
          <span className="home__badge-label">認知訓練</span>
          <span className="home__badge-count">{games.length} 項</span>
        </div>
      </header>

      {/* 每週復健建議 */}
      <section className="home__rehab-plan" aria-label="每週復健建議">
        <div className="rehab-plan-card">
          <div className="rehab-plan-card__header">
            <span className="rehab-plan-card__icon" aria-hidden="true">📋</span>
            <h2>每週復健計劃</h2>
          </div>
          <div className="rehab-plan-card__content">
            <WeeklyRehabPlan />
          </div>
        </div>
      </section>

      {/* 認知訓練遊戲區 */}
      <nav className="home__section-title" aria-label="遊戲導覽">
        <span className="home__section-icon" aria-hidden="true">🎮</span>
        <h2>選擇訓練項目</h2>
      </nav>

      <div className="home__games" id="game-list" role="list" aria-label="遊戲列表">
        {games.map((game, index) => (
          <div
            key={game.id}
            className="game-card"
            style={{ animationDelay: `${index * 0.05}s` }}
            onClick={() => handleNavigateToGame(game.path)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleNavigateToGame(game.path)
              }
            }}
            role="listitem"
            tabIndex={0}
            aria-label={`${game.name}：${game.description}，分類：${game.category}`}
          >
            <div className="game-card__category" style={{ backgroundColor: game.color }} aria-hidden="true">
              <span>{game.categoryIcon}</span>
              <span>{game.category}</span>
            </div>
            <div className="game-card__emoji" aria-hidden="true">{game.emoji}</div>
            <h3 className="game-card__name">{game.name}</h3>
            <p className="game-card__desc">{game.description}</p>
            <div className="game-card__play" aria-hidden="true">
              點擊開始 →
            </div>
          </div>
        ))}
      </div>

      <footer className="home__footer" role="contentinfo">
        <VoiceButton
          onClick={handleSwitchProfile}
          variant="secondary"
          size="md"
          emoji="👤"
          speakText="切換護照"
          autoSpeak={false}
          ariaLabel="切換護照"
        >
          切換護照
        </VoiceButton>
        <VoiceButton
          onClick={() => navigate('/about')}
          variant="secondary"
          size="md"
          emoji="ℹ️"
          speakText="關於我們"
          autoSpeak={false}
          ariaLabel="關於我們"
        >
          關於我們
        </VoiceButton>
      </footer>
    </div>
  )
}

/**
 * 每週復健計劃組件
 */
const WeeklyRehabPlan = () => {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=日, 1=一 ... 6=六

  const weekPlan = [
    { day: '週一', label: '記憶力日', games: ['超市採買清單', '翻牌記憶', '顏色配對'], icon: '🧠', focus: '強化短期記憶與回憶能力' },
    { day: '週二', label: '注意力日', games: ['大家來找碴', '形狀配對', '聲音配對'], icon: '👁️', focus: '提升專注力與觀察力' },
    { day: '週三', label: '手眼協調日', games: ['反應力訓練', '節奏拍拍', '迷宮散步'], icon: '🖐️', focus: '訓練反應速度與協調能力' },
    { day: '週四', label: '語言認知日', games: ['成語填字接龍', '詞語配對', '表情猜猜'], icon: '💬', focus: '活化語言與社交認知' },
    { day: '週五', label: '綜合訓練日', games: ['每日常識問答', '四季分類', '數字排排看'], icon: '🎯', focus: '綜合邏輯思維與知識回顧' },
    { day: '週六', label: '輕鬆遊戲日', games: ['自由選擇任意 2-3 款遊戲'], icon: '🎮', focus: '自由選擇，保持樂趣' },
    { day: '週日', label: '身心放鬆日', games: ['呼吸放鬆', '迷宮散步'], icon: '🧘', focus: '放鬆身心，舒緩壓力' },
  ]

  // 將 JS day (0=Sun) 轉為我們的陣列索引 (0=Mon)
  const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1

  return (
    <div className="weekly-plan" role="table" aria-label="每週復健訓練計劃表">
      <div className="weekly-plan__tip" role="status">
        <span className="weekly-plan__tip-icon" aria-hidden="true">💡</span>
        <p>建議每天遊玩 <strong>15～30 分鐘</strong>，每款遊戲 <strong>2～3 回合</strong>，循序漸進、不求快。</p>
      </div>
      <div className="weekly-plan__days" role="rowgroup">
        {weekPlan.map((plan, idx) => (
          <div
            key={plan.day}
            className={`weekly-plan__day ${idx === todayIndex ? 'weekly-plan__day--today' : ''}`}
            role="row"
            aria-current={idx === todayIndex ? 'date' : undefined}
          >
            <div className="weekly-plan__day-header" role="rowheader">
              <span className="weekly-plan__day-icon" aria-hidden="true">{plan.icon}</span>
              <span className="weekly-plan__day-name">{plan.day}</span>
              {idx === todayIndex && <span className="weekly-plan__today-badge">今天</span>}
            </div>
            <div className="weekly-plan__day-body" role="cell">
              <strong className="weekly-plan__day-label">{plan.label}</strong>
              <p className="weekly-plan__day-focus">{plan.focus}</p>
              <div className="weekly-plan__day-games">
                {plan.games.map((g, i) => (
                  <span key={i} className="weekly-plan__game-tag">{g}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Home
