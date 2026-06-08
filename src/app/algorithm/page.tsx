"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Brain, TrendingUp, Zap, Target, Users, Sparkles, 
  BarChart3, Shield, Wand2, Cpu, Network, GitBranch,
  ArrowRight, Award, Flame, Eye, Heart, Star, Loader2
} from "lucide-react";

const ALGORITHMS = [
  {
    id: "dien",
    name: "DIEN",
    fullName: "Deep Interest Evolution Network",
    description: "深度兴趣演化网络，通过GRU序列建模和AUGRU注意力机制，精准捕捉用户兴趣的动态演化过程。",
    icon: Brain,
    color: "from-purple-500 to-pink-500",
    metrics: { auc: 0.74, improvement: "+26%" },
    features: ["兴趣抽取层", "兴趣演化层", "AUGRU门控", "序列建模"]
  },
  {
    id: "lightgcn",
    name: "LightGCN",
    fullName: "Light Graph Convolution Network",
    description: "轻量图卷积网络，通过高阶协同关系挖掘，实现用户-物品二部图的精准表征学习。",
    icon: Network,
    color: "from-blue-500 to-cyan-500",
    metrics: { recall: 0.42, improvement: "+18%" },
    features: ["二部图构建", "邻域聚合", "多层传播", "协同过滤"]
  },
  {
    id: "mmoe",
    name: "MMoE",
    fullName: "Multi-gate Mixture-of-Experts",
    description: "多门控混合专家模型，通过任务专属门控网络，联合优化CTR、CVR、GTR等多个目标。",
    icon: Target,
    color: "from-green-500 to-emerald-500",
    metrics: { ctr: 0.71, improvement: "+15%" },
    features: ["多任务学习", "专家网络", "门控机制", "跷跷板缓解"]
  },
  {
    id: "maml",
    name: "MAML",
    fullName: "Model-Agnostic Meta-Learning",
    description: "模型无关元学习，通过元训练快速适应新用户，仅需3-5次交互即可实现冷启动。",
    icon: Zap,
    color: "from-orange-500 to-red-500",
    metrics: { auc: 0.72, improvement: "+25%" },
    features: ["元学习", "快速适应", "冷启动", "少样本学习"]
  },
  {
    id: "shap",
    name: "SHAP",
    fullName: "SHapley Additive exPlanations",
    description: "沙普利可解释性框架，分解推荐分数的特征贡献，实现推荐理由的透明化。",
    icon: Shield,
    color: "from-indigo-500 to-purple-500",
    metrics: { explainability: 100, improvement: "可解释" },
    features: ["特征归因", "贡献度分解", "可视化解释", "可信任AI"]
  },
  {
    id: "dien-evolution",
    name: "兴趣演化",
    fullName: "Interest Evolution Visualization",
    description: "基于DIEN的兴趣演化可视化，展示用户兴趣随时间的动态漂移轨迹。",
    icon: TrendingUp,
    color: "from-amber-500 to-orange-500",
    metrics: { accuracy: 0.82, improvement: "+22%" },
    features: ["时间轴热力图", "兴趣雷达图", "演化轨迹", "趋势预测"]
  }
];

const STATS = [
  { label: "DIEN AUC", value: "0.742", change: "+26%", color: "text-purple-400" },
  { label: "LightGCN Recall", value: "0.42", change: "+18%", color: "text-blue-400" },
  { label: "MMoE CTR", value: "0.71", change: "+15%", color: "text-emerald-400" },
  { label: "MAML AUC", value: "0.72", change: "+25%", color: "text-orange-400" }
];

