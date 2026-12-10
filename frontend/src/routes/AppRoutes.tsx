import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { HomePage } from '@/pages/HomePage'

const AdminPage = lazy(() => import('@/pages/AdminPage').then((page) => ({ default: page.AdminPage })))
const DevelopmentPage = lazy(() => import('@/pages/DevelopmentPage').then((page) => ({ default: page.DevelopmentPage })))
const GreetingPage = lazy(() => import('@/pages/GreetingPage').then((page) => ({ default: page.GreetingPage })))
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage').then((page) => ({ default: page.LeaderboardPage })))
const JourneyPage = lazy(() => import('@/pages/JourneyPage').then((page) => ({ default: page.JourneyPage })))

export function AppRoutes() {
  return (
    <Suspense fallback={<main className="home-shell" role="status">Loading…</main>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/development" element={<DevelopmentPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/greetings/:id" element={<GreetingPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={
          <main className="home-shell text-center">
            <div>
              <h1 className="font-serif text-4xl text-champagne">404</h1>
              <p className="my-4">This page could not be found.</p>
              <Link to="/" className="text-champagne underline">Return home</Link>
            </div>
          </main>
        } />
      </Routes>
    </Suspense>
  )
}
