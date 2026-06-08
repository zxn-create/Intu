# IntU — 兴趣驱动的轻量内容社区与种草电商一体化平台

## 项目概览

IntU 是一个兴趣驱动的内容社区 + 种草电商一体化平台，核心创新点在于**兴趣基因演化推荐算法**。

### 核心功能
- **首页 (Home)**: Hero区 + 4大功能入口卡片 + 算法创新介绍 + Canvas粒子背景 + 实时平台统计
- **灵感流 (Feed)**: 三栏布局的个性化推荐内容流，兴趣标签筛选、发布种草、兴趣画像展示、评论系统、信息茧房检测
- **同好社区 (Community)**: 兴趣星球/圈层体系，加入/创建圈层，圈层详情弹窗，热门话题
- **灵感商城 (Shop)**: 算法优选商品，分类筛选，关联种草笔记，购物车，排序切换
- **个人主页 (Profile)**: 兴趣基因雷达图、兴趣权重详情、签到系统、成就系统、兴趣演化时间线、信息茧房检测
- **算法洞察 (Insights)**: 推荐算法可视化大屏，因子分解图，兴趣演化曲线，多样性指数

### 算法创新（国奖核心卖点）
- **四维加权混合推荐**：兴趣匹配(50%) + 互动热度(25%) + 时间新鲜度(15%) + 协同过滤(10%)
- **兴趣画像动态演化**：每次点赞/收藏/想买行为实时更新用户兴趣权重向量
- **信息茧房检测**：基于兴趣分布的Shannon熵计算多样性指数，实时检测并预警
- **多样性惩罚机制**：连续同类内容自动降权，保证信息流多样性
- **探索因子**：对未知标签给予基础分0.1，避免信息茧房
- **协同过滤模拟**：基于隐式反馈构建用户相似度

## 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI**: shadcn/ui + Tailwind CSS 4
- **State**: React Context + localStorage 持久化
- **Theme**: next-themes (dark/light)
- **Icons**: lucide-react

## 目录结构

```
src/
├── app/
│   ├── page.tsx              # 首页 - Hero + 功能卡片 + 算法介绍 + 平台统计
│   ├── layout.tsx            # Root Layout - ThemeProvider + AppProvider + Navbar
│   ├── globals.css           # 全局样式 - 紫色主题 + 玻璃态 + 动画
│   ├── feed/page.tsx         # 灵感流 - 三栏布局 + 评论 + 信息茧房检测
│   ├── community/page.tsx    # 同好社区 - 圈层列表 + 详情弹窗 + 创建
│   ├── shop/page.tsx         # 灵感商城 - 商品网格 + 购物车 + 详情弹窗
│   ├── profile/page.tsx      # 个人主页 - 雷达图 + 签到 + 成就 + 演化时间线
│   ├── insights/page.tsx     # 算法洞察 - 可视化大屏 + 因子分解 + 演化曲线
│   └── api/
│       ├── recommend/route.ts    # GET 推荐引擎接口
│       ├── algorithm/route.ts    # GET 算法详情接口
│       ├── profile/update/route.ts # POST 兴趣权重更新
│       └── checkin/route.ts      # POST 签到
├── components/
│   ├── navbar.tsx            # 顶部导航 + 通知 + 用户菜单
│   ├── particle-canvas.tsx   # Canvas 粒子背景动画
│   └── ui/                   # shadcn/ui 组件库
└── lib/
    ├── data.ts               # 数据层 - 类型定义 + Mock数据 + 成就系统
    ├── recommendation.ts     # 推荐算法引擎 + 多样性检测 + 协同过滤
    ├── store.tsx             # 全局状态管理 (Context) + 评论/购物车/圈层
    └── utils.ts              # 工具函数
```

## 构建与测试命令

```bash
pnpm install          # 安装依赖
pnpm dev              # 开发环境 (端口 5000)
pnpm build            # 构建
pnpm start            # 生产环境
pnpm ts-check         # TypeScript 类型检查
pnpm lint             # ESLint 检查
```

## 编码规范

- TypeScript strict 模式，禁止隐式 any
- 函数参数/返回值必须标注类型
- 禁止在 JSX 渲染中使用 Date.now() / Math.random() 等不纯函数，必须用 useMemo/useEffect
- CSS 使用 Tailwind 工具类 + globals.css 中的自定义类 (glass-panel, gradient-text, glow-purple)
- 动画使用 CSS keyframes (animate-fade-up, score-bar)
- 图片使用 picsum.photos 占位

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| /api/recommend | GET | 推荐引擎 - 返回排序后的 feed/products/circles |
| /api/algorithm | GET | 算法详情 - 四维因子说明 |
| /api/profile/update | POST | 更新兴趣权重 (tag, action) |
| /api/checkin | POST | 每日签到 |

## 关键设计决策

1. **状态持久化**: localStorage 保存用户交互状态，刷新不丢失
2. **推荐实时演化**: 每次交互后自动重新计算推荐分数并排序
3. **信息茧房检测**: 基于Shannon熵的多样性指数，实时预警
4. **玻璃态设计**: glass-panel 毛玻璃 + 紫色渐变主题 + 粒子背景
5. **暗色模式优先**: 默认暗色主题，支持切换
6. **算法透明度**: 个人主页和洞察页展示推荐因子，体现负责任AI

## 竞赛亮点

1. **算法创新**: 兴趣基因动态演化 + 四维加权融合 + 多样性惩罚 + 探索因子
2. **信息茧房检测**: Shannon熵多样性指数 + 实时预警 + 可视化
3. **内容-电商闭环**: 种草笔记直达商品，商品关联真实笔记
4. **算法透明度**: 推荐理由展示 + 因子分解 + 可视化大屏
5. **成就系统**: 社交/内容/商业/探索四维成就，提升用户粘性
6. **兴趣演化时间线**: 可视化用户兴趣变迁历程
