# 部署文档

## 1. 部署前准备

### 1.1 环境要求
- Node.js 16.0 或更高版本
- npm 7.0 或更高版本
- 一个 Supabase 项目（用于用户认证和数据存储）
- 一个 OpenAI API 密钥（用于文本分析功能）

### 1.2 依赖安装

```bash
# 安装依赖
npm install

# 运行测试套件（确保功能正常）
npm test

# 运行类型检查（确保类型安全）
npm run check

# 运行代码质量检查（确保代码规范）
npm run lint

# 构建项目（生成生产环境文件）
npm run build
```

## 2. 环境变量配置

### 2.1 必要的环境变量

创建 `.env` 文件，添加以下环境变量：

```env
# OpenAI API 密钥
VITE_OPENAI_API_KEY=your-openai-api-key

# Supabase 配置
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 2.2 Supabase 配置

1. 登录 Supabase 控制台，创建一个新的项目
2. 在项目设置中获取 `Project URL` 和 `Anon API Key`
3. 在 `.env` 文件中填入这些值
4. 启用 Supabase Auth 功能，配置邮箱登录

## 3. 部署步骤

### 3.1 构建项目

```bash
npm run build
```

构建完成后，生产环境文件会生成在 `dist` 目录中。

### 3.2 部署到静态网站托管服务

#### 3.2.1 Vercel 部署

1. 登录 Vercel 控制台
2. 点击 "New Project"
3. 导入你的 Git 仓库
4. 在环境变量设置中添加 `.env` 文件中的变量
5. 点击 "Deploy"

#### 3.2.2 Netlify 部署

1. 登录 Netlify 控制台
2. 点击 "Add new site"
3. 选择 "Import an existing project"
4. 连接你的 Git 仓库
5. 在 "Build settings" 中设置：
   - Build command: `npm run build`
   - Publish directory: `dist`
6. 在环境变量设置中添加 `.env` 文件中的变量
7. 点击 "Deploy site"

#### 3.2.3 GitHub Pages 部署

1. 安装 `gh-pages` 包：
   ```bash
   npm install --save-dev gh-pages
   ```

2. 在 `package.json` 中添加部署脚本：
   ```json
   "scripts": {
     "deploy": "gh-pages -d dist"
   }
   ```

3. 构建并部署：
   ```bash
   npm run build
   npm run deploy
   ```

## 4. 生产环境注意事项

### 4.1 安全措施
- 确保所有环境变量都通过安全的方式管理，不要在代码中硬编码
- 启用 HTTPS 协议
- 配置适当的 CORS 策略

### 4.2 性能优化
- 启用浏览器缓存
- 配置 CDN 加速静态资源
- 考虑使用服务端渲染 (SSR) 提高首屏加载速度
- 对大型依赖库（如 d3.js）考虑使用动态导入

### 4.3 监控和日志
- 配置错误监控（如 Sentry）
- 启用访问日志
- 设置性能监控

## 5. 性能优化建议

### 5.1 代码分割
- 使用动态导入分割大型组件
- 配置 Rollup 手动分块策略

### 5.2 资源优化
- 压缩图片资源
- 使用现代图片格式（如 WebP）
- 延迟加载非关键资源

### 5.3 缓存策略
- 配置合理的 HTTP 缓存头
- 使用 Service Worker 缓存静态资源
- 实现本地存储缓存（如 localStorage）

## 6. 故障排除

### 6.1 常见问题

#### 6.1.1 OpenAI API 调用失败
- 检查 API 密钥是否正确
- 检查 API 调用频率是否超过限制
- 检查网络连接是否正常

#### 6.1.2 Supabase 认证失败
- 检查 Supabase URL 和 Anon Key 是否正确
- 检查 Supabase 项目是否启用了 Auth 功能
- 检查用户邮箱是否已验证

#### 6.1.3 构建失败
- 检查 TypeScript 类型错误
- 检查依赖是否正确安装
- 检查环境变量是否配置完整

### 6.2 调试技巧
- 使用浏览器开发工具查看网络请求和错误
- 查看服务器日志
- 启用详细的错误日志记录

## 7. 部署后验证

### 7.1 功能验证
- 测试用户注册和登录
- 测试日记记录和查看
- 测试知识网络功能
- 测试文本分析功能

### 7.2 性能验证
- 检查页面加载时间
- 测试响应式布局
- 验证在不同设备和浏览器上的表现

## 8. 维护和更新

### 8.1 定期更新
- 定期更新依赖包
- 监控安全漏洞
- 优化代码和性能

### 8.2 备份策略
- 定期备份 Supabase 数据
- 备份重要的用户数据
- 建立灾难恢复计划

---

部署完成后，你的人生记忆知识库应用将正式上线，用户可以开始使用它来记录和管理他们的人生记忆和知识网络。