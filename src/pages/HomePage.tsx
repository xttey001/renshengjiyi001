import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Circle, ArrowRight, Plus, Calendar, BookOpen } from 'lucide-react'
import { TextAnalyzer } from '../components/TextAnalyzer'

interface Diary {
  id: string
  title: string
  content: string
  created_at: string
  tags: string[]
}

interface KnowledgeNode {
  id: string
  title: string
  category: string
  count: number
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [recentDiaries, setRecentDiaries] = useState<Diary[]>([])
  const [knowledgeNodes, setKnowledgeNodes] = useState<KnowledgeNode[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // 模拟获取最近日记数据
      // 实际项目中应该从Supabase获取
      const mockDiaries: Diary[] = [
        {
          id: '1',
          title: '今天的感悟',
          content: '今天学习了React的新特性，感觉收获很大。React 18的并发特性真的很强大，让应用的性能提升了不少。',
          created_at: new Date().toISOString(),
          tags: ['学习', 'React', '前端']
        },
        {
          id: '2',
          title: '昨天的思考',
          content: '思考了一下人生的意义，觉得每个人都应该找到自己的使命，并且为之努力奋斗。',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          tags: ['思考', '人生', '哲学']
        },
        {
          id: '3',
          title: '周末的计划',
          content: '周末打算去爬山，放松一下心情，同时也可以锻炼身体。',
          created_at: new Date(Date.now() - 172800000).toISOString(),
          tags: ['生活', '运动', '计划']
        }
      ]
      setRecentDiaries(mockDiaries)

      // 模拟获取知识网络节点数据
      const mockKnowledgeNodes: KnowledgeNode[] = [
        { id: '1', title: '前端开发', category: '技术', count: 15 },
        { id: '2', title: '人生哲学', category: '思考', count: 8 },
        { id: '3', title: '健康生活', category: '生活', count: 12 },
        { id: '4', title: '职场技能', category: '工作', count: 10 },
        { id: '5', title: '兴趣爱好', category: '生活', count: 7 }
      ]
      setKnowledgeNodes(mockKnowledgeNodes)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickRecord = () => {
    navigate('/diary')
  }

  const handleDiaryClick = (id: string) => {
    navigate(`/diary/${id}`)
  }

  const handleKnowledgeNodeClick = (nodeId: string) => {
    navigate(`/knowledge/${nodeId}`)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 md:ml-64 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 animate-fadeIn">人生记忆知识库</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* 知识网络概览 */}
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">知识网络概览</h2>
              <button 
                onClick={() => navigate('/knowledge')}
                className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center transition-colors duration-200"
              >
                查看全部 <ArrowRight size={14} className="ml-1" />
              </button>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-gray-500">加载中...</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {knowledgeNodes.map((node) => (
                  <div 
                    key={node.id}
                    onClick={() => handleKnowledgeNodeClick(node.id)}
                    className="flex items-center justify-between p-3 rounded-md hover:bg-gray-50 cursor-pointer transition-all duration-200 transform hover:translate-x-1"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center mr-3">
                        <Circle size={20} className="text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-800">{node.title}</h3>
                        <p className="text-xs text-gray-500">{node.category} · {node.count} 条记录</p>
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-gray-400 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 最近日记 */}
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">最近日记</h2>
              <button 
                onClick={() => navigate('/diary')}
                className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center transition-colors duration-200"
              >
                查看全部 <ArrowRight size={14} className="ml-1" />
              </button>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-gray-500">加载中...</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {recentDiaries.length > 0 ? (
                  recentDiaries.map((diary) => (
                    <div 
                      key={diary.id}
                      onClick={() => handleDiaryClick(diary.id)}
                      className="p-4 border border-gray-200 rounded-md hover:border-indigo-300 hover:shadow-md cursor-pointer transition-all duration-300 transform hover:translate-y-[-2px]"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-2">
                        <h3 className="font-medium text-gray-800">{diary.title}</h3>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar size={14} className="mr-1" />
                          {formatDate(diary.created_at)}
                        </div>
                      </div>
                      <p className="text-gray-600 mt-2 line-clamp-2">{diary.content}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {diary.tags.map((tag, index) => (
                          <span key={index} className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs transition-all duration-200 hover:bg-indigo-100">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <BookOpen size={48} className="mx-auto text-gray-300 mb-3 opacity-70 transition-opacity duration-300 hover:opacity-100" />
                    <p className="text-gray-500">还没有日记，开始记录你的第一条吧！</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 文本分析工具 */}
        <div className="mt-6 sm:mt-8 bg-white p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">文本分析工具</h2>
          <TextAnalyzer />
        </div>

        {/* 快速记录按钮 */}
        <button 
          onClick={handleQuickRecord}
          className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 bg-indigo-600 text-white p-3 sm:p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 touch-manipulation"
          aria-label="快速记录"
        >
          <div className="flex items-center space-x-2 sm:space-x-3">
            <Plus size={20} className="sm:h-6 sm:w-6" />
            <span className="text-sm sm:text-base">快速记录</span>
          </div>
        </button>
      </div>
    </div>
  )
}

export default HomePage
