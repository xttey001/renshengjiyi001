import React, { useState } from 'react';
import { analyzeText, TextAnalysisResult } from '../lib/openai';

interface TextAnalyzerProps {
  initialText?: string;
}

export const TextAnalyzer: React.FC<TextAnalyzerProps> = ({ initialText = '' }) => {
  const [text, setText] = useState(initialText);
  const [analysis, setAnalysis] = useState<TextAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('请输入要分析的文本');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await analyzeText(text);
      setAnalysis(result);
    } catch (err) {
      setError('分析失败，请稍后重试');
      console.error('分析失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          输入文本
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
          placeholder="请输入要分析的文本..."
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {loading ? '分析中...' : '分析文本'}
      </button>

      {error && (
        <div className="p-2 bg-red-100 text-red-600 rounded-md">
          {error}
        </div>
      )}

      {analysis && (
        <div className="space-y-4 p-4 border border-gray-200 rounded-md">
          <h3 className="text-lg font-semibold">分析结果</h3>

          <div>
            <span className="font-medium">情感倾向：</span>
            <span className={getSentimentColor(analysis.sentiment)}>
              {analysis.sentiment === 'positive' ? '积极' : 
               analysis.sentiment === 'negative' ? '消极' : '中性'}
            </span>
          </div>

          <div>
            <span className="font-medium">关键词：</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {analysis.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="font-medium">摘要：</span>
            <p className="mt-1 text-gray-600">{analysis.summary}</p>
          </div>

          <div>
            <span className="font-medium">实体：</span>
            <div className="mt-1 space-y-1">
              {analysis.entities.map((entity, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-blue-100 rounded text-xs">
                    {entity.type}
                  </span>
                  <span>{entity.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
