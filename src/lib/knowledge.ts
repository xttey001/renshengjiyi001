import { TextAnalysisResult } from './openai';

// 知识节点类型
export interface KnowledgeNode {
  id: string;
  user_id: string;
  name: string;
  type: string;
  importance: number;
  created_at: Date;
  updated_at?: Date;
}

// 知识节点关系类型
export interface KnowledgeRelationship {
  id: string;
  user_id: string;
  source_node_id: string;
  target_node_id: string;
  strength: number;
  type: string;
  created_at: Date;
  updated_at?: Date;
}

// 知识网络类型
export interface KnowledgeNetwork {
  nodes: KnowledgeNode[];
  relationships: KnowledgeRelationship[];
}

// 知识节点生成配置
export interface NodeGenerationConfig {
  minKeywordStrength: number;
  maxNodesPerAnalysis: number;
  importanceDecay: number;
  entityTypes: string[];
}

// 关系计算配置
export interface RelationshipCalculationConfig {
  coOccurrenceWeight: number;
  semanticSimilarityWeight: number;
  timeDecayFactor: number;
  minRelationshipStrength: number;
}

// 网络更新配置
export interface NetworkUpdateConfig {
  batchSize: number;
  updateFrequency: number;
  pruningThreshold: number;
  parallelProcessing: boolean;
}

// 默认配置
const DEFAULT_NODE_GENERATION_CONFIG: NodeGenerationConfig = {
  minKeywordStrength: 0.5,
  maxNodesPerAnalysis: 10,
  importanceDecay: 0.95,
  entityTypes: ['person', 'place', 'event', 'concept', 'object']
};

const DEFAULT_RELATIONSHIP_CALCULATION_CONFIG: RelationshipCalculationConfig = {
  coOccurrenceWeight: 0.7,
  semanticSimilarityWeight: 0.3,
  timeDecayFactor: 0.9,
  minRelationshipStrength: 0.1
};

const DEFAULT_NETWORK_UPDATE_CONFIG: NetworkUpdateConfig = {
  batchSize: 50,
  updateFrequency: 60000, // 1分钟
  pruningThreshold: 0.05,
  parallelProcessing: true
};

/**
 * 生成知识节点
 * @param userId 用户ID
 * @param analysisResult 文本分析结果
 * @param existingNodes 现有节点
 * @param config 生成配置
 * @returns 新生成的节点
 */
export function generateKnowledgeNodes(
  userId: string,
  analysisResult: TextAnalysisResult,
  existingNodes: KnowledgeNode[],
  config: NodeGenerationConfig = DEFAULT_NODE_GENERATION_CONFIG
): KnowledgeNode[] {
  const newNodes: KnowledgeNode[] = [];
  const existingNodeNames = new Set(existingNodes.map(node => node.name.toLowerCase()));
  
  // 处理关键词
  const keywords = analysisResult.keywords || [];
  const entities = analysisResult.entities || [];
  
  // 合并关键词和实体
  const allConcepts = [...keywords];
  
  // 添加实体
  entities.forEach(entity => {
    if (config.entityTypes.includes(entity.type.toLowerCase())) {
      allConcepts.push(entity.value);
    }
  });
  
  // 去重
  const uniqueConcepts = [...new Set(allConcepts)];
  
  // 限制节点数量
  const conceptsToProcess = uniqueConcepts.slice(0, config.maxNodesPerAnalysis);
  
  // 生成节点
  conceptsToProcess.forEach(concept => {
    const conceptLower = concept.toLowerCase();
    
    // 检查是否已存在
    if (!existingNodeNames.has(conceptLower)) {
      const newNode: KnowledgeNode = {
        id: `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: userId,
        name: concept,
        type: 'concept',
        importance: 1.0,
        created_at: new Date()
      };
      
      newNodes.push(newNode);
      existingNodeNames.add(conceptLower);
    }
  });
  
  return newNodes;
}

/**
 * 计算节点间关系
 * @param userId 用户ID
 * @param nodes 节点列表
 * @param existingRelationships 现有关系
 * @param config 计算配置
 * @returns 新计算的关系
 */
export function calculateRelationships(
  userId: string,
  nodes: KnowledgeNode[],
  existingRelationships: KnowledgeRelationship[],
  config: RelationshipCalculationConfig = DEFAULT_RELATIONSHIP_CALCULATION_CONFIG
): KnowledgeRelationship[] {
  const newRelationships: KnowledgeRelationship[] = [];
  const existingRelations = new Set(
    existingRelationships.map(rel => `${rel.source_node_id}_${rel.target_node_id}`)
  );
  
  // 计算所有节点对之间的关系
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const sourceNode = nodes[i];
      const targetNode = nodes[j];
      const relationKey = `${sourceNode.id}_${targetNode.id}`;
      
      // 检查是否已存在
      if (!existingRelations.has(relationKey)) {
        // 计算关系强度
        const strength = calculateRelationshipStrength(
          sourceNode, 
          targetNode, 
          config
        );
        
        // 只有当强度超过阈值时才创建关系
        if (strength >= config.minRelationshipStrength) {
          const newRelationship: KnowledgeRelationship = {
            id: `rel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            user_id: userId,
            source_node_id: sourceNode.id,
            target_node_id: targetNode.id,
            strength,
            type: 'related',
            created_at: new Date()
          };
          
          newRelationships.push(newRelationship);
          existingRelations.add(relationKey);
        }
      }
    }
  }
  
  return newRelationships;
}

