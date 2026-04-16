import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import DiaryPage from './pages/DiaryPage'
import KnowledgePage from './pages/KnowledgePage'
import Navigation from './components/Navigation'
import { supabase } from './lib/supabase'
import { useState, useEffect } from 'react'

const App: React.FC = () => {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 检查用户登录状态
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    checkUser()

    // 监听认证状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">加载中...</div>
  }

  return (
    <Router>
      {user && <Navigation />}
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={user ? <HomePage /> : <Navigate to="/auth" />} />
        <Route path="/diary" element={user ? <DiaryPage /> : <Navigate to="/auth" />} />
        <Route path="/diary/:id" element={user ? <DiaryPage /> : <Navigate to="/auth" />} />
        <Route path="/knowledge" element={user ? <KnowledgePage /> : <Navigate to="/auth" />} />
        <Route path="/knowledge/:nodeId" element={user ? <KnowledgePage /> : <Navigate to="/auth" />} />
        <Route path="*" element={<Navigate to={user ? "/" : "/auth"} />} />
      </Routes>
    </Router>
  )
}

export default App
