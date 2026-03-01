import React from 'react'
import { useNavigate } from 'react-router-dom'
import VoiceButton from '../components/VoiceButton'
import './About.scss'

const About = () => {
  const navigate = useNavigate()

  return (
    <div className="about" role="main" aria-label="關於我們">
      {/* 護照封面風格標題 */}
      <header className="about__header">
        <div className="about__emblem" aria-hidden="true">🌿</div>
        <h1>關於 SilverVibe</h1>
        <p className="about__subtitle">銀髮益智護照 — 快樂動腦平台</p>
        <div className="about__divider" aria-hidden="true" />
      </header>

      {/* 理念介紹 */}
      <section className="about__section" aria-label="平台理念">
        <div className="about__section-icon" aria-hidden="true">💡</div>
        <h2>平台理念</h2>
        <p>
          SilverVibe 是一個專為 <strong>銀髮族</strong> 設計的認知訓練平台。
          我們相信，透過趣味化的益智遊戲，能夠幫助長輩們在歡樂中鍛鍊大腦、
          維持認知功能，讓每一天都充滿活力與成就感。
        </p>
      </section>

      {/* 設計特色 */}
      <section className="about__section" aria-label="設計特色">
        <div className="about__section-icon" aria-hidden="true">✨</div>
        <h2>設計特色</h2>
        <ul className="about__features">
          <li>
            <span className="about__feature-icon" aria-hidden="true">🔤</span>
            <div>
              <strong>大字體、高對比</strong>
              <p>所有文字至少 24px，配色溫暖舒適，確保閱讀無障礙。</p>
            </div>
          </li>
          <li>
            <span className="about__feature-icon" aria-hidden="true">🔊</span>
            <div>
              <strong>語音輔助</strong>
              <p>整合語音朗讀功能，所有按鈕與題目皆可語音播放，貼心陪伴。</p>
            </div>
          </li>
          <li>
            <span className="about__feature-icon" aria-hidden="true">👆</span>
            <div>
              <strong>純點擊操作</strong>
              <p>取消所有拖拽動作，全部以簡單點擊完成，操作輕鬆不費力。</p>
            </div>
          </li>
          <li>
            <span className="about__feature-icon" aria-hidden="true">🧠</span>
            <div>
              <strong>多元認知訓練</strong>
              <p>涵蓋記憶力、注意力、手眼協調、語言能力、邏輯思維等多種訓練。</p>
            </div>
          </li>
          <li>
            <span className="about__feature-icon" aria-hidden="true">📋</span>
            <div>
              <strong>每週復健計劃</strong>
              <p>提供科學化的每週訓練建議，循序漸進、不求快。</p>
            </div>
          </li>
        </ul>
      </section>

      {/* 適用對象 */}
      <section className="about__section" aria-label="適用對象">
        <div className="about__section-icon" aria-hidden="true">👴</div>
        <h2>適用對象</h2>
        <p>
          本平台適合 <strong>70 歲以上的長輩</strong>，以及所有希望透過趣味遊戲
          來維持認知健康的使用者。無論是獨立使用，或由家人、照護者陪同操作，
          都能輕鬆上手，享受動腦的樂趣。
        </p>
      </section>

      {/* 使用建議 */}
      <section className="about__section" aria-label="使用建議">
        <div className="about__section-icon" aria-hidden="true">⏰</div>
        <h2>使用建議</h2>
        <div className="about__tips">
          <div className="about__tip">
            <span className="about__tip-emoji" aria-hidden="true">⏱️</span>
            <p>每天遊玩 <strong>15～30 分鐘</strong></p>
          </div>
          <div className="about__tip">
            <span className="about__tip-emoji" aria-hidden="true">🎮</span>
            <p>每款遊戲 <strong>2～3 回合</strong></p>
          </div>
          <div className="about__tip">
            <span className="about__tip-emoji" aria-hidden="true">🌱</span>
            <p>循序漸進，<strong>開心最重要</strong></p>
          </div>
        </div>
      </section>

      {/* 版權資訊 */}
      <footer className="about__footer">
        <div className="about__copyright">
          <span className="about__copyright-icon" aria-hidden="true">©</span>
          <p>Poyu.Chen@2026</p>
          <p className="about__copyright-sub">SilverVibe 銀髮益智護照</p>
        </div>
        <VoiceButton
          onClick={() => navigate('/')}
          variant="secondary"
          size="md"
          emoji="🏠"
          speakText="返回首頁"
          autoSpeak={false}
          ariaLabel="返回首頁"
        >
          返回首頁
        </VoiceButton>
      </footer>
    </div>
  )
}

export default About
