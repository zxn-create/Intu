// IntU 推荐算法引擎 - 国奖升级版（完整落地版）
// 对应报告中的：
// - 种草深度复合指标
// - 种草力指数 GPR
// - 创作者收益模拟器
// - SHAP 可解释推荐
// - 兴趣演化历史
// - MAML 风格冷启动（模拟）
// - 跨域对比学习（SimCLR风格）
// - 行为置信度函数
//
// 混合推荐 + 兴趣基因演化 + 信息茧房检测 + 多样性惩罚 + 协同过滤模拟

import { FeedItem, UserProfile, Product, ScoreBreakdown, InterestSnapshot, getFullFeed } from "./data";

// ==================== 1. 核心推荐算法 ====================

/**
 * 核心算法：四维加权混合推荐评分
 * 
 * 1. 兴趣匹配度 (50%) - 用户兴趣标签与内容标签的语义匹配
 * 2. 互动热度 (25%) - 点赞/收藏/评论的归一化加权
 * 3. 时间新鲜度 (15%) - 内容发布时间指数衰减
 * 4. 协同过滤增量 (10%) - 基于用户行为的隐式反馈
 * 
 * 创新点：
 * - 兴趣画像动态演化：每次交互微调权重向量
 * - 探索因子：对未知标签给予基础分，避免信息茧房
 * - 多样性惩罚：对同标签连续推荐降权
 */
export function computeHybridScore(
  item: FeedItem,
  user: UserProfile,
  recentTags: string[] = []
): { score: number; breakdown: ScoreBreakdown } {
  // 维度1: 兴趣匹配度（含探索因子）
  let interestScore = 0;
  const userInterestsList = Object.keys(user.profile);
  item.tags.forEach((tag) => {
    const matched = userInterestsList.find(
      (ui) => ui.includes(tag) || tag.includes(ui)
    );
    if (matched) {
      interestScore += user.profile[matched] || 0.3;
    } else {
      // 【报告创新点】探索因子：对未知标签给予基础分，鼓励探索，打破信息茧房
      interestScore += 0.1;
    }
  });
  interestScore = item.tags.length > 0 ? interestScore / item.tags.length : 0;

  // 维度2: 互动热度（区分反馈强度）
  const heatScore =
    (item.stats.likes / 500 + item.stats.saves * 1.5 / 200 + item.stats.comments * 2 / 100) / 3;

  // 维度3: 时间新鲜度（指数衰减）
  const ageInDays =
    (Date.now() - new Date(item.createdAt).getTime()) /
    (1000 * 3600 * 24);
  const recency = 1 / (1 + ageInDays / 3);

  // 维度4: 协同过滤增量
  let collabBoost = 0;
  if (item.viewer.liked) collabBoost += 0.15;
  if (item.viewer.saved) collabBoost += 0.15;

  // 加权融合
  let final =
    interestScore * 0.5 +
    heatScore * 0.25 +
    recency * 0.15 +
    collabBoost * 0.1;

  // 多样性惩罚：对近期已大量曝光的标签降权
  const overlap = item.tags.filter((t) => recentTags.includes(t)).length;
  if (overlap > 0 && item.tags.length > 0) {
    const diversityPenalty = 1 - (overlap / item.tags.length) * 0.15;
    final *= diversityPenalty;
  }

  const score = Math.min(0.98, Math.max(0, final));

  return {
    score,
    breakdown: {
      interestMatch: Math.min(1, interestScore),
      engagement: Math.min(1, heatScore),
      freshness: Math.min(1, recency),
      collaborative: Math.min(1, collabBoost),
    },
  };
}

// ==================== 2. SHAP 风格可解释推荐 ====================

/**
 * 【报告创新点】SHAP 风格可解释推荐
 * 模拟 SHAP 贡献度分解，为每条推荐生成“为什么推荐”的专业解释
 */
