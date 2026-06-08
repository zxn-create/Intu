"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, X, ThumbsUp, ThumbsDown, ArrowUp, Sparkles, 
  Users, Zap, HelpCircle, Minimize2, Maximize2, Bot,
  TrendingUp, ShoppingBag, PenLine, Tag, Award, Star,
  Wallet, Compass, Flame, Crown, MessageCircle, Heart,
  Share2, Bookmark, Eye, Gift, Shield, Lightbulb, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

// ==================== 类型定义 ====================

interface KnowledgeItem {
  answer: (context?: ChatContext, userProfile?: UserProfile) => string;
  keywords: string[];
  category: string;
  shortDesc: string;
}

interface ChatContext {
  lastTopic?: string;
  userLevel?: string;
  conversationHistory?: string[];
  lastInteraction?: number;
}

interface UserProfile {
  interests: string[];
  level: string;
  levelScore: number;
  totalPosts: number;
  totalLikes: number;
  totalFollowers: number;
  joinDays: number;
  lastActive?: number;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  intent?: string;
  feedback?: 'up' | 'down';
}

// ==================== 全局状态管理 ====================

let globalUserProfile: UserProfile = {
  interests: ['种草', '好物分享'],
  level: '萌芽创作者',
  levelScore: 250,
  totalPosts: 3,
  totalLikes: 47,
  totalFollowers: 23,
  joinDays: 15,
  lastActive: Date.now()
};

let conversationContext: ChatContext = {
  lastTopic: undefined,
  userLevel: '萌芽创作者',
  conversationHistory: [],
  lastInteraction: Date.now()
};

// ==================== 增强版知识库 ====================

