import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Home, BookOpen, Brain, LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'

const Navigation: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/auth')
  }

  const navItems = [
    { path: '/', label: '首页', icon: Home },
    { path: '/diary', label: '日记', icon: BookOpen },
    { path: '/knowledge', label: '知识网络', icon: Brain }
  ]

  const getCurrentPath = () => {
    return location.pathname.split('/')[1] || ''
  }

  return (
    <>
      {/* 移动端导航栏 */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = getCurrentPath() === item.path.split('/')[1] || (item.path === '/' && getCurrentPath() === '')
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center py-3 px-6 transition-all duration-200 ${isActive ? 'text-indigo-600' : 'text-gray-500'} active:scale-95 touch-manipulation`}
                style={{ minWidth: '80px' }}
              >
                <Icon size={20} />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 桌面端侧边导航 */}
      <div className="hidden md:block fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 shadow-md z-50 overflow-y-auto">
        <div className="p-6">
          <h1 className="text-xl font-bold text-gray-900 mb-8">人生记忆知识库</h1>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = getCurrentPath() === item.path.split('/')[1] || (item.path === '/' && getCurrentPath() === '')
              
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center w-full px-4 py-3 rounded-md transition-all duration-200 ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'} active:scale-98 touch-manipulation`}
                >
                  <Icon size={18} className="mr-3" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 rounded-md transition-all duration-200 text-gray-700 hover:bg-gray-50"
            >
              <LogOut size={18} className="mr-3" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </div>

      {/* 桌面端内容区域偏移 */}
      <div className="hidden md:block ml-64">
        {/* 内容区域由页面组件自身处理 */}
      </div>
    </>
  )
}

export default Navigation