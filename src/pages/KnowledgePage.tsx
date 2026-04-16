import React, { useState, useEffect, useRef } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import * as d3 from 'd3'

interface KnowledgeNode {
  id: string
  name: string
  children?: KnowledgeNode[]
}

const knowledgeTree: KnowledgeNode[] = [
  {
    id: '1',
    name: '生活',
    children: [
      { id: '1-1', name: '饮食' },
      { id: '1-2', name: '运动' },
      { id: '1-3', name: '休息' }
    ]
  },
  {
    id: '2',
    name: '工作',
    children: [
      { id: '2-1', name: '项目' },
      { id: '2-2', name: '学习' }
    ]
  },
  {
    id: '3',
    name: '兴趣',
    children: [
      { id: '3-1', name: '阅读' },
      { id: '3-2', name: '旅行' }
    ]
  }
]

const KnowledgeTree: React.FC<{
  nodes: KnowledgeNode[]
  expandedNodes: Set<string>
  selectedNode: string | null
  onToggle: (id: string) => void
  onSelect: (id: string) => void
  level?: number
}> = ({ nodes, expandedNodes, selectedNode, onToggle, onSelect, level = 0 }) => {
  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <div key={node.id} className="relative">
          <div 
            className={`flex items-center py-1 px-2 rounded-md cursor-pointer transition-all duration-200 ${
              selectedNode === node.id 
                ? 'bg-indigo-100 text-indigo-700'
                : 'hover:bg-gray-100'
            }`}
            style={{ paddingLeft: `${level * 20 + 8}px` }}
            onClick={() => onSelect(node.id)}
          >
            {node.children && node.children.length > 0 && (
              <button
                className="mr-1 text-gray-500 transition-transform duration-200"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggle(node.id)
                }}
              >
                {expandedNodes.has(node.id) ? 
                  <ChevronDown size={16} className="transform rotate-0 transition-transform duration-200" /> : 
                  <ChevronRight size={16} className="transform rotate-0 transition-transform duration-200" />
                }
              </button>
            )}
            <span className="font-medium">{node.name}</span>
          </div>
          {node.children && node.children.length > 0 && (
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
              expandedNodes.has(node.id) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <KnowledgeTree
                nodes={node.children}
                expandedNodes={expandedNodes}
                selectedNode={selectedNode}
                onToggle={onToggle}
                onSelect={onSelect}
                level={level + 1}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const KnowledgePage: React.FC = () => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['1', '2', '3']))
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{id: string, title: string, date: string, content: string}[]>([])

  const handleToggle = (id: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedNodes(newExpanded)
  }

  const handleSelect = (id: string) => {
    setSelectedNode(id)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // 模拟搜索结果
    setSearchResults([
      {
        id: '1',
        title: '关于饮食的感悟',
        date: '2024-01-01',
        content: '今天尝试了新的食谱，感觉很美味，健康饮食真的很重要。'
      },
      {
        id: '2',
        title: '运动后的感受',
        date: '2023-12-30',
        content: '坚持运动一个月，感觉身体状态明显改善，精神也更好了。'
      }
    ])
  }

  const pathVisualizationRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pathVisualizationRef.current) return

    // 模拟回忆路径数据
    interface Node {
      id: string;
      name: string;
      x?: number;
      y?: number;
      fx?: number | null;
      fy?: number | null;
    }

    interface Link {
      source: string | Node;
      target: string | Node;
    }

    const nodes: Node[] = [
      { id: '1', name: '生活' },
      { id: '1-1', name: '饮食' },
      { id: '1-2', name: '运动' },
      { id: '2', name: '工作' },
      { id: '3', name: '兴趣' },
      { id: '3-1', name: '阅读' }
    ]

    const links: Link[] = [
      { source: '1', target: '1-1' },
      { source: '1', target: '1-2' },
      { source: '1-1', target: '3' },
      { source: '1-2', target: '2' },
      { source: '3', target: '3-1' }
    ]

    // 清空容器
    d3.select(pathVisualizationRef.current).selectAll('*').remove()

    // 设置尺寸
    const width = pathVisualizationRef.current.clientWidth
    const height = pathVisualizationRef.current.clientHeight

    // 创建SVG
    const svg = d3.select(pathVisualizationRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)

    // 创建力导向图
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))

    // 绘制连接线
    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)

    // 绘制节点
    const node = svg.append('g')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('r', 10)
      .attr('fill', '#4A90E2')
      .call(d3.drag<SVGCircleElement, Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))

    // 添加节点标签
    const label = svg.append('g')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .text((d) => d.name)
      .attr('font-size', 12)
      .attr('dx', 15)
      .attr('dy', 4)

    // 更新力导向图
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as Node).x!)
        .attr('y1', (d) => (d.source as Node).y!)
        .attr('x2', (d) => (d.target as Node).x!)
        .attr('y2', (d) => (d.target as Node).y!)

      node
        .attr('cx', (d) => d.x!)
        .attr('cy', (d) => d.y!)

      label
        .attr('x', (d) => d.x!)
        .attr('y', (d) => d.y!)
    })

    // 拖拽函数
    function dragstarted(event: d3.D3DragEvent<SVGCircleElement, Node, unknown>, d: Node) {
      if (!event.active) simulation.alphaTarget(0.3).restart()
      d.fx = d.x
      d.fy = d.y
    }

    function dragged(event: d3.D3DragEvent<SVGCircleElement, Node, unknown>, d: Node) {
      d.fx = event.x
      d.fy = event.y
    }

    function dragended(event: d3.D3DragEvent<SVGCircleElement, Node, unknown>, d: Node) {
      if (!event.active) simulation.alphaTarget(0)
      d.fx = null
      d.fy = null
    }

    // 处理窗口大小变化
    const handleResize = () => {
      if (!pathVisualizationRef.current) return
      const newWidth = pathVisualizationRef.current.clientWidth
      const newHeight = pathVisualizationRef.current.clientHeight
      
      svg.attr('width', newWidth)
      svg.attr('height', newHeight)
      
      simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2))
      simulation.alpha(0.3).restart()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 md:ml-64 pb-20 md:pb-8">
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 animate-fadeIn">知识网络</h1>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-4 sm:p-5 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 lg:col-span-1">
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">知识树</h2>
            <KnowledgeTree
              nodes={knowledgeTree}
              expandedNodes={expandedNodes}
              selectedNode={selectedNode}
              onToggle={handleToggle}
              onSelect={handleSelect}
            />
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 lg:col-span-3">
            <div className="mb-4 sm:mb-6">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="搜索关键词"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm sm:text-base transition-all duration-200"
                />
                <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 text-sm touch-manipulation">
                  搜索
                </button>
              </form>
            </div>
            
            {searchResults.length > 0 && (
              <div className="mb-4 sm:mb-6">
                <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">搜索结果</h2>
                <div className="space-y-3 sm:space-y-4">
                  {searchResults.map((result) => (
                    <div key={result.id} className="p-3 sm:p-4 border border-gray-200 rounded-md hover:shadow-md transition-all duration-300 transform hover:translate-y-[-2px]">
                      <h3 className="font-medium text-gray-800 text-sm sm:text-base">{result.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{result.date}</p>
                      <p className="text-gray-700 mt-2 text-sm sm:text-base">{result.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mb-4 sm:mb-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">回忆路径</h2>
              <div className="h-64 sm:h-80 md:h-96 bg-gray-100 rounded-md border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-sm" ref={pathVisualizationRef}>
                {/* 回忆路径可视化将在这里渲染 */}
              </div>
            </div>
            
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">相关回忆</h2>
              <div className="space-y-3 sm:space-y-4">
                <div className="p-3 sm:p-4 border border-gray-200 rounded-md hover:shadow-md transition-all duration-300 transform hover:translate-y-[-2px]">
                  <h3 className="font-medium text-gray-800 text-sm sm:text-base">关于饮食的感悟</h3>
                  <p className="text-sm text-gray-600 mt-1">2024-01-01</p>
                  <p className="text-gray-700 mt-2 text-sm sm:text-base">今天尝试了新的食谱，感觉很美味，健康饮食真的很重要。</p>
                </div>
                <div className="p-3 sm:p-4 border border-gray-200 rounded-md hover:shadow-md transition-all duration-300 transform hover:translate-y-[-2px]">
                  <h3 className="font-medium text-gray-800 text-sm sm:text-base">关于运动的思考</h3>
                  <p className="text-sm text-gray-600 mt-1">2023-12-30</p>
                  <p className="text-gray-700 mt-2 text-sm sm:text-base">坚持运动一个月，感觉身体状态明显改善，精神也更好了。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default KnowledgePage