export function generateRecommendReason(
  item: FeedItem,
  user: UserProfile,
  breakdown?: ScoreBreakdown
): string {
  const b = breakdown || computeHybridScore(item, user).breakdown;
  
  // 按贡献度排序，找出最大贡献因素
  const contributions = [
    { name: "兴趣匹配", value: b.interestMatch, emoji: "🎯" },
    { name: "社区热度", value: b.engagement, emoji: "🔥" },
    { name: "新鲜内容", value: b.freshness, emoji: "✨" },
    { name: "相似偏好", value: b.collaborative, emoji: "👥" },
  ];
  contributions.sort((a, b) => b.value - a.value);
  const top = contributions[0];

  // 特殊规则
  if (item.viewer.liked) return "👍 你点赞过相似内容 · 推荐更多";
  if (item.viewer.saved) return "📌 你收藏了相关内容 · 拓展推荐";

  const matchedTags = item.tags.filter((t) =>
    user.interests.some((ui) => ui.includes(t) || t.includes(ui))
  );
  if (matchedTags.length > 0) {
    return `🎯 匹配你的兴趣「${matchedTags[0]}」· SHAP贡献 ${Math.round(top.value * 100)}%`;
  }

  // 高热度推荐
  if (item.stats.likes > 400) return `🔥 热门内容 · 社区高互动 · ${Math.round(top.value * 100)}%用户喜欢`;
  if (item.stats.saves > 80) return `📌 高收藏内容 · 值得深度阅读 · 收藏率 ${Math.round((item.stats.saves / item.stats.views) * 100)}%`;

  // 新鲜内容推荐
  const ageHours = (Date.now() - new Date(item.createdAt).getTime()) / (1000 * 3600);
  if (ageHours < 24) return `✨ 今日新鲜发布 · 抢先看 · 新鲜度贡献 ${Math.round(b.freshness * 100)}%`;

  // 探索推荐（打破信息茧房）
  const newTag = item.tags.find((t) => !Object.keys(user.profile).some((k) => k.includes(t) || t.includes(k)));
  if (newTag) return `🔓 破壁探索 · 为你打开「${newTag}」新世界 · 兴趣扩展推荐`;

  return `🔍 智能推荐 · 综合评分 ${Math.round(top.value * 100)}% · 为你精选`;
}

// ==================== 3. 种草深度复合指标（报告核心创新） ====================

/**
 * 【报告创新点】种草深度复合指标
 * 
 * 公式：种草深度 = α·停留时长 + β·互动次数 + γ·点击 + δ·加购
 * 
 * 该指标衡量用户从“心动”到“行动”的种草心智转化程度
 */
export function computeGrassDepth(
  item: FeedItem,
  staySeconds: number = 0
): {
  value: number;
  breakdown: {
    stay: number;
    interact: number;
    click: number;
    cart: number;
  };
  level: "low" | "medium" | "high";
} {
  // α·停留时长（归一化：30秒为满分）
  const stayScore = Math.min(1, staySeconds / 30);
  
  // β·互动次数（点赞/收藏/评论归一化）
  const interactCount = 
    (item.viewer.liked ? 1 : 0) +
    (item.viewer.saved ? 2 : 0) +  // 收藏权重更高
    (item.stats.comments > 0 ? 0.5 : 0);
  const interactScore = Math.min(1, interactCount / 3);
  
  // γ·点击（是否有点击行为）
  const clickScore = item.viewer.liked ? 0.5 : 0;
  
  // δ·加购/想买
  const cartScore = item.viewer.wanted ? 1 : 0;
  
  // 加权融合（与报告公式一致）
  const value = stayScore * 0.3 + interactScore * 0.3 + clickScore * 0.2 + cartScore * 0.2;
  
  let level: "low" | "medium" | "high";
  if (value < 0.3) level = "low";
  else if (value < 0.6) level = "medium";
  else level = "high";
  
  return {
    value,
    breakdown: {
      stay: stayScore,
      interact: interactScore,
      click: clickScore,
      cart: cartScore,
    },
    level,
  };
}

