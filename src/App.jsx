import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { UserProvider } from './contexts/UserContext'
import Home from './pages/Home'
import CreateProfile from './pages/CreateProfile'
import About from './pages/About'
import './styles/global.scss'

// Lazy-load game components for better performance
const GroceryGame = lazy(() => import('./games/GroceryGame/GroceryGame'))
const SpotDifference = lazy(() => import('./games/SpotDifference/SpotDifference'))
const WhackMole = lazy(() => import('./games/WhackMole/WhackMole'))
const IdiomGame = lazy(() => import('./games/IdiomGame/IdiomGame'))
const ColorMatch = lazy(() => import('./games/ColorMatch/ColorMatch'))
const NumberSort = lazy(() => import('./games/NumberSort/NumberSort'))
const WordPair = lazy(() => import('./games/WordPair/WordPair'))
const RhythmTap = lazy(() => import('./games/RhythmTap/RhythmTap'))
const DailyQuiz = lazy(() => import('./games/DailyQuiz/DailyQuiz'))
const CardFlip = lazy(() => import('./games/CardFlip/CardFlip'))
const ShapeMatch = lazy(() => import('./games/ShapeMatch/ShapeMatch'))
const Breathing = lazy(() => import('./games/Breathing/Breathing'))
const MazeWalk = lazy(() => import('./games/MazeWalk/MazeWalk'))
const EmotionRead = lazy(() => import('./games/EmotionRead/EmotionRead'))
const SeasonSort = lazy(() => import('./games/SeasonSort/SeasonSort'))
const SoundMatch = lazy(() => import('./games/SoundMatch/SoundMatch'))

const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', fontSize: '1.5rem', color: '#8B7355' }}>
    <span role="status" aria-live="polite">⏳ 載入中...</span>
  </div>
)

function App() {
  return (
    <UserProvider>
      <Router basename="/games-sliver-vibe">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create-profile" element={<CreateProfile />} />
            <Route path="/about" element={<About />} />
            <Route path="/games/grocery" element={<GroceryGame />} />
            <Route path="/games/spot-difference" element={<SpotDifference />} />
            <Route path="/games/whack-mole" element={<WhackMole />} />
            <Route path="/games/idiom" element={<IdiomGame />} />
            <Route path="/games/color-match" element={<ColorMatch />} />
            <Route path="/games/number-sort" element={<NumberSort />} />
            <Route path="/games/word-pair" element={<WordPair />} />
            <Route path="/games/rhythm-tap" element={<RhythmTap />} />
            <Route path="/games/daily-quiz" element={<DailyQuiz />} />
            <Route path="/games/card-flip" element={<CardFlip />} />
            <Route path="/games/shape-match" element={<ShapeMatch />} />
            <Route path="/games/breathing" element={<Breathing />} />
            <Route path="/games/maze-walk" element={<MazeWalk />} />
            <Route path="/games/emotion-read" element={<EmotionRead />} />
            <Route path="/games/season-sort" element={<SeasonSort />} />
            <Route path="/games/sound-match" element={<SoundMatch />} />
          </Routes>
        </Suspense>
      </Router>
    </UserProvider>
  )
}

export default App