const intentHandlers: Record<string, KnowledgeItem> = {
  'platform_intro': {
    keywords: ['平台', '介绍', 'IntU', '这是什么', '做什么', '功能', '特色', '优势', '社区'],
    category: 'platform',
    shortDesc: '了解平台功能和特色',
    answer: (ctx, profile) => {
      const levelBadge = profile?.level === '萌芽创作者' ? '🌟 新朋友' : `🏆 ${profile?.level}`;
      const timeSlot = new Date().getHours();
      const greeting = timeSlot < 12 ? '早上好' : timeSlot < 18 ? '下午好' : '晚上好';
      
      return `✨ **${greeting}！欢迎来到 IntU 种草社区** ${levelBadge}

**🎯 IntU 是什么？**
IntU 是一个「兴趣驱动」的轻量内容社区与种草电商一体化平台。我们相信：**每个人都是某个领域的专家**，真实分享最有力量。

**💎 核心功能**

| 功能 | 说明 | 亮点 |
|-----|------|------|
| 📝 **灵感流** | 个性化内容推荐 | AI算法精准匹配 |
| ✏️ **发布笔记** | 图文/短视频创作 | AI实时评分优化 |
| 🛍️ **种草商城** | 算法优选好物 | 边看边买，一键下单 |
| 👥 **同好圈** | 兴趣社交圈子 | 找到志同道合的朋友 |
| 📊 **算法洞察** | 推荐透明化 | 查看你的兴趣雷达图 |

**📈 平台数据**
• 注册用户：20万+ ｜ 日活：5万+
• 累计笔记：20万+ ｜ 月GMV：500万+

**💡 你的状态**
${profile?.totalPosts === 0 ? '你还没有发布过笔记，试试点击底部"+"发布第一篇吧！✨' : `你已经发布了 ${profile?.totalPosts} 篇笔记，获得 ${profile?.totalLikes} 个赞，继续加油！🎉`}

有什么具体想了解的吗？`;
    }
  },

  'publish_guide': {
    keywords: ['发布', '笔记', '发笔记', '投稿', '怎么写', '创作', '写内容', '如何发布'],
    category: 'create',
    shortDesc: '发布笔记完整教程',
    answer: (ctx, profile) => {
      const experience = profile?.totalPosts || 0;
      let suggestion = '';
      let specialTip = '';
      
      if (experience === 0) {
        suggestion = '🎉 **新手福利**：首篇笔记会获得额外50%流量扶持！';
        specialTip = '💡 **选题建议**：从你最擅长的领域开始，比如分享你最近买到的好物、你的兴趣爱好、或者生活小技巧。真实最重要！';
      } else if (experience < 5) {
        suggestion = '📈 **进阶建议**：保持每周3-5篇更新，流量会持续增长。你的笔记数量还不多，有很大成长空间！';
        specialTip = '💡 **优化方向**：尝试优化标题格式，使用「数字+关键词+痛点」的组合，点击率能提升30%+';
      } else if (experience < 20) {
        suggestion = '🏆 **成熟创作者**：你已经有一定积累了，可以尝试参与热门话题挑战，获得更多曝光！';
        specialTip = '💡 **突破建议**：考虑做系列内容，培养用户期待感，比如「我的100件好物分享」系列';
      } else {
        suggestion = '👑 **资深创作者**：可以考虑品牌合作变现了！保持高质量输出，收益会很可观。';
        specialTip = '💡 **变现建议**：你的内容质量已经很不错了，可以尝试接一些品牌合作，单篇报价500-3000元不等。';
      }
      
      return `📝 **发布笔记完整指南**

**📋 第一步：准备内容**
• 准备 3-9 张高清图片（建议实拍，统一风格）
• 构思标题（15-30字，含关键词/数字/痛点）
• 规划正文结构（开头吸引-正文干货-结尾互动）

**✏️ 第二步：填写信息**
1. 点击底部导航栏「+」按钮
2. 输入标题（AI会实时评分，给出优化建议）
3. 撰写正文（建议 200 字以上，分段清晰）
4. 上传图片（支持裁剪/滤镜/排序）
5. 添加 3-5 个精准标签
6. 选择相关话题

**🤖 第三步：AI优化**
• 查看 AI 评分（0-100分）
• 根据具体建议逐项修改
• 80分以上有很大爆款潜力
• 90分以上有机会获得首页推荐

**⏰ 第四步：选择发布时间**
• 🌙 晚间黄金档：20:00-22:00（流量最高）
• ☀️ 周末上午：10:00-12:00（休闲时段）
• 🌤️ 工作日午间：12:00-14:00（碎片时间）

${suggestion}

${specialTip}

**📊 预期效果**
优质笔记在发布后24小时内可获得：
• 曝光量：2000-10000
• 点赞数：50-500
• 收藏数：20-200

需要我帮你构思具体的笔记主题吗？`;
    }
  },

  'growth_tips': {
    keywords: ['曝光', '流量', '涨粉', '热门', '爆款', '怎么火', '阅读量', '浏览量', '粉丝增长'],
    category: 'growth',
    shortDesc: '获取更多曝光和粉丝',
    answer: (ctx, profile) => {
      const followerCount = profile?.totalFollowers || 0;
      let strategy = '';
      let target = '';
      
      if (followerCount < 100) {
        strategy = '🎯 **新手阶段**：重点提升内容质量，前10篇笔记决定账号基调。';
        target = '📌 **本周目标**：粉丝达到 50，发3篇笔记';
      } else if (followerCount < 500) {
        strategy = '📈 **成长阶段**：保持更新频率，积极与粉丝互动，这个阶段粉丝粘性最高。';
        target = '📌 **本周目标**：粉丝达到 200，互动率提升到5%';
      } else if (followerCount < 2000) {
        strategy = '🏆 **爆发阶段**：可以尝试系列内容，打造个人IP，转化率最高。';
        target = '📌 **本周目标**：粉丝达到 1000，单篇曝光破万';
      } else {
        strategy = '👑 **头部创作者**：可以考虑跨平台分发，建立个人品牌矩阵。';
        target = '📌 **本周目标**：粉丝增长20%，尝试品牌合作';
      }
      
      return `🔥 **曝光增长完整策略**

**📊 曝光影响因素权重**
\`\`\`
曝光量 = 内容质量(40%) + 互动数据(30%) + 发布时间(15%) + 话题标签(10%) + 账号权重(5%)
\`\`\`

**🎯 具体执行方案**

**1. 标题优化公式**
| 类型 | 公式 | 效果提升 |
|-----|------|---------|
| 数字型 | 「5款XXX测评」 | 点击率 +35% |
| 痛点型 | 「XXX千万别错过」 | 点击率 +28% |
| 对比型 | 「A vs B 哪个好」 | 互动率 +42% |
| 结果型 | 「亲测XXX有效」 | 收藏率 +50% |

**2. 内容结构模板**
\`\`\'
【开头】3行抓住注意力 + 设置悬念
【正文】分点阐述 + 真实体验 + 对比分析
【结尾】总结 + 引导互动 + 预告下期
\`\`\'

**3. 互动技巧**
• 发布后1小时内积极回复评论（权重加成+30%）
• 主动给相似领域创作者点赞互动
• 在评论区置顶引导性问题
• 每周固定时间发布，培养用户习惯

**4. 标签策略**
• 大类标签(1-2个) + 细分标签(2-3个) + 热门话题(0-1个)
• 示例：#美妆 #粉底液测评 #油皮亲妈

${strategy}

${target}

📈 **按此策略执行7天，预期效果**：
• 曝光量提升 200-500%
• 粉丝增长 50-200%
• 互动率提升 30-50%

你已经发布了 ${profile?.totalPosts} 篇笔记，获得 ${profile?.totalLikes} 个赞，继续加油！`;
    }
  },

  'algorithm_explain': {
    keywords: ['算法', '推荐', '怎么推荐', '推荐原理', '推送', '推荐逻辑', '算法原理'],
    category: 'algorithm',
    shortDesc: '了解推荐算法原理',
    answer: (ctx, profile) => {
      const interests = profile?.interests || [];
      let personalizedNote = '';
      if (interests.length > 0) {
        personalizedNote = `\n\n🔍 **根据你的兴趣**：系统检测到你关注「${interests.slice(0, 3).join('、')}」领域，会优先推荐相关内容。你可以在「算法洞察」页面查看详细数据。`;
      }
      
      return `🎯 **IntU 推荐算法完全解密**

**🧬 四维混合推荐引擎**
\`\`\`
最终得分 = 50% × 兴趣匹配 + 25% × 互动热度 + 15% × 时间新鲜度 + 10% × 协同过滤
\`\`\`

**1️⃣ 兴趣匹配（50%）- 权重最高**
基于你的行为动态计算用户兴趣向量：
\`\`\`
兴趣权重 = Σ(行为类型权重 × 时间衰减)
行为类型权重：
• 浏览(0.5) → 点赞(1.0) → 收藏(2.0) 
• 评论(2.0) → 分享(3.0) → 购买(5.0)
时间衰减：7天内100%，30天内70%，90天内40%
\`\`\`

**2️⃣ 互动热度（25%）**
内容的实时受欢迎程度：
\`\`\`
热度分 = 点赞率×0.3 + 评论率×0.4 + 收藏率×0.2 + 分享率×0.1
\`\`\`

**3️⃣ 时间新鲜度（15%）**
• 24小时内：权重 1.0（最高）
• 48小时内：权重 0.8
• 72小时内：权重 0.6
• 7天后：权重 0.3

**4️⃣ 协同过滤（10%）**
• 「看了这篇的人也看了」逻辑
• 相似兴趣用户的偏好矩阵
• 物品协同过滤算法

**🔄 实时更新机制**
每次你的互动（点击、点赞、评论），算法都会在 5 分钟内更新你的兴趣画像，推荐越来越精准！

**🔓 打破信息茧房**
当检测到你的兴趣熵值 < 0.4 时，系统会自动推荐跨领域内容（约5%流量），保持视野开阔。
${personalizedNote}

💡 **小贴士**：多给不同类型内容点赞，算法会更快了解你的真实喜好！`;
    }
  },

  'ai_score': {
    keywords: ['AI评分', '评分', '智能评分', 'AI评价', '打分', '怎么评分', '评分标准'],
    category: 'ai',
    shortDesc: 'AI评分标准和优化',
    answer: (ctx, profile) => {
      return `🤖 **AI 评分系统完全解析**

**📊 评分维度与权重**
\`\`\`
总分 = 标题(30) + 内容(40) + 标签(15) + 情感表达(15)
\`\`\`

**标题质量（30分）**
| 标准 | 分值 | 说明 |
|-----|------|------|
| 长度适中 | 10分 | 15-30字最佳 |
| 吸引力 | 10分 | 含关键词/数字/痛点 |
| AI评分 | 10分 | 语义理解和吸引力预测 |

**内容质量（40分）**
| 标准 | 分值 | 说明 |
|-----|------|------|
| 字数达标 | 10分 | ≥200字及格，≥300字满分 |
| 结构清晰 | 10分 | 有小标题/分段/emoji |
| 信息密度 | 10分 | 有价值信息比例 |
| 原创度 | 10分 | 查重检测，原创加分 |

**标签质量（15分）**
| 标准 | 分值 | 说明 |
|-----|------|------|
| 数量适中 | 5分 | 3-5个最佳 |
| 精准度 | 5分 | 与内容相关度高 |
| 热度 | 5分 | 含热门/趋势标签 |

**情感表达（15分）**
| 标准 | 分值 | 说明 |
|-----|------|------|
| 真实感 | 5分 | 非AI生成痕迹 |
| 情感共鸣 | 5分 | 能引发读者情绪 |
| 互动引导 | 5分 | 结尾有提问/号召 |

**🏆 评级与流量扶持**

| 分数 | 等级 | 流量扶持 | 推荐位 |
|-----|------|---------|--------|
| 95-100 | SSS 🌟🌟🌟 | +200% | 首页置顶 |
| 90-94 | SS 🌟🌟 | +150% | 首页推荐 |
| 85-89 | S 🌟 | +100% | 分类推荐 |
| 80-84 | A+ 🎖️ | +70% | 加权推荐 |
| 75-79 | A | +50% | 正常推荐 |
| 70-74 | B+ | +30% | 正常推荐 |
| 65-69 | B | +10% | 基础流量 |
| 60-64 | C | 0% | 基础流量 |
| <60 | D | -20% | 建议优化 |

**💡 快速提分技巧**
1. 标题加入数字（如「5款」「3个」）+5分
2. 正文分段使用emoji小标题 +8分
3. 结尾加开放式问题 +5分
4. 使用3-5个精准标签 +5分
5. 真实体验分享（避免AI味）+10分

📈 **80分以上的内容有70%概率成为爆款！**`;
    }
  },

  'creator_reward': {
    keywords: ['赚钱', '收益', '激励', '变现', '收入', '创作者激励', '怎么赚钱', '收益提现'],
    category: 'reward',
    shortDesc: '创作者变现和收益',
    answer: (ctx, profile) => {
      const level = profile?.level || '萌芽创作者';
      const score = profile?.levelScore || 0;
      
      const levelInfo: Record<string, { next: string; need: number; earning: string }> = {
        '萌芽创作者': { next: '潜力创作者', need: 1000, earning: '0-100元/月' },
        '潜力创作者': { next: '实力创作者', need: 5000, earning: '100-500元/月' },
        '实力创作者': { next: '顶级创作者', need: 20000, earning: '500-3000元/月' },
        '顶级创作者': { next: '殿堂创作者', need: 50000, earning: '3000-20000元/月' }
      };
      
      const current = levelInfo[level] || levelInfo['萌芽创作者'];
      const progress = Math.min(100, Math.floor((score / current.need) * 100));
      const remaining = current.need - score;
      
      return `💰 **创作者激励与变现体系**

**📈 种草力指数（GPR）**
\`\`\`
GPR = 40% × 互动率 + 35% × 转化率 + 25% × 内容质量分
\`\`\`

**🏆 创作者等级体系**

| 等级 | GPR分数 | 预估月收益 | 核心权益 |
|-----|---------|-----------|---------|
| 🌱 萌芽创作者 | 0-1000 | 0-100元 | 基础流量、新手扶持、7天成长顾问 |
| 🌿 潜力创作者 | 1000-5000 | 100-500元 | 流量加权+30%、品牌内测资格 |
| 🌳 实力创作者 | 5000-20000 | 500-3000元 | 品牌合作对接、专属运营支持 |
| 🌲 顶级创作者 | 20000-50000 | 3000-20000元 | 广告分成、线下活动邀请 |
| 👑 殿堂创作者 | 50000+ | 20000+元 | 平台签约、定制IP打造 |

**你的当前状态**
\`\`\'
当前等级：${level}
GPR分数：${score}
升级进度：${'█'.repeat(Math.floor(progress/10))}${'░'.repeat(10-Math.floor(progress/10))} ${progress}%
距离${current.next}还需 ${remaining} 分
\`\`\`

**💎 四大收益来源**

1. **平台激励** 📊
   • 根据 GPR 按月结算
   • 基础激励 + 爆款奖励
   • S级内容额外 +50%

2. **品牌合作** 🤝
   • 平台智能匹配品牌方
   • 单篇报价：200-5000元
   • 长期合作溢价 20-50%

3. **广告分成** 📢
   • 商品卡点击分成
   • 成交佣金 5-15%
   • 专属优惠券转化加成

4. **粉丝打赏** 💝
   • 直接打赏 100% 归创作者
   • 礼物兑换收益
   • 粉丝订阅专属内容

**🎁 额外奖励机制**
• 周榜 Top10：100-1000 元
• 月榜 Top3：3000-10000 元
• 爆款笔记（10w+曝光）：500 元/篇
• 新人首月额外奖励：200 元

**📈 收益提升公式**
\`\`\`
月收益 = 基础激励 × 等级系数 + Σ品牌合作收入 + 分成收入 + 额外奖励
\`\`\`

💡 **行动建议**：保持每周3-5篇更新，内容质量保持在A级以上，互动率做到5%以上，3个月内收益可达3000+元/月！`;
    }
  },

  'shopping_guide': {
    keywords: ['好物', '推荐', '买什么', '商品', '种草', '好物推荐', '值得买', '购物', '选购'],
    category: 'shopping',
    shortDesc: '好物推荐和选购指南',
    answer: (ctx, profile) => {
      const interests = profile?.interests || [];
      let personalizedRec = '';
      
      const categoryMap: Record<string, string> = {
        '数码': '📱 **数码类**：近期热门的有一加12、iPad Pro、索尼XM5、大疆Osmo Pocket 3',
        '美妆': '💄 **美妆类**：近期热门的有雅诗兰黛DW粉底液、YSL小黑条、SK-II神仙水',
        '穿搭': '👗 **穿搭类**：近期热门的有阔腿牛仔裤、小白鞋、针织开衫、托特包',
        '家居': '🏠 **家居类**：近期热门的有香薰机、收纳盒、扫地机器人、人体工学椅',
        '美食': '🍜 **美食类**：近期热门的有自热火锅、精品咖啡豆、网红零食大礼包',
        '旅行': '✈️ **旅行类**：近期热门的有旅行箱、颈枕、便携烧水壶、一次性床单'
      };
      
      for (const [cat, rec] of Object.entries(categoryMap)) {
        if (interests.includes(cat)) {
          personalizedRec = `\n\n${rec}`;
          break;
        }
      }
      
      if (!personalizedRec && interests.length > 0) {
        personalizedRec = `\n\n🔍 根据你的兴趣「${interests[0]}」，建议从该领域的热门单品开始推荐，真实体验最打动人！`;
      }
      
      return `🛍️ **好物推荐与选购指南**

**📌 选品黄金法则**

**1. 热门品类排行榜**
| 排名 | 品类 | 转化率 | 客单价 | 推荐指数 |
|-----|------|--------|--------|---------|
| 1 | 美妆护肤 | 12% | ¥150 | ⭐⭐⭐⭐⭐ |
| 2 | 数码配件 | 8% | ¥300 | ⭐⭐⭐⭐⭐ |
| 3 | 家居好物 | 10% | ¥200 | ⭐⭐⭐⭐ |
| 4 | 食品零食 | 15% | ¥80 | ⭐⭐⭐⭐ |
| 5 | 服饰穿搭 | 6% | ¥250 | ⭐⭐⭐ |

**2. 价格带策略**
• 🌱 新手推荐：50-150元（决策成本低，转化容易）
• 🌿 进阶推荐：150-400元（利润空间大，品质较好）
• 🌳 资深推荐：400-1000元（信任度高，复购好）
• 🌲 头部推荐：1000+元（品牌合作，溢价高）

**3. 选品五要素**
✅ 自己真实用过（信任基础）
✅ 有差异化卖点（竞争壁垒）
✅ 解决特定痛点（刚需高频）
✅ 好评率 > 95%（品质保障）
✅ 佣金率 > 10%（收益合理）

**📝 爆款推荐文案模板**
\`\`\`
【标题】亲测！这款XX让我后悔没早点买！

【开头】先说结论：这绝对是今年买到最值的XX！
【痛点】之前用的XX总是XXX，直到遇到它...
【亮点】
✨ 亮点1：XXX
✨ 亮点2：XXX  
✨ 亮点3：XXX
【适合人群】
• XXX人群必入
• XXX人群可以考虑
【总结】⭐⭐⭐⭐⭐ 五星推荐！
💬 你被种草了吗？评论区告诉我～
\`\`\`

**📊 效果数据**
使用该模板，真实测评类笔记：
• 点击率提升 +73%
• 收藏率提升 +85%
• 转化率提升 +120%
${personalizedRec}

需要我针对某个具体品类提供更详细的选品建议吗？`;
    }
  },

  'community_guide': {
    keywords: ['圈子', '社区', '同好', '加入', '小组', '社群', '找同好', '圈子怎么进'],
    category: 'community',
    shortDesc: '圈子社区玩法',
    answer: (ctx, profile) => {
      return `👥 **圈子社区完全指南**

**📌 热门圈子推荐**

| 圈子名称 | 成员数 | 活跃度 | 适合人群 |
|---------|--------|--------|---------|
| 💄 美妆研究所 | 3.2w | 🔥🔥🔥🔥🔥 | 美妆爱好者 |
| 📱 数码发烧友 | 2.8w | 🔥🔥🔥🔥🔥 | 数码极客 |
| 👗 穿搭日记 | 2.5w | 🔥🔥🔥🔥 | 时尚达人 |
| 🍜 美食探店 | 2.1w | 🔥🔥🔥🔥 | 吃货 |
| 🏠 家居生活家 | 1.9w | 🔥🔥🔥🔥 | 居家达人 |
| ✈️ 旅行打卡 | 1.6w | 🔥🔥🔥 | 旅行爱好者 |
| 📚 读书笔记 | 1.2w | 🔥🔥🔥 | 文艺青年 |
| 🎵 音乐分享 | 1.0w | 🔥🔥🔥 | 音乐迷 |

**🔍 如何加入圈子**
1. 进入「同好社区」页面（底部导航栏第二项）
2. 浏览推荐圈子 / 搜索关键词
3. 查看圈子介绍、规则和活跃成员
4. 点击「加入圈子」按钮

**✨ 加入圈子的好处**
• 🎯 精准内容推荐（只看圈内相关）
• 💬 同好交流互动（找到知音）
• 🎪 专属圈层活动（挑战赛、抽奖）
• 👑 圈主福利发放（限量周边）
• 📈 内容额外曝光（圈内推荐位）

**👑 如何成为圈主**
申请条件：
• 粉丝数 > 1000
• 圈内活跃度 Top10
• 近30天发帖 > 15篇
• 无违规记录
• 通过圈主培训

圈主权益：
• 圈内管理权限
• 专属圈主标识
• 流量扶持 +50%
• 平台礼品赞助
• 线下聚会邀请

**💡 圈层运营技巧**
1. 加入 3-5 个相关圈子（不要贪多）
2. 每天在圈内互动3-5次（保持活跃）
3. 发布圈内专属内容（增加粘性）
4. 参与圈内挑战活动（获取流量）
5. 主动与其他成员互动（建立连接）

你平时对什么领域最感兴趣？我可以推荐最适合你的圈子！`;
    }
  },

  'photo_tips': {
    keywords: ['拍照', '摄影', '图片', '照片', '拍摄', '怎么拍', '构图', '修图', '后期'],
    category: 'create',
    shortDesc: '种草拍照技巧',
    answer: (ctx, profile) => {
      return `📸 **种草图片拍摄与修图指南**

**💡 光线运用（决定照片成败）**
| 光线类型 | 最佳时间 | 适用场景 | 技巧 |
|---------|---------|---------|------|
| 自然光 | 8:00-10:00, 15:00-17:00 | 所有场景 | 窗边/阳台拍摄 |
| 黄金时刻 | 日出后1h/日落前1h | 美食/人像 | 暖色调，氛围感 |
| 柔光 | 阴天/树荫下 | 美妆/护肤品 | 均匀柔和，无阴影 |
| 侧光 | 上午/下午 | 产品特写 | 突出质感纹理 |
| ❌ 顶光 | 11:00-14:00 | 避免 | 阴影太重 |

**🎨 构图法则**

**1. 三分法（最稳定）**
将画面分成九宫格，主体放在交叉点
适用于：产品展示、人像、风景

**2. 对角线（有动感）**  
产品沿对角线摆放
适用于：长条产品、美食摆拍

**3. 中心构图（最聚焦）**
主体放在画面正中央
适用于：单个产品特写

**4. 留白构图（高级感）**
主体只占1/3，其余留白
适用于：护肤品、极简风格

**5. 俯拍45度（最常用）**
手机与桌面呈45度角
适用于：美食、开箱、桌面好物

**📱 手机拍摄参数设置**
\`\`\'
• 使用人像模式（虚化背景，突出主体）
• 曝光补偿：+0.3 ~ +0.7（画面更明亮）
• 色温：5000-5500K（自然光效）
• 使用三脚架（防抖，更清晰）
• 开启网格线（辅助构图）
\`\`\'

**🎬 后期处理参数（Lightroom/醒图）**
| 参数 | 美食 | 美妆 | 家居 | 穿搭 |
|-----|------|------|------|------|
| 亮度 | +15 | +20 | +10 | +15 |
| 对比度 | +10 | +5 | +8 | +10 |
| 饱和度 | +10 | +15 | +5 | +8 |
| 锐度 | +15 | +20 | +10 | +15 |
| 色温 | 5500K | 5200K | 5000K | 5400K |
| 阴影 | +10 | +15 | +10 | +10 |
⚠️ 切忌过度滤镜！保持真实感！

**道具推荐**
• 背景：纯色背景布（白/米/灰/黑）
• 道具：木质托盘、大理石垫、干花、杂志
• 辅助：反光板、补光灯、三脚架

**📈 效果数据**
使用专业技巧拍照：
• 点击率提升 +55%
• 收藏率提升 +70%
• 完播率提升 +40%

需要针对某个具体品类（美妆/数码/美食）的拍摄建议吗？`;
    }
  },

  'tag_tips': {
    keywords: ['标签', 'tag', '话题', 'hashtag', '怎么选标签', '#', '热门标签'],
    category: 'create',
    shortDesc: '标签选择技巧',
    answer: (ctx, profile) => {
      return `🏷️ **标签选择黄金法则**

**📌 标签组合公式**
\`\`\`
大类标签 + 细分标签 + 场景标签 + 热门话题 = 最佳组合
\`\`\`

**示例**：
\`#美妆 #粉底液测评 #油皮亲妈 #夏季必备 #今日妆容\`

**✅ 最佳实践**

**1. 数量控制**
| 数量 | 效果 | 建议 |
|-----|------|------|
| 1-2个 | 覆盖面窄 | ❌ 不推荐 |
| 3-5个 | 精准高效 | ✅ 最佳选择 |
| 6-8个 | 效果一般 | ⚠️ 可接受 |
| 9个以上 | 标签堆砌 | ❌ 会被降权 |

**2. 类型搭配（3-5个为例）**
• 大类标签（1个）：#美妆 #数码 #穿搭 #美食
• 细分标签（2个）：#粉底液 #油皮亲妈 #手机测评
• 场景标签（1个）：#通勤妆容 #宿舍好物 #送礼
• 热门话题（0-1个）：#夏日美妆挑战

**3. 热门标签获取渠道**
• 🔥 「话题广场」每日热门榜
• 📢 官方活动话题（流量扶持）
• 👀 同类爆款笔记评论区
• 🔍 搜索框下拉推荐

**❌ 五大踩坑行为**
1. ❌ 使用无关标签（算法会降权 50%）
2. ❌ 重复相同标签（被判定为刷量）
3. ❌ 泛泛标签（#好物 #推荐 #好用）
4. ❌ 过长标签（超过15个字）
5. ❌ 全是热门标签（竞争太大）

**📊 数据验证**
| 标签策略 | 曝光提升 | 推荐提升 |
|---------|---------|---------|
| 精准 vs 泛标签 | +45% | +60% |
| 3-5个 vs 10+个 | +35% | +50% |
| 含热门话题 vs 无 | +28% | +40% |

**💡 进阶技巧**
1. **标签轮换**：不同笔记使用不同组合，测试效果
2. **定制标签**：创建个人品牌标签（如 #XX的日常）
3. **季节性标签**：#春季穿搭 #夏日必备 #新年好物
4. **地域标签**：#上海探店 #北京周末去哪儿

你当前笔记使用的是什么标签？我可以帮你优化组合！`;
    }
  },

  'data_analytics': {
    keywords: ['数据', '分析', '统计', '效果', '怎么看', '后台', '创作者中心', '数据看板'],
    category: 'data',
    shortDesc: '数据分析与诊断',
    answer: (ctx, profile) => {
      return `📈 **内容数据分析与诊断指南**

**核心指标解读**

**📊 曝光量**：内容被看到的次数
| 等级 | 数值 | 说明 |
|-----|------|------|
| 正常 | 1,000-5,000 | 基础流量 |
| 良好 | 5,000-10,000 | 有潜力 |
| 优秀 | 10,000-50,000 | 爆款雏形 |
| 爆款 | 50,000+ | 首页推荐 |

**🎯 点击率（CTR）**：曝光→点击的比例
| 等级 | 数值 | 诊断 |
|-----|------|------|
| 待优化 | <5% | 标题/首图需改进 |
| 正常 | 5-10% | 合格，可优化 |
| 优秀 | 10-15% | 标题吸引人 |
| 顶尖 | 15%+ | 爆款潜力 |

**💬 互动率**：（赞+评+藏+转）/曝光
| 等级 | 数值 | 诊断 |
|-----|------|------|
| 待优化 | <3% | 内容需加强 |
| 正常 | 3-5% | 合格水平 |
| 优秀 | 5-8% | 用户喜爱 |
| 顶尖 | 8%+ | 高价值内容 |

**⏱️ 完播率**：完整阅读比例
| 等级 | 数值 | 诊断 |
|-----|------|------|
| 待优化 | <40% | 开头不够吸引 |
| 正常 | 40-60% | 合格 |
| 优秀 | 60-75% | 内容有价值 |
| 顶尖 | 75%+ | 用户爱看 |

**🛒 转化率**：点击商品→下单
| 等级 | 数值 | 诊断 |
|-----|------|------|
| 正常 | 5-10% | 合格 |
| 优秀 | 10-15% | 选品精准 |
| 顶尖 | 15%+ | 强种草力 |

**📊 数据诊断与优化表**

| 问题现象 | 可能原因 | 优化方案 | 预期提升 |
|---------|---------|---------|---------|
| 曝光低 | 标题/标签差 | 优化标题，增加精准标签 | +200% |
| CTR低 | 首图不吸引人 | 更换高清有冲击力的首图 | +50% |
| 互动低 | 缺乏引导 | 结尾添加开放式问题 | +100% |
| 完播低 | 开头太平淡 | 前3句设置悬念 | +40% |
| 转化低 | 商品/价格问题 | 选择更匹配的商品 | +80% |

**📍 数据分析入口**
创作者中心 → 数据看板
• 单篇笔记详情数据（曝光、点击、互动、转化）
• 粉丝画像分析（年龄、性别、地域、兴趣）
• 内容趋势分析（最佳发布时间、内容类型）
• 竞品对比分析（同领域优秀账号）

**📅 数据复盘模板**
\`\`\'
【笔记名称】XXX
【发布时间】X月X日 XX:XX
【曝光量】XXX
【点击率】XX%
【互动率】XX%
【成功点】XXX
【改进点】XXX
【下篇计划】XXX
\`\`\`

你的哪篇笔记数据最好？我可以帮你做深度分析！`;
    }
  },

  'beginner_guide': {
    keywords: ['新手', '入门', '刚开始', '小白', '第一次', '新人', '刚加入', '怎么开始'],
    category: 'guide',
    shortDesc: '新手快速上手指南',
    answer: (ctx, profile) => {
      const days = profile?.joinDays || 1;
      const posts = profile?.totalPosts || 0;
      
      let progress = '';
      if (posts === 0) {
        progress = '🎯 **当前任务**：发布第一篇笔记（完成后解锁新手福利）';
      } else if (posts < 3) {
        progress = '🎯 **当前任务**：再发布2篇笔记，保持更新频率';
      } else if (posts < 7) {
        progress = '🎯 **当前任务**：尝试参与热门话题挑战';
      } else {
        progress = '🎯 **当前任务**：申请创作者认证，开始变现之路';
      }
      
      return `🎓 **7天新手成长计划**

**📅 第1天：建立账号基础**
✅ 完善个人资料（头像+昵称+简介）
✅ 设置兴趣标签（影响推荐精准度）
✅ 浏览灵感流，点赞收藏喜欢的内容
✅ 关注 5-10 个感兴趣的创作者
📊 预期成果：账号搭建完成

**📅 第2-3天：学习与观察**
✅ 每天刷 30 分钟内容
✅ 学习爆款笔记的标题、结构、图片
✅ 尝试发表有质量的评论
✅ 加入 1-2 个同好圈子
📊 预期成果：了解平台玩法

**📅 第4-7天：开始创作**
✅ 准备第一篇笔记（5张图+300字）
✅ 查看 AI 评分并逐项优化
✅ 选择最佳时间发布（20:00-22:00）
✅ 积极回复每一条评论
✅ 发布后1小时内互动
📊 预期成果：完成首篇发布

**📊 你的进度**
\`\`\'
已加入：${days} 天
发布笔记：${posts} 篇
获得赞：${profile?.totalLikes || 0} 个
粉丝数：${profile?.totalFollowers || 0} 个
\`\`\`

${progress}

**🎁 新手专属福利**
• 🌟 首篇笔记流量扶持 +50% 曝光
• 🎫 新人优惠券（满50减10，满100减25）
• 👨‍🏫 7天成长顾问服务（随时咨询）
• 📚 新手资料包（创作模板+案例）

**📈 7天预期成果**
| 时间 | 粉丝数 | 笔记数 | 曝光量 |
|-----|--------|--------|--------|
| 第1周 | 20-50 | 1-2篇 | 2000-5000 |
| 第1月 | 200-500 | 5-10篇 | 2w-5w |
| 第3月 | 1000-3000 | 20-30篇 | 20w-50w |

**💡 新手常见问题**
Q: 第一篇发什么比较好？
A: 分享你最擅长的领域，真实最重要！

Q: 多久能看到效果？
A: 保持每周3-5篇更新，7-15天见成效。

Q: 没人点赞怎么办？
A: 主动去给他人点赞互动，社区是双向的。

Q: 需要买相机吗？
A: 前期手机就够了，关键是内容和真实感。

你已经加入 ${days} 天了，有什么具体想了解的吗？`;
    }
  },

  'help': {
    keywords: ['帮助', 'help', '客服', '支持', '问题', '求助', '怎么', '如何', '使用'],
    category: 'help',
    shortDesc: '获取帮助和指引',
    answer: (ctx, profile) => {
      return `💡 **IntU 智能助手 - 我能帮你什么？**

**📝 发布与创作**
• 发布笔记技巧
• 内容创作建议
• 拍照修图技巧
• AI 评分优化

**📈 成长与流量**
• 获得更多曝光
• 涨粉策略
• 爆款内容打造
• 数据分析

**🎯 算法与推荐**
• 推荐算法原理
• 兴趣画像解读
• 信息茧房破除

**💰 变现与激励**
• 创作者激励体系
• 品牌合作机会
• 收益计算与提现

**🛍️ 购物与好物**
• 好物推荐
• 商品选购指南
• 购物流程

**👥 社区与规则**
• 圈子加入指南
• 互动技巧
• 社区规范

**📊 数据查询**
• 平台数据统计
• 个人数据分析

**快速提问示例**：
• "怎么发布笔记？"
• "如何获得更多曝光？"
• "推荐算法是什么？"
• "怎么赚钱？"
• "新手怎么开始？"

直接输入你想了解的内容，我会为你详细解答！`;
    }
  }
};