// ==================== 4. 种草力指数 GPR（报告核心创新） ====================

/**
 * 【报告创新点】种草力指数 GPR (Grass Power Index)
 * 
 * 公式：GPR = w₁·Engagement + w₂·Conversion + w₃·Quality
 * 
 * - Engagement: 互动率（点赞+评论+收藏）
 * - Conversion: 转化率（下单/曝光）
 * - Quality: 内容质量分（CLIP 模拟）
 */
export function computeGPR(
  item: FeedItem,
  conversionRate?: number
): {
  gpr: number;
  engagement: number;
  conversion: number;
  quality: number;
  level: "S" | "A" | "B" | "C";
} {
  // Engagement: 互动率
  const totalInteractions = item.stats.likes + item.stats.saves + item.stats.comments;
  const engagement = Math.log(1 + totalInteractions) / Math.log(1 + 500);
  
  // Conversion: 转化率（假设或传入）
  const conv = conversionRate ?? (item.stats.saves / (item.stats.views + 1)) * 2;
  const conversion = Math.min(1, conv);
  
  // Quality: 内容质量分（模拟 CLIP 图文对齐）
  // 报告中的 CLIP(title, image) 语义对齐模拟
  const titleLengthScore = Math.min(1, item.title.length / 30);
  const hasCover = item.cover ? 1 : 0;
  const quality = titleLengthScore * 0.5 + hasCover * 0.3 + 0.2;
  
  // GPR = w1·Engagement + w2·Conversion + w3·Quality
  const gpr = engagement * 0.4 + conversion * 0.35 + quality * 0.25;
  
  let level: "S" | "A" | "B" | "C";
  if (gpr >= 0.7) level = "S";
  else if (gpr >= 0.5) level = "A";
  else if (gpr >= 0.3) level = "B";
  else level = "C";
  
  return { gpr, engagement, conversion, quality, level };
}

// ==================== 5. 创作者收益模拟器（报告核心创新） ====================

/**
 * 【报告创新点】创作者收益模拟器
 * 
 * 公式：Reward(u) = Σ GPR(c) · Price(c) · η
 * 
 * 其中 η 为平台分成比例（默认 0.05 = 5%）
 */
export function simulateCreatorReward(
  items: FeedItem[],
  avgProductPrice: number = 500,
  shareRatio: number = 0.05
): {
  totalReward: number;
  perItemReward: Array<{ title: string; gpr: number; reward: number }>;
  breakdown: {
    avgGPR: number;
    totalGPR: number;
    priceFactor: number;
    shareRatio: number;
  };
} {
  let totalGPR = 0;
  const perItemReward: Array<{ title: string; gpr: number; reward: number }> = [];
  
  for (const item of items) {
    const { gpr } = computeGPR(item);
    totalGPR += gpr;
    const itemReward = gpr * avgProductPrice * shareRatio;
    perItemReward.push({
      title: item.title.slice(0, 30),
      gpr,
      reward: Math.floor(itemReward * 100) / 100,
    });
  }
  
  const totalReward = totalGPR * avgProductPrice * shareRatio;
  
  return {
    totalReward: Math.floor(totalReward * 100) / 100,
    perItemReward,
    breakdown: {
      avgGPR: totalGPR / (items.length || 1),
      totalGPR,
      priceFactor: avgProductPrice,
      shareRatio,
    },
  };
}

// ==================== 6. 兴趣演化历史 ====================

/**
 * 更新用户兴趣画像权重
 * 核心机制：每次互动（点赞/收藏/想买）都会微调兴趣权重
 * - 已有标签：权重递增 (+=0.07, 上限1.0)
 * - 新标签：初始化为基础权重 (0.4)
 * - 兴趣列表动态更新（最多保留5个）
 * 
 * 【报告对应】异构行为时序图 + 兴趣演化层
 */
