import { Route, Routes } from 'react-router-dom'
import AboutPage from './pages/AboutPage.tsx'
import MainNav from './components/MainNav.tsx'
import SafetyBanner from './components/SafetyBanner.tsx'
import DiaryPage from './pages/DiaryPage.tsx'
import EditEntryPage from './pages/EditEntryPage.tsx'
import LandingPage from './pages/LandingPage.tsx'
import QuickLogPage from './pages/QuickLogPage.tsx'
import SummaryPage from './pages/SummaryPage.tsx'

function App() {
  return (
    <>
      <SafetyBanner />
      <MainNav />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/app" element={<DiaryPage />} />
        <Route path="/app/log" element={<QuickLogPage />} />
        <Route path="/app/summary" element={<SummaryPage />} />
        <Route path="/app/entries/:id/edit" element={<EditEntryPage />} />
      </Routes>
    </>
  )
}

export default App