/**
 * 计算两个节点之间的关系强度
 * @param sourceNode 源节点
 * @param targetNode 目标节点
 * @param config 计算配置
 * @returns 关系强度
 */
function calculateRelationshipStrength(
  sourceNode: KnowledgeNode,
  targetNode: KnowledgeNode,
  config: RelationshipCalculationConfig
): number {
  // 基于节点名称的相似度计算
  const nameSimilarity = calculateStringSimilarity(
    sourceNode.name.toLowerCase(),
    targetNode.name.toLowerCase()
  );
  
  // 基于节点重要性的计算
  const importanceFactor = (sourceNode.importance + targetNode.importance) / 2;
  
  // 基于时间的衰减
  const timeFactor = calculateTimeFactor(sourceNode.created_at, targetNode.created_at, config.timeDecayFactor);
  
  // 综合计算强度
  let strength = (
    nameSimilarity * config.semanticSimilarityWeight +
    importanceFactor * config.coOccurrenceWeight
  ) * timeFactor;
  
  // 确保强度在0-1之间
  strength = Math.max(0, Math.min(1, strength));
  
  return strength;
}

/**
 * 计算两个字符串的相似度
 * @param str1 第一个字符串
 * @param str2 第二个字符串
 * @returns 相似度（0-1）
 */
function calculateStringSimilarity(str1: string, str2: string): number {
  // 使用Levenshtein距离计算相似度
  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 1 : 1 - distance / maxLength;
}

/**
 * 计算Levenshtein距离
 * @param str1 第一个字符串
 * @param str2 第二个字符串
 * @returns 编辑距离
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix = [];
  
  // 初始化矩阵
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  // 填充矩阵
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // 替换
          matrix[i][j - 1] + 1,     // 插入
          matrix[i - 1][j] + 1      // 删除
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

/**
 * 计算时间因子
 * @param date1 第一个日期
 * @param date2 第二个日期
 * @param decayFactor 衰减因子
 * @returns 时间因子（0-1）
 */
function calculateTimeFactor(date1: Date, date2: Date, decayFactor: number): number {
  const now = new Date();
  const maxAge = Math.max(
    now.getTime() - date1.getTime(),
    now.getTime() - date2.getTime()
  );
  
  // 转换为天数
  const daysOld = maxAge / (1000 * 60 * 60 * 24);
  
  // 计算衰减
  return Math.pow(decayFactor, daysOld);
}

/**
 * 更新知识网络
 * @param userId 用户ID
 * @param analysisResult 文本分析结果
 * @param existingNetwork 现有网络
 * @param configs 配置
 * @returns 更新后的网络
 */
export function updateKnowledgeNetwork(
  userId: string,
  analysisResult: TextAnalysisResult,
  existingNetwork: KnowledgeNetwork,
  configs?: {
    nodeGeneration?: NodeGenerationConfig;
    relationshipCalculation?: RelationshipCalculationConfig;
    networkUpdate?: NetworkUpdateConfig;
  }
): KnowledgeNetwork {
  const nodeConfig = configs?.nodeGeneration || DEFAULT_NODE_GENERATION_CONFIG;
  const relationshipConfig = configs?.relationshipCalculation || DEFAULT_RELATIONSHIP_CALCULATION_CONFIG;
  const networkConfig = configs?.networkUpdate || DEFAULT_NETWORK_UPDATE_CONFIG;
  
  // 1. 生成新节点
  const newNodes = generateKnowledgeNodes(
    userId,
    analysisResult,
    existingNetwork.nodes,
    nodeConfig
  );
  
  // 2. 合并节点
  const allNodes = [...existingNetwork.nodes, ...newNodes];
  
  // 3. 更新节点重要性
  const updatedNodes = updateNodeImportance(allNodes, analysisResult, nodeConfig);
  
  // 4. 计算新关系
  const newRelationships = calculateRelationships(
    userId,
    updatedNodes,
    existingNetwork.relationships,
    relationshipConfig
  );
  
  // 5. 合并关系
  const allRelationships = [...existingNetwork.relationships, ...newRelationships];
  
  // 6. 优化网络（剪枝和更新）
  const optimizedNetwork = optimizeKnowledgeNetwork(
    { nodes: updatedNodes, relationships: allRelationships },
    networkConfig
  );
  
  return optimizedNetwork;
}