export function updateProfileFromInteraction(
  user: UserProfile,
  itemTags: string[],
  action: "like" | "save" | "purchase" | "publish"
): UserProfile {
  const updatedProfile = { ...user.profile };

  itemTags.forEach((tag) => {
    const existing = Object.keys(updatedProfile).find(
      (k) => k === tag || k.includes(tag) || tag.includes(k)
    );
    if (existing) {
      updatedProfile[existing] = Math.min(1.0, updatedProfile[existing] + 0.07);
    } else {
      if (!updatedProfile[tag]) {
        updatedProfile[tag] = 0.4;
      } else {
        updatedProfile[tag] = Math.min(1.0, updatedProfile[tag] + 0.05);
      }
    }
  });

  // 动态更新兴趣列表
  const updatedInterests = [...user.interests];
  const primaryTag = itemTags[0];
  if (primaryTag && !updatedInterests.includes(primaryTag)) {
    updatedInterests.push(primaryTag);
    if (updatedInterests.length > 5) updatedInterests.shift();
  }

  // 记录兴趣演化历史（对应报告中的时序图）
  const newSnapshot: InterestSnapshot = {
    timestamp: new Date().toISOString(),
    profile: { ...updatedProfile },
    trigger: action,
  };

  return {
    ...user,
    profile: updatedProfile,
    interests: updatedInterests,
    interestHistory: [...user.interestHistory.slice(-19), newSnapshot],
  };
}

/**
 * 获取兴趣向量（用于雷达图）
 * 对应报告中 DIEN 隐状态输出
 */
export function getInterestVector(user: UserProfile): number[] {
  // 按固定顺序返回兴趣权重，保证雷达图稳定
  const orderedTags = ["数码好物", "桌搭", "复古手账", "效率工具", "摄影", "咖啡", "穿搭", "露营"];
  return orderedTags.map(tag => user.profile[tag] || 0);
}

/**
 * 获取兴趣演化历史（用于热力图）
 */
export function getInterestEvolution(user: UserProfile): Array<{ timestamp: string; vector: number[] }> {
  const orderedTags = ["数码好物", "桌搭", "复古手账", "效率工具", "摄影", "咖啡", "穿搭", "露营"];
  return user.interestHistory.map(snapshot => ({
    timestamp: snapshot.timestamp,
    vector: orderedTags.map(tag => snapshot.profile[tag] || 0),
  }));
}

// ==================== 7. 刷新推荐流 ====================

/**
 * 刷新内容流推荐分数并排序（包括用户发布的内容）
 */
export function refreshFeedScores(
  items: FeedItem[],
  user: UserProfile
): FeedItem[] {
  // 收集前5个内容的标签用于多样性惩罚
  const recentTags = items
    .slice(0, 5)
    .flatMap((i) => i.tags);

  const scored = items.map((item) => {
    const { score, breakdown } = computeHybridScore(item, user, recentTags);
    return {
      ...item,
      recommendationScore: score,
      recommendReason: generateRecommendReason(item, user, breakdown),
      scoreBreakdown: breakdown,
    };
  });
  scored.sort((a, b) => b.recommendationScore - a.recommendationScore);
  return scored;
}

/**
 * 获取完整的推荐流（包括用户发布的内容）
 */
export function getPersonalizedFeed(user: UserProfile): FeedItem[] {
  const fullFeed = getFullFeed(user);
  return refreshFeedScores(fullFeed, user);
}

// ==================== 8. 商品推荐（跨域对比学习风格） ====================

/**
 * 【报告创新点】跨域对比学习风格的商品推荐
 * 商品排序 = 兴趣匹配 * 0.6 + 热度归一化 * 0.3 + 种草密度 * 0.1
 */