export default function AlgorithmPage() {
  const [loading, setLoading] = useState(true);
  const [selectedAlgo, setSelectedAlgo] = useState<string | null>(null);

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-400 mx-auto mb-4" />
          <p className="text-gray-400">加载算法模块中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      {/* Hero区域 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur-sm border border-purple-500/30 mb-4"
            >
              <Award className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-purple-300">核心算法创新 · 国家一等奖水平</span>
            </motion.div>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4"
            >
              IntU 核心算法引擎
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-base text-purple-200/80 max-w-2xl mx-auto"
            >
              DIEN · LightGCN · MMoE · MAML · SHAP
            </motion.p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="glass-panel rounded-xl p-4 text-center"
            >
              <div className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              <div className="text-[10px] text-emerald-400 mt-1">{stat.change}</div>
            </motion.div>
          ))}
        </div>

        {/* 算法卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {ALGORITHMS.map((algo, idx) => (
            <motion.div
              key={algo.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-panel rounded-2xl p-6 hover:border-purple-500/50 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${algo.color} flex items-center justify-center mb-4`}>
                <algo.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-1">{algo.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{algo.fullName}</p>
              <p className="text-sm text-muted-foreground mb-4">{algo.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {algo.features.map((feature, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{feature}</span>
                ))}
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-purple-500/20">
                <div>
                  <div className="text-xs text-muted-foreground">核心指标</div>
                  <div className="text-lg font-bold" style={{ color: algo.color.split(' ')[1]?.replace('to-', '') || '#8b5cf6' }}>
                    {Object.values(algo.metrics)[0]}
                  </div>
                </div>
                <Link
                  href={`/algorithm/${algo.id}`}
                  className="flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  查看详情 <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 算法架构图 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="glass-panel rounded-2xl p-6 mb-8"
        >
          <h3 className="font-bold mb-4 text-lg flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-purple-400" /> 完整算法架构 · 端到端推荐链路
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[
              { step: "1", name: "用户行为", detail: "曝光/点击/停留/滑动", icon: Eye, color: "from-indigo-500 to-indigo-600" },
              { step: "2", name: "异构时序图", detail: "显式+隐式行为融合", icon: Activity, color: "from-blue-500 to-blue-600" },
              { step: "3", name: "LightGCN", detail: "高阶协同关系挖掘", icon: Users, color: "from-emerald-500 to-emerald-600" },
              { step: "4", name: "DIEN", detail: "AUGRU 兴趣演化层", icon: Brain, color: "from-purple-500 to-purple-600" },
              { step: "5", name: "MMoE", detail: "多目标联合优化", icon: Target, color: "from-pink-500 to-pink-600" },
              { step: "6", name: "SHAP", detail: "可解释推荐输出", icon: Sparkles, color: "from-amber-500 to-amber-600" }
            ].map((item, idx) => (
              <div key={idx} className="bg-gradient-to-br from-secondary/40 to-secondary/20 rounded-xl p-3 text-center hover:scale-105 transition-transform duration-300">
                <div className={`w-9 h-9 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-sm font-bold bg-gradient-to-r ${item.color}`}>{item.step}</div>
                <item.icon className="w-4 h-4 mx-auto mb-1 text-purple-400" />
                <div className="text-sm font-bold text-purple-300">{item.name}</div>
                <div className="text-[10px] text-muted-foreground mt-1">{item.detail}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 创新点展示 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" /> 核心创新点
            </h3>
            <div className="space-y-3">
              {[
                "异构行为时序图 + LightGCN 高阶协同建模",
                "跨域对比学习的内容-商品联合优化框架",
                "MAML + CLIP 一体化的冷启动解决方案",
                "种草深度复合指标与创作者收益模拟器",
                "SHAP 可解释推荐与兴趣演化可视化"
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" /> 技术指标
            </h3>
            <div className="space-y-4">
              {[
                { label: "推荐准确率 AUC", value: "0.742", target: "0.70", status: "up" },
                { label: "冷启动 AUC (5次交互)", value: "0.72", target: "0.58", status: "up" },
                { label: "NDCG@10", value: "0.42", target: "0.38", status: "up" },
                { label: "推理延迟 P99", value: "148ms", target: "150ms", status: "down" }
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-bold">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-secondary/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                      style={{ width: `${(parseFloat(item.value) / parseFloat(item.target)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}