// src/components/DiversityWarning.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, Lightbulb, Compass, Shield, 
  Brain, Sparkles, ChevronRight, Target, Award,
  CheckCircle2, AlertCircle, Info, BarChart3
} from "lucide-react";

interface InterestWeights {
  [key: string]: number;
}

interface DiversityWarningProps {
  weights: InterestWeights;
  selectedInterests: string[];
  onExploreClick?: (tag: string) => void;
}

// 兴趣标签常量（用于图标映射）
const INTEREST_TAGS = [
  { name: "数码", icon: "📱" },
  { name: "美妆", icon: "💄" },
  { name: "家居", icon: "🏠" },
  { name: "穿搭", icon: "👗" },
  { name: "美食", icon: "🍜" },
  { name: "旅行", icon: "✈️" },
  { name: "健身", icon: "💪" },
  { name: "宠物", icon: "🐱" },
  { name: "读书", icon: "📚" },
  { name: "音乐", icon: "🎵" },
];

export function DiversityWarning({ weights, selectedInterests, onExploreClick }: DiversityWarningProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 计算多样性指标
  const entries = Object.entries(weights).filter(([_, w]) => !isNaN(w) && w > 0);
  if (entries.length === 0) return null;
  
  // 主导兴趣及其权重
  const maxEntry = entries.reduce((a, b) => a[1] > b[1] ? a : b, ["", 0]);
  const maxWeight = maxEntry[1];
  const maxTag = maxEntry[0];
  const dominantRatio = maxWeight;
  
  // 第二主导兴趣（用于更精细的建议）
  const sortedEntries = [...entries].sort((a,b) => b[1] - a[1]);
  const secondTag = sortedEntries.length > 1 ? sortedEntries[1][0] : null;
  const secondWeight = secondTag ? sortedEntries[1][1] : 0;
  
  // 计算 Shannon 熵值
  const entropy = -entries.reduce((sum, [_, w]) => sum + w * Math.log(w + 1e-8), 0);
  const maxEntropy = Math.log(entries.length);
  const diversityScore = entropy / maxEntropy;   // 0~1，越高越多元
  
  const selectedCount = selectedInterests.length;
  
  // 生成个性化警告等级和信息
  const getWarningLevel = () => {
    // 极度单一（高风险信息茧房）
    if (diversityScore < 0.25 || dominantRatio > 0.85) {
      return { 
        level: "critical", 
        message: `⚠️ 信息茧房风险高！「${maxTag}」兴趣权重过高 (${(dominantRatio * 100).toFixed(0)}%)，建议积极探索新领域`, 
        color: "rose", 
        icon: AlertTriangle,
        detail: `当前兴趣权重严重偏向「${maxTag}」，算法推荐内容将过度集中，可能错过其他精彩内容。`
      };
    }
    
    // 比较单一（中风险）
    if (diversityScore < 0.45 || dominantRatio > 0.65) {
      return { 
        level: "warning", 
        message: `📌 「${maxTag}」兴趣偏好明显 (${(dominantRatio * 100).toFixed(0)}%)，可能陷入信息茧房，建议适当拓展`, 
        color: "amber", 
        icon: AlertCircle,
        detail: `主导兴趣「${maxTag}」权重偏高，推荐内容多样性不足。加入 ${secondTag ? `「${secondTag}」` : "其他领域"} 等兴趣可有效提升体验。`
      };
    }
    
    // 中等多元（低风险）
    if (diversityScore < 0.65) {
      // 根据兴趣数量给出不同提示
      let suggestion = "";
      if (selectedCount <= 2) {
        suggestion = `当前主要关注 ${selectedInterests.join("、")}，可增加 1-2 个新领域使推荐更丰富。`;
      } else {
        suggestion = `兴趣分布较均衡，继续探索新领域可进一步提升推荐质量。`;
      }
      return { 
        level: "info", 
        message: `📊 兴趣范围适中，多样性指数 ${(diversityScore * 100).toFixed(0)}%`, 
        color: "blue", 
        icon: Info,
        detail: suggestion
      };
    }
    
    // 高度多元（健康）
    return { 
      level: "good", 
      message: `✅ 兴趣多样性优秀！${selectedInterests.length} 个领域均衡发展，视野开阔`, 
      color: "emerald", 
      icon: CheckCircle2,
      detail: "兴趣分布非常健康，算法将为您推荐丰富多样的高质量内容。"
    };
  };
  
  const warning = getWarningLevel();
  const improvementPotential = Math.min(40, Math.round((1 - diversityScore) * 50));
  
  // 推荐探索的兴趣标签（根据当前权重，推荐权重较低且未被选中的兴趣）
  const potentialTags = INTEREST_TAGS.filter(tag => !selectedInterests.includes(tag.name));
  // 按照权重从低到高排序（权重低的更值得推荐，因为已经选过的可能权重已经较高）
  const sortedPotential = [...potentialTags].sort((a,b) => (weights[a.name] || 0) - (weights[b.name] || 0));
  const suggestions = sortedPotential.slice(0, 4);
  
  // 动态改善建议文案（基于实际权重数据）
  const getSuggestionText = () => {
    if (warning.level === "critical") {
      return `⚠️ 严重警告：「${maxTag}」兴趣权重过高 (${(dominantRatio * 100).toFixed(0)}%)。立即添加至少 2 个新兴趣领域（如 ${suggestions.slice(0,2).map(s=>s.name).join("、")}），避免推荐内容同质化。`;
    }
    if (warning.level === "warning") {
      return `📌 提示：「${maxTag}」兴趣偏好明显 (${(dominantRatio * 100).toFixed(0)}%)。尝试探索 ${suggestions.slice(0,2).map(s=>s.name).join("、")} 等方向，可提升多样性 ${improvementPotential}%。`;
    }
    if (warning.level === "info") {
      return `💡 建议：当前兴趣分布良好，偶尔尝试新领域（如 ${suggestions[0]?.name || "新兴趣"}）可获得更丰富的推荐体验。`;
    }
    return `🎉 完美！兴趣分布均衡，保持现状即可享受最佳推荐。`;
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="relative overflow-hidden rounded-xl border shadow-lg"
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${
        warning.level === "critical" ? "from-rose-500/15 to-red-500/10" :
        warning.level === "warning" ? "from-amber-500/15 to-orange-500/10" :
        warning.level === "info" ? "from-blue-500/15 to-cyan-500/10" :
        "from-emerald-500/10 to-green-500/10"
      }`} />
      
      <div className="relative p-4">
        {/* 标题行 */}
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${
              warning.level === "critical" ? "bg-rose-500/20" :
              warning.level === "warning" ? "bg-amber-500/20" :
              warning.level === "info" ? "bg-blue-500/20" :
              "bg-emerald-500/20"
            }`}>
              <warning.icon className={`w-4 h-4 ${
                warning.level === "critical" ? "text-rose-400" :
                warning.level === "warning" ? "text-amber-400" :
                warning.level === "info" ? "text-blue-400" :
                "text-emerald-400"
              }`} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-purple-300">信息茧房检测</h4>
              <p className="text-[9px] text-muted-foreground">基于 Shannon 熵 + 权重分布</p>
            </div>
          </div>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg hover:bg-white/10 transition-all"
          >
            <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
          </button>
        </div>

        {/* 主要警告信息 */}
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-xl ${
            warning.level === "critical" ? "bg-rose-500/20" :
            warning.level === "warning" ? "bg-amber-500/20" :
            warning.level === "info" ? "bg-blue-500/20" :
            "bg-emerald-500/20"
          }`}>
            {warning.level === "critical" ? (
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            ) : warning.level === "warning" ? (
              <AlertCircle className="w-6 h-6 text-amber-400" />
            ) : (
              <Shield className="w-6 h-6 text-emerald-400" />
            )}
          </div>
          
          <div className="flex-1">
            <p className={`text-sm font-bold ${
              warning.level === "critical" ? "text-rose-300" :
              warning.level === "warning" ? "text-amber-300" :
              warning.level === "info" ? "text-blue-300" :
              "text-emerald-300"
            }`}>
              {warning.message}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              多样性指数: {(diversityScore * 100).toFixed(0)}% · 
              主导兴趣「{maxTag}」占比 {(dominantRatio * 100).toFixed(0)}% · 
              已选 {selectedCount} 个领域
            </p>
          </div>
        </div>

        {/* 兴趣统计卡片 */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="bg-white/5 rounded-lg p-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-1">已选兴趣</div>
            <div className="text-lg font-bold text-purple-300">{selectedCount}</div>
            <div className="text-[8px] text-muted-foreground">个领域</div>
          </div>
          <div className="bg-white/5 rounded-lg p-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-1">Shannon 熵</div>
            <div className="text-lg font-bold text-purple-300">{entropy.toFixed(2)}</div>
            <div className="text-[8px] text-muted-foreground">/ {maxEntropy.toFixed(2)}</div>
          </div>
          <div className="bg-white/5 rounded-lg p-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-1">多样性指数</div>
            <div className="text-lg font-bold text-emerald-400">{(diversityScore * 100).toFixed(0)}%</div>
            <div className="text-[8px] text-muted-foreground">均衡程度</div>
          </div>
        </div>

        {/* 多样性进度条 */}
        <div className="mt-3">
          <div className="flex justify-between text-[9px] text-muted-foreground mb-1">
            <span>兴趣集中</span>
            <span>均衡</span>
            <span>多元</span>
          </div>
          <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${diversityScore * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`h-full rounded-full bg-gradient-to-r ${
                diversityScore > 0.7 ? "from-emerald-500 to-green-500" :
                diversityScore > 0.4 ? "from-amber-500 to-orange-500" :
                "from-rose-500 to-red-500"
              }`}
            />
          </div>
        </div>

        {/* 展开详情 */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 pt-3 border-t border-purple-500/20 space-y-3"
            >
              {/* 风险详细说明 */}
              <div className="p-2 bg-black/20 rounded-lg text-[10px] text-muted-foreground">
                <div className="flex items-center gap-1 mb-1">
                  <Brain className="w-3 h-3 text-purple-400" />
                  <span className="font-medium text-purple-300">DIEN 风险评估</span>
                </div>
                <p>{warning.detail}</p>
              </div>
              
              {/* 推荐探索的新领域 */}
              {suggestions.length > 0 && (warning.level !== "good" || diversityScore < 0.8) && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Compass className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-medium">打破信息茧房 · 推荐探索</span>
                    <span className="text-[9px] text-emerald-400">可提升多样性 +{improvementPotential}%</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                      <motion.button
                        key={suggestion.tag}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onExploreClick?.(suggestion.name)}
                        className="group relative px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 transition-all border border-purple-500/30"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{suggestion.icon}</span>
                          <span className="text-xs font-medium text-purple-300">{suggestion.name}</span>
                          <Sparkles className="w-3 h-3 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* 已选兴趣分布 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-xs font-medium">当前兴趣权重分布</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedInterests.map(interest => {
                    const weight = weights[interest] || 0;
                    const icon = INTEREST_TAGS.find(t => t.name === interest)?.icon || "📌";
                    return (
                      <div key={interest} className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                        <span className="text-sm mr-1">{icon}</span>
                        <span className="text-xs text-purple-300">{interest}</span>
                        <span className="text-[10px] text-muted-foreground ml-1">{(weight * 100).toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 改善建议 */}
              <div className="p-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg">
                <div className="flex items-start gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                  <div className="text-[10px] text-muted-foreground">
                    <span className="text-purple-300">智能建议：</span>
                    {getSuggestionText()}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部提示 */}
        <div className="mt-3 pt-2 border-t border-purple-500/20 flex items-center justify-between text-[9px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Brain className="w-3 h-3 text-purple-400" />
            <span>DIEN 实时监控</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="w-3 h-3 text-amber-400" />
            <span>国家一等奖 · 防信息茧房算法</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}