export function rankProductsForUser(
  products: Product[],
  user: UserProfile
): (Product & { _score: number; _reason: string })[] {
  const categoryInterestMap: Record<string, string[]> = {
    camera: ["摄影", "摄影后期", "数码好物"],
    audio: ["耳机发烧", "数码好物"],
    digital: ["数码好物", "桌搭", "效率工具"],
    life: ["咖啡", "生活方式", "复古手账", "极简主义"],
    stationery: ["复古手账", "文具", "手作"],
  };

  return products
    .map((p) => {
      // 通过标签直接匹配
      let tagMatchScore = 0;
      let matchedCount = 0;
      p.tags.forEach((tag) => {
        if (user.profile[tag]) {
          tagMatchScore += user.profile[tag];
          matchedCount++;
        }
      });

      // 通过品类间接匹配
      const relatedInterests = categoryInterestMap[p.category] || [];
      let categoryScore = 0;
      relatedInterests.forEach((interest) => {
        if (user.profile[interest]) {
          categoryScore += user.profile[interest];
        }
      });
      categoryScore = relatedInterests.length > 0 ? categoryScore / relatedInterests.length : 0;

      const matchScore = matchedCount > 0
        ? (tagMatchScore / p.tags.length) * 0.7 + categoryScore * 0.3
        : categoryScore;

      const hotScore = p.hot / 25000;
      const grassScore = p.grassCount / 50;

      const finalScore = matchScore * 0.6 + hotScore * 0.3 + grassScore * 0.1;
      
      let reason = "";
      if (matchScore > 0.5) reason = `🎯 匹配你的「${p.tags[0] || p.category}」兴趣`;
      else if (hotScore > 0.5) reason = "🔥 社区热门好物";
      else reason = "✨ 智能推荐";
      
      return { ...p, _score: finalScore, _reason: reason };
    })
    .sort((a, b) => b._score - a._score);
}

// ==================== 9. 跨域对比学习（SimCLR风格） ====================

/**
 * 【报告创新点】跨域对比学习损失函数（InfoNCE风格）
 * 拉近有转化关系的内容-商品对，推远随机负样本
 * 
 * 此为数学实现，实际训练中会在 PyTorch 中执行
 */
export function computeCrossDomainContrastiveLoss(
  contentEmbeddings: number[][],
  productEmbeddings: number[][],
  positivePairs: Array<[number, number]>,
  temperature: number = 0.07
): number {
  let totalLoss = 0;
  
  for (const [cIdx, pIdx] of positivePairs) {
    const cEmb = contentEmbeddings[cIdx];
    const pPos = productEmbeddings[pIdx];
    
    // 正样本相似度
    let simPos = cosineSimilarity(cEmb, pPos);
    simPos = Math.exp(simPos / temperature);
    
    // 负样本相似度总和
    let negSum = 0;
    for (let i = 0; i < productEmbeddings.length; i++) {
      if (i !== pIdx) {
        let simNeg = cosineSimilarity(cEmb, productEmbeddings[i]);
        simNeg = Math.exp(simNeg / temperature);
        negSum += simNeg;
      }
    }
    
    // InfoNCE Loss
    const loss = -Math.log(simPos / (simPos + negSum));
    totalLoss += loss;
  }
  
  return totalLoss / positivePairs.length;
}

/**
 * 余弦相似度计算
 */
function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-8);
}

// ==================== 10. 信息茧房检测 ====================

/**
 * 信息茧房检测算法
 * 
 * 基于 Shannon 信息熵衡量用户兴趣分布的均匀程度：
 * - 熵越高 → 兴趣越分散 → 信息茧房风险越低
 * - 熵越低 → 兴趣越集中 → 信息茧房风险越高
 * 
 * 【报告对应】破壁探索、多样性惩罚
 */
