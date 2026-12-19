import { Route, Routes } from 'react-router-dom'
import MainNav from './components/MainNav.tsx'
import RequireAuth from './components/RequireAuth.tsx'
import SafetyBanner from './components/SafetyBanner.tsx'
import { AuthProvider } from './lib/auth.tsx'
import AboutPage from './pages/AboutPage.tsx'
import DiaryPage from './pages/DiaryPage.tsx'
import EditEntryPage from './pages/EditEntryPage.tsx'
import LandingPage from './pages/LandingPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import QuickLogPage from './pages/QuickLogPage.tsx'
import SummaryPage from './pages/SummaryPage.tsx'

function App() {
  return (
    <AuthProvider>
      <SafetyBanner />
      <MainNav />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/app"
          element={
            <RequireAuth>
              <DiaryPage />
            </RequireAuth>
          }
        />
        <Route
          path="/app/log"
          element={
            <RequireAuth>
              <QuickLogPage />
            </RequireAuth>
          }
        />
        <Route
          path="/app/summary"
          element={
            <RequireAuth>
              <SummaryPage />
            </RequireAuth>
          }
        />
        <Route
          path="/app/entries/:id/edit"
          element={
            <RequireAuth>
              <EditEntryPage />
            </RequireAuth>
          }
        />
      </Routes>
    </AuthProvider>
  )
}

export default App
