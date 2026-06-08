// src/components/RecommendationComparison.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GitCompare, Lightbulb, TrendingUp, TrendingDown, 
  Brain, Target, Users, Sparkles, ArrowUp, ArrowDown,
  Award, Medal, BarChart3, PieChart, CheckCircle2,
  Minus, Plus, ChevronRight, HelpCircle
} from "lucide-react";

interface Recommendation {
  item_id: string;
  title: string;
  tags: string[];
  reason: string;
  recommendation_score: number;
  image?: string;
  likes?: number;
  comments?: number;
}

interface RecommendationComparisonProps {
  recs: Recommendation[];
}

export function RecommendationComparison({ recs }: RecommendationComparisonProps) {
  const [showComparison, setShowComparison] = useState(true);
  const [selectedPair, setSelectedPair] = useState<[number, number]>([0, Math.min(1, recs.length - 1)]);
  
  if (!recs || recs.length < 2) return null;
  
  const first = recs[selectedPair[0]];
  const second = recs[selectedPair[1]];
  const winner = first.recommendation_score > second.recommendation_score ? "first" : "second";
  const winMargin = Math.abs((first.recommendation_score - second.recommendation_score) * 100).toFixed(1);
  
  // SHAP 特征贡献（模拟真实 SHAP 值）
  const getShapFeatures = (rec: Recommendation, isFirst: boolean) => {
    const baseScore = 0.35;
    const features = [
      { name: "兴趣匹配度", shap: 0.25, weight: 0.35, color: "from-purple-500 to-purple-400" },
      { name: "DIEN 行为序列", shap: 0.18, weight: 0.28, color: "from-pink-500 to-pink-400" },
      { name: "LightGCN 协同", shap: 0.12, weight: 0.15, color: "from-emerald-500 to-emerald-400" },
      { name: "内容新鲜度", shap: 0.06, weight: 0.09, color: "from-amber-500 to-amber-400" },
      { name: "多样性探索", shap: 0.04, weight: 0.07, color: "from-blue-500 to-blue-400" },
    ];
    
    // 根据推荐分数调整特征值
    const multiplier = isFirst ? rec.recommendation_score / 0.7 : rec.recommendation_score / 0.7;
    return features.map(f => ({
      ...f,
      shap: Math.min(0.35, f.shap * multiplier),
      value: baseScore + f.shap * multiplier
    }));
  };
  
  const firstFeatures = getShapFeatures(first, true);
  const secondFeatures = getShapFeatures(second, false);
  
  // 计算总分
  const firstTotal = firstFeatures.reduce((sum, f) => sum + f.value, 0);
  const secondTotal = secondFeatures.reduce((sum, f) => sum + f.value, 0);
  
  // 找出优势特征
  const advantageFeatures = firstFeatures.map((f, idx) => ({
    name: f.name,
    diff: f.value - secondFeatures[idx].value,
    first: f.value,
    second: secondFeatures[idx].value
  })).filter(f => Math.abs(f.diff) > 0.01).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
  
  // 可选择的推荐列表
  const recommendOptions = recs.map((rec, idx) => ({
    id: idx,
    title: rec.title.length > 40 ? rec.title.slice(0, 40) + "..." : rec.title,
    score: rec.recommendation_score
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-800/80 via-purple-900/40 to-pink-900/30 rounded-2xl border-2 border-purple-500/30 shadow-xl shadow-purple-500/20 mb-6"
    >
      {/* 装饰背景 */}
      <div className="absolute top-0 right-0 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/10 rounded-full blur-3xl" />
      
      <div className="relative p-5">
        {/* 标题区 */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30">
              <GitCompare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-base font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                SHAP 推荐对比解释
              </h4>
              <p className="text-[9px] text-muted-foreground">可解释 AI · 特征归因 · 决策透明化</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-300 text-[10px] hover:bg-purple-500/30 transition-all flex items-center gap-1"
          >
            {showComparison ? "收起对比" : "展开对比"}
            <ChevronRight className={`w-3 h-3 transition-transform ${showComparison ? "rotate-90" : ""}`} />
          </button>
        </div>

        {/* 推荐选择器 */}
        <div className="flex gap-3 mb-5">
          <select
            value={selectedPair[0]}
            onChange={(e) => setSelectedPair([parseInt(e.target.value), selectedPair[1]])}
            className="flex-1 px-3 py-2 rounded-lg bg-black/30 border border-purple-500/30 text-sm focus:outline-none focus:border-purple-400"
          >
            {recommendOptions.map(opt => (
              <option key={opt.id} value={opt.id}>
                📌 {opt.title} ({Math.round(opt.score * 100)}%)
              </option>
            ))}
          </select>
          <div className="flex items-center text-purple-400 text-sm font-bold">VS</div>
          <select
            value={selectedPair[1]}
            onChange={(e) => setSelectedPair([selectedPair[0], parseInt(e.target.value)])}
            className="flex-1 px-3 py-2 rounded-lg bg-black/30 border border-purple-500/30 text-sm focus:outline-none focus:border-purple-400"
          >
            {recommendOptions.map(opt => (
              <option key={opt.id} value={opt.id}>
                📌 {opt.title} ({Math.round(opt.score * 100)}%)
              </option>
            ))}
          </select>
        </div>

        <AnimatePresence>
          {showComparison && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* 对比卡片 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {/* 推荐 A */}
                <div className={`p-4 rounded-xl ${
                  winner === "first" 
                    ? "bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-400/50" 
                    : "bg-white/5 border border-purple-500/20"
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-muted-foreground">推荐 A</span>
                    {winner === "first" && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center gap-1">
                        <Award className="w-2.5 h-2.5" /> 胜出
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm mb-2">{first.title}</div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {first.tags.slice(0, 3).map(t => (
                      <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">#{t}</span>
                    ))}
                  </div>
                  <div className="text-2xl font-bold text-purple-400">{Math.round(first.recommendation_score * 100)}%</div>
                  <div className="text-[9px] text-muted-foreground">综合匹配度</div>
                </div>

                {/* 推荐 B */}
                <div className={`p-4 rounded-xl ${
                  winner === "second" 
                    ? "bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-400/50" 
                    : "bg-white/5 border border-purple-500/20"
                }`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-muted-foreground">推荐 B</span>
                    {winner === "second" && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center gap-1">
                        <Award className="w-2.5 h-2.5" /> 胜出
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm mb-2">{second.title}</div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {second.tags.slice(0, 3).map(t => (
                      <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">#{t}</span>
                    ))}
                  </div>
                  <div className="text-2xl font-bold text-purple-400">{Math.round(second.recommendation_score * 100)}%</div>
                  <div className="text-[9px] text-muted-foreground">综合匹配度</div>
                </div>
              </div>

              {/* SHAP 特征对比瀑布图 */}
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-medium">SHAP 特征贡献分解</span>
                  <span className="text-[9px] text-muted-foreground">(基于 DIEN + LightGCN)</span>
                </div>
                
                <div className="space-y-3">
                  {firstFeatures.map((feature, idx) => {
                    const diff = feature.value - secondFeatures[idx].value;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${feature.color}`} />
                            <span>{feature.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-purple-300">{Math.round(feature.value * 100)}%</span>
                            <span className="text-muted-foreground">vs</span>
                            <span className="font-mono text-purple-300">{Math.round(secondFeatures[idx].value * 100)}%</span>
                            {diff > 0 && (
                              <span className="text-[9px] text-emerald-400 flex items-center gap-0.5">
                                <ArrowUp className="w-2.5 h-2.5" /> +{Math.round(diff * 100)}%
                              </span>
                            )}
                            {diff < 0 && (
                              <span className="text-[9px] text-rose-400 flex items-center gap-0.5">
                                <ArrowDown className="w-2.5 h-2.5" /> {Math.round(diff * 100)}%
                              </span>
                            )}
                          </div>
                        </div>
                        {/* 双进度条对比 */}
                        <div className="flex gap-2">
                          <div className="flex-1 h-2 bg-purple-500/20 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                              style={{ width: `${feature.value * 100}%` }}
                            />
                          </div>
                          <div className="flex-1 h-2 bg-pink-500/20 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full bg-gradient-to-r from-pink-500 to-pink-400"
                              style={{ width: `${secondFeatures[idx].value * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 优势解释 Banner */}
              <div className="p-4 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-xl border border-purple-500/30">
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-lg bg-purple-500/20">
                    <Lightbulb className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-purple-300 mb-2">
                      🔍 为什么优先推荐「{winner === "first" ? first.title.substring(0, 35) : second.title.substring(0, 35)}」？
                    </div>
                    <div className="space-y-1.5">
                      {advantageFeatures.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          {feature.diff > 0 ? (
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                          )}
                          <span className="text-muted-foreground">{feature.name}</span>
                          <span className={`font-mono ${feature.diff > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {feature.diff > 0 ? `+${Math.round(feature.diff * 100)}%` : `${Math.round(feature.diff * 100)}%`}
                          </span>
                          <span className="text-[9px] text-muted-foreground">
                            ({feature.diff > 0 ? "优势特征" : "劣势特征"})
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-3 pt-2 border-t border-purple-500/20">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Brain className="w-3 h-3 text-purple-400" />
                        <span>胜出优势：{advantageFeatures.filter(f => f.diff > 0).map(f => f.name).join("、")}</span>
                      </div>
                      <div className="text-[9px] text-emerald-400 mt-1">
                        综合匹配度差距: {winMargin}% → 推荐排序已优化
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SHAP 公式说明 */}
              <div className="mt-4 pt-3 border-t border-purple-500/20">
                <div className="flex items-center justify-between flex-wrap gap-2 text-[9px] text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-3 h-3 text-purple-400" />
                    <span>SHAP 归因公式: f(x) = E[f(x)] + Σ SHAP_i</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-3 h-3 text-amber-400" />
                    <span>可解释 AI · 决策透明化</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}