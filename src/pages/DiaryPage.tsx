import React, { useState, useEffect } from 'react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

const DiaryPage: React.FC = () => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [sentiment, setSentiment] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (content.length > 10) {
      analyzeContent()
    }
  }, [content])

  const analyzeContent = async () => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockKeywords = ['生活', '感悟', '成长', '思考', '未来']
      const randomKeywords = mockKeywords.sort(() => 0.5 - Math.random()).slice(0, 3)
      setKeywords(randomKeywords)
      
      const mockSentiments = ['积极', '中性', '消极']
      const randomSentiment = mockSentiments[Math.floor(Math.random() * mockSentiments.length)]
      setSentiment(randomSentiment)
    } catch (error) {
      console.error('分析失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const addKeyword = (keyword: string) => {
    if (keyword && !keywords.includes(keyword)) {
      setKeywords([...keywords, keyword])
    }
  }

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword))
  }

  const handleSave = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('日记保存成功！')
    } catch (error) {
      console.error('保存失败:', error)
      alert('保存失败，请重试')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 md:ml-64 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 animate-fadeIn">日记编辑</h1>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="mb-4 sm:mb-6">
            <input
              type="text"
              placeholder="日记标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-lg sm:text-xl transition-all duration-200"
            />
          </div>
          <div className="mb-4 sm:mb-6">
            <ReactQuill
              placeholder="写下你的感悟..."
              value={content}
              onChange={setContent}
              className="border border-gray-300 rounded-md transition-all duration-200 focus-within:border-indigo-300 focus-within:shadow-sm"
              modules={{
                toolbar: [
                  ['bold', 'italic', 'underline', 'strike'],
                  ['blockquote', 'code-block'],
                  [{ 'header': 1 }, { 'header': 2 }],
                  [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                  [{ 'indent': '-1' }, { 'indent': '+1' }],
                  [{ 'direction': 'rtl' }],
                  [{ 'size': ['small', false, 'large', 'huge'] }],
                  [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                  [{ 'color': [] }, { 'background': [] }],
                  [{ 'font': [] }],
                  [{ 'align': [] }],
                  ['clean']
                ]
              }}
            />
          </div>
          <div className="mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-3">AI分析结果</h3>
            <div className="p-4 bg-gray-50 rounded-md border border-gray-100">
              {loading ? (
                <p className="text-gray-700">正在分析...</p>
              ) : (
                <>
                  <div className="mb-4">
                    <p className="text-gray-700 mb-2">提取的关键词：</p>
                    <div className="flex flex-wrap gap-2">
                      {keywords.map((keyword, index) => (
                        <span key={index} className="flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm transition-all duration-200 hover:bg-indigo-200">
                          {keyword}
                          <button 
                            onClick={() => removeKeyword(keyword)}
                            className="text-indigo-600 hover:text-indigo-800 transition-colors duration-200"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-gray-700 mb-2">情感倾向：
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${sentiment === '积极' ? 'bg-green-100 text-green-800' : sentiment === '消极' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                        {sentiment || '待分析'}
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-700 mb-2">添加自定义关键词：</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="输入关键词"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            addKeyword(e.currentTarget.value)
                            e.currentTarget.value = ''
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <button
                        onClick={() => {
                          const input = document.querySelector('input[placeholder="输入关键词"]') as HTMLInputElement
                          if (input) {
                            addKeyword(input.value)
                            input.value = ''
                          }
                        }}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 whitespace-nowrap"
                      >
                        添加
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
            <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-all duration-200 flex-1 sm:flex-none active:scale-98 touch-manipulation">
              取消
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all duration-200 transform hover:scale-105 active:scale-98 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex-1 sm:flex-none touch-manipulation"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiaryPage
