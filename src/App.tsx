import { Route, Routes } from 'react-router-dom'
import SafetyBanner from './components/SafetyBanner.tsx'
import DiaryPage from './pages/DiaryPage.tsx'
import LandingPage from './pages/LandingPage.tsx'

function App() {
  return (
    <>
      <SafetyBanner />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<DiaryPage />} />
      </Routes>
    </>
  )
}

export default App