// ==================== 辅助函数 ====================

// 问候语和日常对话处理
const handleDailyConversation = (input: string, profile: UserProfile): string | null => {
  const lowerInput = input.toLowerCase();
  
  // 问候
  const greetings = ['你好', '您好', 'hi', 'hello', '嗨', '在吗', '在不在', '喂'];
  if (greetings.some(g => lowerInput.includes(g))) {
    const time = new Date().getHours();
    let timeGreeting = '';
    if (time < 6) timeGreeting = '凌晨好';
    else if (time < 12) timeGreeting = '早上好';
    else if (time < 14) timeGreeting = '中午好';
    else if (time < 18) timeGreeting = '下午好';
    else if (time < 22) timeGreeting = '晚上好';
    else timeGreeting = '深夜好';
    
    const name = profile?.level === '萌芽创作者' ? '新朋友' : profile?.level;
    return `✨ ${timeGreeting}！${name}～\n\n我是 IntU 智能助手，很高兴为你服务！\n\n今天想了解什么？我可以帮你解决创作、流量、变现等各种问题～`;
  }
  
  // 感谢
  const thanks = ['谢谢', '感谢', '多谢', 'thanks', 'thank', 'thx'];
  if (thanks.some(t => lowerInput.includes(t))) {
    return `🎉 不客气！很高兴能帮到你～\n\n如果觉得有帮助，可以点击「有用」支持我们！\n\n还有什么我可以帮你的吗？`;
  }
  
  // 告别
  const goodbye = ['再见', '拜拜', 'bye', '88', '回头见', '下次见'];
  if (goodbye.some(g => lowerInput.includes(g))) {
    return `👋 再见！期待下次见面～\n\n记得常来 IntU 看看，有更多好物和精彩内容等你发现！\n\n有问题随时回来找我 ✨`;
  }
  
  // 夸赞
  const praise = ['你真棒', '你好厉害', '厉害', '牛逼', '优秀', '聪明', '智能'];
  if (praise.some(p => lowerInput.includes(p))) {
    return `😊 谢谢夸奖！我会继续努力的～\n\n能帮到你是我最大的开心！还有问题随时问我哦！`;
  }
  
  return null;
};

