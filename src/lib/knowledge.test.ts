import { 
  generateKnowledgeNodes, 
  calculateRelationships, 
  updateKnowledgeNetwork, 
  batchUpdateKnowledgeNetwork, 
  calculateNetworkStats
} from './knowledge';

// 模拟文本分析结果
const mockAnalysisResult = {
  sentiment: 'positive',
  keywords: ['健康', '运动', '饮食', '睡眠', '心情'],
  summary: '保持健康的生活方式，包括运动、饮食和睡眠，对心情有积极影响。',
  entities: [
    { type: 'concept', value: '健康生活方式' },
    { type: 'activity', value: '运动' },
    { type: 'activity', value: '饮食' },
    { type: 'activity', value: '睡眠' },
    { type: 'emotion', value: '心情' }
  ]
};

// 类型断言
const typedAnalysisResult = mockAnalysisResult as {
  sentiment: 'positive' | 'negative' | 'neutral';
  keywords: string[];
  summary: string;
  entities: Array<{ type: string; value: string }>;
};

// 模拟现有网络
const mockExistingNetwork = {
  nodes: [
    {
      id: 'node_1',
      user_id: 'user_1',
      name: '健康',
      type: 'concept',
      importance: 0.8,
      created_at: new Date('2024-01-01')
    },
    {
      id: 'node_2',
      user_id: 'user_1',
      name: '运动',
      type: 'activity',
      importance: 0.7,
      created_at: new Date('2024-01-02')
    }
  ],
  relationships: [
    {
      id: 'rel_1',
      user_id: 'user_1',
      source_node_id: 'node_1',
      target_node_id: 'node_2',
      strength: 0.6,
      type: 'related',
      created_at: new Date('2024-01-02')
    }
  ]
};

describe('知识管理服务测试', () => {
  test('生成知识节点', () => {
    const userId = 'user_1';
    const newNodes = generateKnowledgeNodes(userId, typedAnalysisResult, mockExistingNetwork.nodes);
    
    // 验证生成的节点数量
    expect(newNodes.length).toBeGreaterThan(0);
    
    // 验证节点属性
    newNodes.forEach(node => {
      expect(node.user_id).toBe(userId);
      expect(node.name).toBeTruthy();
      expect(node.type).toBe('concept');
      expect(node.importance).toBe(1.0);
      expect(node.created_at).toBeInstanceOf(Date);
    });
    
    // 验证不会生成重复节点
    const nodeNames = newNodes.map(node => node.name);
    const uniqueNodeNames = [...new Set(nodeNames)];
    expect(nodeNames.length).toBe(uniqueNodeNames.length);
  });
  
  test('计算节点间关系', () => {
    const userId = 'user_1';
    const allNodes = [...mockExistingNetwork.nodes, ...generateKnowledgeNodes(userId, typedAnalysisResult, mockExistingNetwork.nodes)];
    const newRelationships = calculateRelationships(userId, allNodes, mockExistingNetwork.relationships);
    
    // 验证生成的关系数量
    expect(newRelationships.length).toBeGreaterThan(0);
    
    // 验证关系属性
    newRelationships.forEach(rel => {
      expect(rel.user_id).toBe(userId);
      expect(rel.source_node_id).toBeTruthy();
      expect(rel.target_node_id).toBeTruthy();
      expect(rel.strength).toBeGreaterThanOrEqual(0);
      expect(rel.strength).toBeLessThanOrEqual(1);
      expect(rel.type).toBe('related');
      expect(rel.created_at).toBeInstanceOf(Date);
    });
    
    // 验证不会生成重复关系
    const relationKeys = newRelationships.map(rel => `${rel.source_node_id}_${rel.target_node_id}`);
    const uniqueRelationKeys = [...new Set(relationKeys)];
    expect(relationKeys.length).toBe(uniqueRelationKeys.length);
  });
  
  test('更新知识网络', () => {
    const userId = 'user_1';
    const updatedNetwork = updateKnowledgeNetwork(userId, typedAnalysisResult, mockExistingNetwork);
    
    // 验证网络结构
    expect(updatedNetwork.nodes).toBeInstanceOf(Array);
    expect(updatedNetwork.relationships).toBeInstanceOf(Array);
    
    // 验证节点数量增加
    expect(updatedNetwork.nodes.length).toBeGreaterThanOrEqual(mockExistingNetwork.nodes.length);
    
    // 验证关系数量增加
    expect(updatedNetwork.relationships.length).toBeGreaterThanOrEqual(mockExistingNetwork.relationships.length);
  });
  
  test('批量更新知识网络', async () => {
    const userId = 'user_1';
    const analysisResults = [typedAnalysisResult, typedAnalysisResult];
    const updatedNetwork = await batchUpdateKnowledgeNetwork(userId, analysisResults, mockExistingNetwork);
    
    // 验证网络结构
    expect(updatedNetwork.nodes).toBeInstanceOf(Array);
    expect(updatedNetwork.relationships).toBeInstanceOf(Array);
    
    // 验证节点数量增加
    expect(updatedNetwork.nodes.length).toBeGreaterThanOrEqual(mockExistingNetwork.nodes.length);
    
    // 验证关系数量增加
    expect(updatedNetwork.relationships.length).toBeGreaterThanOrEqual(mockExistingNetwork.relationships.length);
  });
  
  test('计算知识网络统计信息', () => {
    const stats = calculateNetworkStats(mockExistingNetwork);
    
    // 验证统计信息结构
    expect(stats).toHaveProperty('nodeCount');
    expect(stats).toHaveProperty('relationshipCount');
    expect(stats).toHaveProperty('averageNodeImportance');
    expect(stats).toHaveProperty('averageRelationshipStrength');
    expect(stats).toHaveProperty('density');
    
    // 验证统计信息值
    expect(stats.nodeCount).toBe(mockExistingNetwork.nodes.length);
    expect(stats.relationshipCount).toBe(mockExistingNetwork.relationships.length);
    expect(stats.averageNodeImportance).toBeGreaterThan(0);
    expect(stats.averageRelationshipStrength).toBeGreaterThan(0);
    expect(stats.density).toBeGreaterThan(0);
  });
  
  test('网络优化功能', () => {
    const userId = 'user_1';
    const updatedNetwork = updateKnowledgeNetwork(userId, typedAnalysisResult, mockExistingNetwork);
    
    // 验证网络优化后节点和关系的有效性
    expect(updatedNetwork.nodes.every(node => node.importance >= 0.05)).toBe(true);
    expect(updatedNetwork.relationships.every(rel => rel.strength >= 0.05)).toBe(true);
  });
});
