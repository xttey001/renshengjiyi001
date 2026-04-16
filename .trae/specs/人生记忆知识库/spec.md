# 人生记忆知识库 - 产品需求文档

## Overview
- **Summary**: 人生记忆知识库是一个日记形式的个人知识管理系统，帮助用户记录每日感悟并通过AI智能分析构建知识网络。
- **Purpose**: 解决用户对个人经历、感悟的有效管理和知识化存储问题，将零散的个人记忆转化为结构化的知识体系。
- **Target Users**: 需要记录生活、整理思想的个人用户。

## Goals
- 实现日记形式的知识记录功能
- 通过AI分析提取核心关键词和情感倾向
- 构建知识树和知识网络，实现知识点之间的关联
- 支持通过关键词查询和浏览相关回忆
- 提供直观的知识网络可视化界面

## Non-Goals (Out of Scope)
- 不支持多人协作功能
- 不提供公开分享功能
- 不包含复杂的数据分析工具
- 不支持多媒体内容的深度分析

## Background & Context
- 个人知识管理已成为现代生活的重要组成部分
- 传统日记工具缺乏知识结构化和关联分析能力
- AI技术的发展使得自动关键词提取和情感分析成为可能
- 知识图谱技术为知识关联提供了有效的可视化手段

## Functional Requirements
- **FR-1**: 用户注册和登录功能
- **FR-2**: 日记编辑和保存功能
- **FR-3**: AI自动分析日记内容，提取关键词和情感倾向
- **FR-4**: 知识节点和关系的自动生成和管理
- **FR-5**: 知识网络可视化展示
- **FR-6**: 关键词查询和关联回忆功能

## Non-Functional Requirements
- **NFR-1**: 系统响应时间不超过2秒
- **NFR-2**: 数据安全和隐私保护
- **NFR-3**: 界面美观易用，支持响应式设计
- **NFR-4**: 系统稳定性和可靠性

## Constraints
- **Technical**: 使用React + TypeScript + Supabase + OpenAI API
- **Business**: 初期为免费服务，后续可能考虑付费升级
- **Dependencies**: 依赖OpenAI API进行文本分析

## Assumptions
- 用户具有基本的计算机操作能力
- 用户愿意提供日记内容进行AI分析
- 网络连接稳定，能够访问OpenAI API

## Acceptance Criteria

### AC-1: 用户注册和登录
- **Given**: 用户访问系统
- **When**: 用户输入邮箱和密码进行注册/登录
- **Then**: 系统验证信息并完成认证，用户进入首页
- **Verification**: `programmatic`

### AC-2: 日记编辑和保存
- **Given**: 用户进入日记编辑页面
- **When**: 用户输入标题和内容，点击保存
- **Then**: 系统保存日记并显示成功提示
- **Verification**: `programmatic`

### AC-3: AI分析功能
- **Given**: 用户输入日记内容
- **When**: 用户点击分析按钮
- **Then**: 系统调用AI服务，提取关键词和情感倾向并显示结果
- **Verification**: `programmatic`

### AC-4: 知识网络生成
- **Given**: 用户保存带有关键词的日记
- **When**: 系统处理日记内容
- **Then**: 系统自动更新知识网络，添加新的节点和关系
- **Verification**: `programmatic`

### AC-5: 知识网络可视化
- **Given**: 用户进入知识网络页面
- **When**: 系统加载用户的知识网络数据
- **Then**: 系统以图形化方式展示知识节点和关系
- **Verification**: `human-judgment`

### AC-6: 关键词查询
- **Given**: 用户在搜索框输入关键词
- **When**: 用户点击搜索按钮
- **Then**: 系统显示与关键词相关的所有日记和知识节点
- **Verification**: `programmatic`

## Open Questions
- [ ] OpenAI API的使用成本和限制
- [ ] 知识网络的规模增长对性能的影响
- [ ] 数据备份和恢复策略