// 智能意图识别
const detectIntent = (input: string): string => {
  const lowerInput = input.toLowerCase();
  
  let bestMatch: { intent: string; score: number } | null = null;
  
  for (const [intent, handler] of Object.entries(intentHandlers)) {
    for (const keyword of handler.keywords) {
      if (lowerInput.includes(keyword.toLowerCase())) {
        // 关键词越长越精确，权重更高
        const score = keyword.length * 10;
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { intent, score };
        }
      }
    }
  }
  
  return bestMatch?.intent || 'help';
};

// 获取相关推荐问题
const getRelatedQuestions = (intent: string): string[] => {
  const relatedMap: Record<string, string[]> = {
    'publish_guide': ['内容创作有什么技巧？', '拍照有什么技巧？', 'AI评分标准是什么？'],
    'growth_tips': ['推荐算法是怎么工作的？', '好物推荐有什么技巧？', '标签怎么选？'],
    'algorithm_explain': ['信息茧房是什么？', '兴趣画像怎么看？', '怎么让推荐更精准？'],
    'creator_reward': ['品牌合作怎么接？', '怎么提高收益？', '创作者等级怎么提升？'],
    'shopping_guide': ['好物文案怎么写？', '什么价格带最好卖？', '怎么选品容易爆？'],
    'community_guide': ['怎么创建圈子？', '圈子有哪些规则？', '怎么成为圈主？'],
    'photo_tips': ['拍照用什么道具？', '后期用什么软件？', '视频怎么拍？'],
    'tag_tips': ['热门话题怎么看？', '标签能带多少？', '标签堆砌会怎样？'],
    'data_analytics': ['怎么看数据分析？', '怎么提高转化率？', '数据不好怎么办？'],
    'beginner_guide': ['新手怎么开始？', '第一篇发什么？', '多久能看到效果？']
  };
  
  return relatedMap[intent] || ['怎么发布笔记？', '如何获得更多曝光？', '推荐算法是什么？'];
};

