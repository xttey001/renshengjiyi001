import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

// 文本分析结果类型
export interface TextAnalysisResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  keywords: string[];
  summary: string;
  entities: {
    type: string;
    value: string;
  }[];
}

// 缓存机制
const analysisCache = new Map<string, {
  result: TextAnalysisResult;
  timestamp: number;
}>();

const CACHE_TTL = 24 * 60 * 60 * 1000; // 24小时

// 批量分析请求队列
const batchQueue: {
  texts: string[];
  resolve: (results: TextAnalysisResult[]) => void;
}[] = [];

let batchTimer: NodeJS.Timeout | null = null;
const BATCH_DELAY = 1000; // 1秒批处理延迟

/**
 * 分析文本内容
 * @param text 待分析的文本
 * @returns 分析结果
 */
export async function analyzeText(text: string): Promise<TextAnalysisResult> {
  // 检查缓存
  const cacheKey = text.trim().toLowerCase();
  const cached = analysisCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.result;
  }

  // 加入批处理队列
  return new Promise((resolve) => {
    batchQueue.push({ texts: [text], resolve: (results) => resolve(results[0]) });
    processBatchQueue();
  });
}

/**
 * 批量分析文本
 * @param texts 待分析的文本数组
 * @returns 分析结果数组
 */
export async function batchAnalyzeTexts(texts: string[]): Promise<TextAnalysisResult[]> {
  // 检查缓存
  const results: TextAnalysisResult[] = [];
  const uncachedTexts: string[] = [];
  const uncachedIndices: number[] = [];

  texts.forEach((text, index) => {
    const cacheKey = text.trim().toLowerCase();
    const cached = analysisCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      results[index] = cached.result;
    } else {
      uncachedTexts.push(text);
      uncachedIndices.push(index);
    }
  });

  if (uncachedTexts.length === 0) {
    return results;
  }

  // 加入批处理队列
  return new Promise((resolve) => {
    batchQueue.push({ 
      texts: uncachedTexts, 
      resolve: (batchResults) => {
        batchResults.forEach((result, i) => {
          results[uncachedIndices[i]] = result;
        });
        resolve(results);
      }
    });
    processBatchQueue();
  });
}

/**
 * 处理批处理队列
 */
function processBatchQueue() {
  if (batchTimer) return;

  batchTimer = setTimeout(async () => {
    if (batchQueue.length === 0) {
      batchTimer = null;
      return;
    }

    // 合并所有待处理的文本
    const allTexts = batchQueue.flatMap(item => item.texts);
    const resolvers = batchQueue.map(item => item.resolve);
    const textCounts = batchQueue.map(item => item.texts.length);

    batchQueue.length = 0;
    batchTimer = null;

    try {
      // 批量调用OpenAI API
      const results = await Promise.all(
        allTexts.map(text => callOpenAIForAnalysis(text))
      );

      // 分配合并的结果到各个请求
      let resultIndex = 0;
      resolvers.forEach((resolve, i) => {
        const count = textCounts[i];
        resolve(results.slice(resultIndex, resultIndex + count));
        resultIndex += count;
      });
    } catch (error) {
      console.error('OpenAI API调用失败:', error);
      // 对所有请求返回错误结果
      resolvers.forEach(resolve => {
        resolve([]);
      });
    }
  }, BATCH_DELAY);
}

/**
 * 调用OpenAI API进行文本分析
 * @param text 待分析的文本
 * @returns 分析结果
 */
async function callOpenAIForAnalysis(text: string): Promise<TextAnalysisResult> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `请分析以下文本，返回JSON格式的结果，包含：
1. sentiment: 情感倾向，取值为positive、negative或neutral
2. keywords: 关键词数组
3. summary: 文本摘要
4. entities: 实体数组，每个实体包含type和value字段

示例输出：
{
  "sentiment": "positive",
  "keywords": ["快乐", "成功", "朋友"],
  "summary": "这是一个关于快乐和成功的故事",
  "entities": [
    {"type": "person", "value": "张三"},
    {"type": "event", "value": "聚会"}
  ]
}`
        },
        {
          role: 'user',
          content: text
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 500,
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}') as TextAnalysisResult;

    // 缓存结果
    const cacheKey = text.trim().toLowerCase();
    analysisCache.set(cacheKey, {
      result,
      timestamp: Date.now()
    });

    // 清理过期缓存
    cleanupCache();

    return result;
  } catch (error) {
    console.error('OpenAI API调用失败:', error);
    // 返回默认结果
    return {
      sentiment: 'neutral',
      keywords: [],
      summary: text.substring(0, 100) + '...',
      entities: []
    };
  }
}

/**
 * 清理过期缓存
 */
function cleanupCache() {
  const now = Date.now();
  for (const [key, value] of analysisCache.entries()) {
    if (now - value.timestamp >= CACHE_TTL) {
      analysisCache.delete(key);
    }
  }
}

/**
 * 清除所有缓存
 */
export function clearAnalysisCache() {
  analysisCache.clear();
}