/**
 * 更新节点重要性
 * @param nodes 节点列表
 * @param analysisResult 文本分析结果
 * @param config 配置
 * @returns 更新后的节点列表
 */
function updateNodeImportance(
  nodes: KnowledgeNode[],
  analysisResult: TextAnalysisResult,
  config: NodeGenerationConfig
): KnowledgeNode[] {
  return nodes.map(node => {
    // 检查节点是否在分析结果中
    const isInKeywords = (analysisResult.keywords || []).includes(node.name);
    const isInEntities = (analysisResult.entities || []).some(
      entity => entity.value === node.name
    );
    
    let newImportance = node.importance * config.importanceDecay;
    
    // 如果节点在分析结果中，增加重要性
    if (isInKeywords || isInEntities) {
      newImportance = Math.min(1.0, newImportance + 0.2);
    }
    
    return {
      ...node,
      importance: newImportance,
      updated_at: new Date()
    };
  });
}

/**
 * 优化知识网络
 * @param network 知识网络
 * @param config 配置
 * @returns 优化后的网络
 */
function optimizeKnowledgeNetwork(
  network: KnowledgeNetwork,
  config: NetworkUpdateConfig
): KnowledgeNetwork {
  // 1. 剪枝弱关系
  const prunedRelationships = network.relationships.filter(
    rel => rel.strength >= config.pruningThreshold
  );
  
  // 2. 去重关系
  const uniqueRelationships = removeDuplicateRelationships(prunedRelationships);
  
  // 3. 确保节点一致性（只保留有关系的节点）
  const nodeIdsWithRelationships = new Set(
    uniqueRelationships.flatMap(rel => [rel.source_node_id, rel.target_node_id])
  );
  
  const prunedNodes = network.nodes.filter(
    node => nodeIdsWithRelationships.has(node.id) || node.importance >= config.pruningThreshold
  );
  
  return {
    nodes: prunedNodes,
    relationships: uniqueRelationships
  };
}

/**
 * 移除重复关系
 * @param relationships 关系列表
 * @returns 去重后的关系列表
 */
function removeDuplicateRelationships(
  relationships: KnowledgeRelationship[]
): KnowledgeRelationship[] {
  const seen = new Set<string>();
  const unique: KnowledgeRelationship[] = [];
  
  relationships.forEach(rel => {
    // 确保源节点ID小于目标节点ID，以避免方向问题
    const key = rel.source_node_id < rel.target_node_id 
      ? `${rel.source_node_id}_${rel.target_node_id}`
      : `${rel.target_node_id}_${rel.source_node_id}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(rel);
    }
  });
  
  return unique;
}

/**
 * 批量更新知识网络
 * @param userId 用户ID
 * @param analysisResults 文本分析结果数组
 * @param existingNetwork 现有网络
 * @param configs 配置
 * @returns 更新后的网络
 */
export async function batchUpdateKnowledgeNetwork(
  userId: string,
  analysisResults: TextAnalysisResult[],
  existingNetwork: KnowledgeNetwork,
  configs?: {
    nodeGeneration?: NodeGenerationConfig;
    relationshipCalculation?: RelationshipCalculationConfig;
    networkUpdate?: NetworkUpdateConfig;
  }
): Promise<KnowledgeNetwork> {
  let updatedNetwork = existingNetwork;
  
  // 批量处理分析结果
  for (const result of analysisResults) {
    updatedNetwork = updateKnowledgeNetwork(
      userId,
      result,
      updatedNetwork,
      configs
    );
  }
  
  return updatedNetwork;
}

/**
 * 计算知识网络的统计信息
 * @param network 知识网络
 * @returns 统计信息
 */
export function calculateNetworkStats(network: KnowledgeNetwork) {
  const nodeCount = network.nodes.length;
  const relationshipCount = network.relationships.length;
  const averageNodeImportance = network.nodes.reduce(
    (sum, node) => sum + node.importance, 0
  ) / nodeCount || 0;
  const averageRelationshipStrength = network.relationships.reduce(
    (sum, rel) => sum + rel.strength, 0
  ) / relationshipCount || 0;
  
  // 计算网络密度
  const possibleRelationships = nodeCount * (nodeCount - 1) / 2;
  const density = possibleRelationships > 0 
    ? relationshipCount / possibleRelationships 
    : 0;
  
  return {
    nodeCount,
    relationshipCount,
    averageNodeImportance,
    averageRelationshipStrength,
    density
  };
}