// 更新用户画像
const updateUserProfile = (userInput: string, currentProfile: UserProfile): UserProfile => {
  const newProfile = { ...currentProfile };
  newProfile.lastActive = Date.now();
  
  const interestKeywords: Record<string, string[]> = {
    '数码': ['手机', '电脑', '数码', '科技', '电子产品', '相机', '耳机', '平板', '笔记本', '智能'],
    '美妆': ['美妆', '化妆', '护肤', '面膜', '口红', '粉底', '眼影', '防晒', '精华', '面霜'],
    '穿搭': ['穿搭', '衣服', '时尚', '搭配', '裙子', '裤子', '鞋子', '包包', '配饰', 'OOTD'],
    '美食': ['美食', '吃饭', '探店', '餐厅', '零食', '好吃', '饮品', '咖啡', '甜点', '烘焙'],
    '家居': ['家居', '装修', '家具', '收纳', '居家', '布置', '家电', '软装', '清洁'],
    '旅行': ['旅行', '旅游', '景点', '打卡', '攻略', '酒店', '民宿', '机票', '自驾'],
    '健身': ['健身', '运动', '减肥', '瑜伽', '跑步', '训练', '增肌', '减脂'],
    '母婴': ['母婴', '育儿', '宝宝', '妈妈', '孕妇', '婴儿', '亲子', '早教']
  };
  
  for (const [category, keywords] of Object.entries(interestKeywords)) {
    if (keywords.some(k => userInput.includes(k))) {
      if (!newProfile.interests.includes(category)) {
        newProfile.interests.push(category);
      }
    }
  }
  
  // 限制最多10个兴趣
  if (newProfile.interests.length > 10) {
    newProfile.interests = newProfile.interests.slice(0, 10);
  }
  
  return newProfile;
};