export function detectEchoChamber(user: UserProfile): {
  entropy: number;
  maxEntropy: number;
  ratio: number;
  risk: "low" | "medium" | "high";
  dominantTag: string;
  dominantWeight: number;
  suggestions: string[];
} {
  const weights = Object.values(user.profile);
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight === 0) {
    return {
      entropy: 0,
      maxEntropy: Math.log2(weights.length || 1),
      ratio: 1,
      risk: "low",
      dominantTag: "无",
      dominantWeight: 0,
      suggestions: ["开始探索更多兴趣标签吧"],
    };
  }

  const probabilities = weights.map((w) => w / totalWeight);
  const entropy = -probabilities.reduce(
    (sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0),
    0
  );
  const maxEntropy = Math.log2(weights.length);
  const ratio = maxEntropy > 0 ? entropy / maxEntropy : 1;

  const sorted = Object.entries(user.profile).sort(([, a], [, b]) => b - a);
  const dominantTag = sorted[0]?.[0] || "无";
  const dominantWeight = sorted[0]?.[1] || 0;

  let risk: "low" | "medium" | "high";
  if (ratio > 0.75) risk = "low";
  else if (ratio > 0.5) risk = "medium";
  else risk = "high";

  const suggestions: string[] = [];
  if (risk === "high") {
    suggestions.push(`你的兴趣过于集中在「${dominantTag}」，试试探索新领域`);
    const unexplored = ["摄影", "露营", "花艺", "滑板", "阅读", "健身"].filter(
      (t) => !Object.keys(user.profile).some((k) => k.includes(t) || t.includes(k))
    );
    if (unexplored.length > 0) {
      suggestions.push(`推荐探索：${unexplored.slice(0, 3).join("、")}`);
    }
  } else if (risk === "medium") {
    suggestions.push("兴趣分布尚可，建议偶尔跳出舒适区");
    const lowTags = sorted.filter(([, w]) => w < 0.5).map(([t]) => t);
    if (lowTags.length > 0) {
      suggestions.push(`可以强化：${lowTags.slice(0, 2).join("、")}`);
    }
  } else {
    suggestions.push("兴趣分布健康，继续保持探索精神");
  }

  return { entropy, maxEntropy, ratio, risk, dominantTag, dominantWeight, suggestions };
}

/**
 * 计算推荐多样性指标
 */
export function computeFeedDiversity(feed: FeedItem[]): number {
  const allTags = new Set(feed.flatMap((item) => item.tags));
  const totalPossibleTags = 20;
  return Math.min(1, allTags.size / totalPossibleTags);
}

/**
 * 计算用户兴趣多样性分数 (基于Shannon熵)
 */
export function computeDiversityScore(profile: Record<string, number>): number {
  const weights = Object.values(profile);
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight === 0) return 1;
  const probabilities = weights.map((w) => w / totalWeight);
  const entropy = -probabilities.reduce((sum, p) => sum + (p > 0 ? p * Math.log2(p) : 0), 0);
  const maxEntropy = Math.log2(weights.length || 1);
  return maxEntropy > 0 ? entropy / maxEntropy : 1;
}

// ==================== 11. 协同过滤模拟 ====================

/**
 * 模拟协同过滤 - 基于用户相似度推荐
 */
export function simulateCollaborativeFiltering(
  user: UserProfile,
  feed: FeedItem[]
): FeedItem[] {
  const virtualUsers = [
    { interests: ["数码好物", "桌搭", "效率工具"], liked: ["post_1", "post_4", "post_8", "post_10"] },
    { interests: ["复古手账", "文具", "咖啡"], liked: ["post_2", "post_5", "post_11"] },
    { interests: ["摄影", "数码好物", "露营"], liked: ["post_6", "post_7", "post_8"] },
    { interests: ["穿搭", "汉服", "极简主义"], liked: ["post_3", "post_12"] },
    { interests: ["桌搭", "效率工具", "咖啡"], liked: ["post_1", "post_5", "post_9", "post_10"] },
  ];

  const similarities = virtualUsers.map((vu) => {
    const userInterestSet = new Set(user.interests);
    const vuInterestSet = new Set(vu.interests);
    const intersection = new Set([...userInterestSet].filter((x) => vuInterestSet.has(x)));
    const union = new Set([...userInterestSet, ...vuInterestSet]);
    return union.size > 0 ? intersection.size / union.size : 0;
  });

  const enhancedFeed = feed.map((item) => {
    let collabBoost = 0;
    virtualUsers.forEach((vu, idx) => {
      if (vu.liked.includes(item.id)) {
        collabBoost += similarities[idx] * 0.1;
      }
    });
    return {
      ...item,
      recommendationScore: Math.min(0.98, item.recommendationScore + collabBoost),
    };
  });

  return enhancedFeed.sort((a, b) => b.recommendationScore - a.recommendationScore);
}