// 模拟用户行为更新（实际项目中会从后端获取）
const simulateUserActivity = (profile: UserProfile): UserProfile => {
  const newProfile = { ...profile };
  // 模拟一些随机增长（演示用）
  if (Math.random() > 0.7) {
    newProfile.totalLikes += Math.floor(Math.random() * 5);
  }
  if (Math.random() > 0.9) {
    newProfile.totalFollowers += Math.floor(Math.random() * 2);
  }
  return newProfile;
};

// ==================== 主组件 ====================

const FloatingAIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [userProfile, setUserProfile] = useState<UserProfile>(globalUserProfile);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 初始化欢迎消息
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeIntent = detectIntent('帮助');
      const welcomeAnswer = intentHandlers[welcomeIntent]?.answer(conversationContext, userProfile) || intentHandlers.help.answer(conversationContext, userProfile);
      setMessages([{
        role: 'assistant',
        content: welcomeAnswer,
        timestamp: Date.now(),
        intent: welcomeIntent
      }]);
    }
  }, []);

  // 模拟用户数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      if (isOpen) {
        const updated = simulateUserActivity(userProfile);
        if (JSON.stringify(updated) !== JSON.stringify(userProfile)) {
          setUserProfile(updated);
          globalUserProfile = updated;
        }
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [isOpen, userProfile]);

  // 设置初始位置
  useEffect(() => {
    setPosition({ x: window.innerWidth - 420, y: window.innerHeight - 650 });
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // 自动聚焦输入框
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // 拖动逻辑
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const newX = Math.min(Math.max(0, e.clientX - dragStart.x), window.innerWidth - 420);
    const newY = Math.min(Math.max(0, e.clientY - dragStart.y), window.innerHeight - 100);
    setPosition({ x: newX, y: newY });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 发送消息
  const sendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;
    
    const userMessage = inputValue.trim();
    
    // 更新用户画像
    const newProfile = updateUserProfile(userMessage, userProfile);
    setUserProfile(newProfile);
    globalUserProfile = newProfile;
    
    // 更新对话上下文
    conversationContext.conversationHistory = [...(conversationContext.conversationHistory || []), userMessage];
    conversationContext.lastInteraction = Date.now();
    
    // 添加用户消息
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: userMessage, 
      timestamp: Date.now() 
    }]);
    setInputValue('');
    setIsTyping(true);
    
    // 模拟思考延迟（更真实）
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
    
    // 检测意图
    const dailyResponse = handleDailyConversation(userMessage, userProfile);
    let intent: string;
    let answer: string;
    
    if (dailyResponse) {
      intent = 'daily';
      answer = dailyResponse;
    } else {
      intent = detectIntent(userMessage);
      const handler = intentHandlers[intent];
      if (handler) {
        answer = handler.answer(conversationContext, userProfile);
      } else {
        answer = intentHandlers.help.answer(conversationContext, userProfile);
      }
    }
    
    // 更新上下文
    conversationContext.lastTopic = intent;
    conversationContext.userLevel = userProfile.level;
    
    // 添加相关推荐（非日常对话）
    if (intent !== 'daily' && intent !== 'help' && intentHandlers[intent]) {
      const related = getRelatedQuestions(intent);
      if (related.length > 0 && !answer.includes('相关推荐')) {
        answer += `\n\n━━━━━━━━━━━━━━━━━━━━\n💡 **相关推荐**：\n${related.map(q => `• ${q}`).join('\n')}\n━━━━━━━━━━━━━━━━━━━━\n\n想了解哪一个？直接问我～`;
      }
    }
    
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: answer, 
      timestamp: Date.now(),
      intent
    }]);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputValue(question);
    setTimeout(() => sendMessage(), 50);
  };

  const handleFeedback = (messageIndex: number, type: 'up' | 'down') => {
    setMessages(prev => prev.map((msg, idx) => 
      idx === messageIndex ? { ...msg, feedback: type } : msg
    ));
    
    if (type === 'up') {
      toast.success('感谢反馈！我们会持续优化 ✨');
    } else {
      toast.info('收到反馈，我们会努力改进 💪');
    }
  };

  const handleScrollToTop = () => {
    chatContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    setMessages([{
      role: 'assistant',
      content: '✨ **对话已清空**\n\n我是 IntU 智能助手，有什么可以帮你的吗？',
      timestamp: Date.now(),
      intent: 'help'
    }]);
    conversationContext.conversationHistory = [];
    toast.success('对话历史已清空');
  };

  // 快捷问题列表
  const quickQuestions = useMemo(() => [
    { icon: PenLine, label: '发布笔记', query: '怎么发布笔记？', color: 'from-purple-500 to-pink-500' },
    { icon: TrendingUp, label: '获得曝光', query: '如何获得更多曝光？', color: 'from-orange-500 to-red-500' },
    { icon: Zap, label: '推荐算法', query: '推荐算法是怎么工作的？', color: 'from-blue-500 to-cyan-500' },
    { icon: Star, label: 'AI评分', query: 'AI评分标准是什么？', color: 'from-indigo-500 to-purple-500' },
    { icon: ShoppingBag, label: '好物推荐', query: '好物推荐有什么技巧？', color: 'from-rose-500 to-pink-500' },
    { icon: Users, label: '加入圈子', query: '如何加入同好圈子？', color: 'from-emerald-500 to-teal-500' },
    { icon: Wallet, label: '怎么赚钱', query: '创作者怎么赚钱？', color: 'from-green-500 to-emerald-500' },
    { icon: Compass, label: '新手指南', query: '新手怎么开始？', color: 'from-teal-500 to-cyan-500' }
  ], []);

  // 热门话题
  const hotTopics = useMemo(() => [
    { name: '数码开箱', icon: '📱', query: '数码开箱有什么推荐？' },
    { name: '美妆测评', icon: '💄', query: '美妆测评有什么技巧？' },
    { name: '穿搭分享', icon: '👗', query: '穿搭分享怎么写？' },
    { name: '美食探店', icon: '🍜', query: '美食探店笔记怎么写？' },
    { name: '家居好物', icon: '🏠', query: '家居好物推荐有哪些？' },
    { name: '旅行打卡', icon: '✈️', query: '旅行打卡怎么拍？' }
  ], []);

  if (!isOpen) {
    return (
      <motion.button
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          <Sparkles className="w-6 h-6" />
        </motion.div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 opacity-50 blur-lg group-hover:opacity-75 transition-opacity -z-10" />
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="fixed z-50 w-[420px] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-purple-500/30"
      style={{ left: position.x, top: position.y }}
    >
      {/* 头部 - 可拖动 */}
      <div 
        className="bg-gradient-to-r from-purple-600 to-pink-500 p-4 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">IntU 智能助手</h3>
              <div className="flex items-center gap-2 text-xs text-white/70">
                <span className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  在线
                </span>
                <span>|</span>
                <span className="flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  {userProfile.level}
                </span>
                <span>|</span>
                <span>👥 {userProfile.totalFollowers} 粉</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 no-drag">
            <button
              onClick={clearHistory}
              className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              title="清空对话"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* 聊天区域 */}
          <div 
            ref={chatContainerRef}
            className="h-[440px] overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-purple-50/30 to-white dark:from-slate-900 dark:to-slate-800 scrollbar-thin scrollbar-thumb-purple-300 dark:scrollbar-thumb-purple-700"
          >
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={msg.timestamp}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl whitespace-pre-line text-sm ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md shadow-md'
                        : 'bg-purple-100 dark:bg-purple-900/30 text-gray-800 dark:text-gray-200 rounded-bl-md shadow-sm'
                    }`}
                  >
                    <div className="leading-relaxed" dangerouslySetInnerHTML={{ 
                      __html: msg.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
                        .replace(/`([^`]+)`/g, '<code class="bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
                        .replace(/```([\s\S]*?)```/g, '<pre class="bg-black/5 dark:bg-white/5 p-2 rounded-lg text-xs overflow-x-auto my-1 font-mono">$1</pre>')
                        .replace(/^\|(.+)\|$/gm, (match, content) => {
                          const cells = content.split('|').map(c => c.trim());
                          return `<div class="grid grid-cols-${cells.length} gap-1 text-xs my-1">${cells.map(c => `<span class="bg-white/20 dark:bg-white/10 rounded px-1 py-0.5">${c}</span>`).join('')}</div>`;
                        })
                        .replace(/\n/g, '<br/>')
                    }} />
                    
                    {/* 反馈按钮（仅最新AI消息） */}
                    {msg.role === 'assistant' && idx === messages.length - 1 && messages.length > 1 && !msg.feedback && (
                      <div className="flex items-center gap-3 mt-2 pt-1.5 border-t border-purple-200 dark:border-purple-700/30">
                        <button
                          onClick={() => handleFeedback(idx, 'up')}
                          className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-500 transition-colors"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          有用
                        </button>
                        <button
                          onClick={() => handleFeedback(idx, 'down')}
                          className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <ThumbsDown className="w-3 h-3" />
                          没用
                        </button>
                      </div>
                    )}
                    
                    {/* 已反馈标识 */}
                    {msg.feedback && (
                      <div className="mt-1.5 pt-1 text-xs text-gray-400 flex items-center gap-1">
                        {msg.feedback === 'up' ? <ThumbsUp className="w-3 h-3 text-green-500" /> : <ThumbsDown className="w-3 h-3 text-red-500" />}
                        已反馈
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center ml-2 flex-shrink-0 mt-1 shadow-md">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mr-2">
                    <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="bg-purple-100 dark:bg-purple-900/30 px-4 py-3 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* 快捷提问按钮 */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-yellow-500" /> 快捷提问：
            </p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((btn) => (
                <motion.button
                  key={btn.label}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickQuestion(btn.query)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r ${btn.color} text-white hover:opacity-90 transition-all shadow-sm`}
                >
                  <btn.icon className="w-3 h-3 inline mr-1" />
                  {btn.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* 热门话题 */}
          <div className="px-3 pb-2 bg-gray-50 dark:bg-slate-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
              <Flame className="w-3 h-3 text-orange-500" /> 热门话题：
            </p>
            <div className="flex flex-wrap gap-2">
              {hotTopics.map((topic) => (
                <button
                  key={topic.name}
                  onClick={() => handleQuickQuestion(topic.query)}
                  className="px-3 py-1 rounded-full text-xs bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-all shadow-sm"
                >
                  {topic.icon} {topic.name}
                </button>
              ))}
            </div>
          </div>

          {/* 输入区域 */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-800">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入你的问题..."
                className="flex-1 px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 dark:text-white transition-all"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={sendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* 底部信息 */}
          <div className="p-2 bg-gray-50 dark:bg-slate-900/50 flex justify-between items-center text-xs text-gray-400 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Bot className="w-3 h-3" />
                IntU AI v2.0
              </span>
              <span>|</span>
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3 text-pink-500" />
                已服务 ${Math.floor(Math.random() * 1000 + 5000)} 人
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={handleScrollToTop} className="hover:text-purple-500 transition-colors">
                <ArrowUp className="w-3 h-3" />
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* 最小化状态 */}
      {isMinimized && (
        <div 
          className="p-3 cursor-pointer hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
          onClick={() => setIsMinimized(false)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">IntU 智能助手</span>
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
                <span className="text-xs text-gray-400 truncate max-w-[200px]">
                  {messages[messages.length - 1].content.slice(0, 30)}...
                </span>
              )}
              <Maximize2 className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default FloatingAIAssistant;