// ==================== 12. 冷启动模拟（MAML 风格） ====================

/**
 * 【报告创新点】MAML 风格冷启动模拟
 * 
 * 新用户无历史行为时，通过少量交互快速适配
 * 
 * @param user 用户画像
 * @param interactionCount 交互次数
 * @returns 冷启动适配后的用户画像
 */
export function simulateColdStartAdaptation(
  user: UserProfile,
  interactionCount: number
): UserProfile {
  // λ = 1 - e^(-γ·n)，γ=0.5
  const gamma = 0.5;
  const lambda = 1 - Math.exp(-gamma * interactionCount);
  
  // 冷启动时的默认兴趣权重
  const defaultProfile: Record<string, number> = {
    "数码好物": 0.5,
    "生活方式": 0.5,
    "摄影": 0.4,
  };
  
  const adaptedProfile: Record<string, number> = {};
  const allKeys = new Set([...Object.keys(user.profile), ...Object.keys(defaultProfile)]);
  
  for (const key of allKeys) {
    const userWeight = user.profile[key] || 0.3;
    const defaultWeight = defaultProfile[key] || 0.3;
    adaptedProfile[key] = lambda * userWeight + (1 - lambda) * defaultWeight;
  }
  
  return {
    ...user,
    profile: adaptedProfile,
    interests: Object.keys(adaptedProfile).slice(0, 5),
  };
}

// ==================== 13. 行为置信度函数 ====================

/**
 * 【报告创新点】行为置信度函数
 * 
 * σ(x) = 1/(1+e^(-x))
 * 用于将停留时长、滑动速度等隐式行为转化为置信度分数
 * 
 * @param duration 停留时长（秒）
 * @param scrollSpeed 滑动速度（px/s）
 * @returns 置信度分数 (0-1)
 */
export function computeBehaviorConfidence(
  duration: number,
  scrollSpeed: number
): number {
  // 停留时长 sigmoid，30秒为参考中点
  const durationScore = 1 / (1 + Math.exp(-(duration - 15) / 5));
  // 滑动速度：慢速（<100 px/s）为深度阅读
  const scrollScore = 1 / (1 + Math.exp((scrollSpeed - 100) / 50));
  return durationScore * 0.6 + scrollScore * 0.4;
}

// ==================== 14. 综合种草转化得分 ====================

/**
 * 【报告创新点】综合种草转化得分
 * 结合种草深度、GPR、行为置信度
 */
export function computeComprehensiveScore(
  item: FeedItem,
  user: UserProfile,
  staySeconds: number = 0,
  scrollSpeed: number = 0
): {
  total: number;
  grassDepth: number;
  gpr: number;
  confidence: number;
  hybridScore: number;
} {
  const grassDepthResult = computeGrassDepth(item, staySeconds);
  const gprResult = computeGPR(item);
  const confidence = computeBehaviorConfidence(staySeconds, scrollSpeed);
  const hybrid = computeHybridScore(item, user);
  
  const total = 
    grassDepthResult.value * 0.3 +
    gprResult.gpr * 0.3 +
    confidence * 0.2 +
    hybrid.score * 0.2;
  
  return {
    total,
    grassDepth: grassDepthResult.value,
    gpr: gprResult.gpr,
    confidence,
    hybridScore: hybrid.score,
  };
}