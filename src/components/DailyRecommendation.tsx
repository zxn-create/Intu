// src/components/DailyRecommendation.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, Target, Activity, Brain, Globe, Zap, Users, Shield, 
  Sliders, Sparkles, Trophy, ChevronRight, Calendar as CalendarIcon,
  Star, Rocket, Gem, Compass, MapPin, Cpu, Lightbulb
} from "lucide-react";

export function DailyRecommendation() {
  const [currentTip, setCurrentTip] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // 生成随机粒子
  useEffect(() => {
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);
  
  const tips = [
    { 
      title: "📊 兴趣雷达", 
      content: "点击雷达图上的标签，查看详细兴趣权重分析。雷达图基于 DIEN 实时输出，权重随交互动态更新。",
      icon: Target,
      color: "purple",
      gradient: "from-purple-600 via-purple-500 to-fuchsia-500",
      bgGradient: "from-purple-600/20 via-purple-500/10 to-fuchsia-500/20",
      glow: "shadow-purple-500/50",
      stat: "DIEN AUC +26%"
    },
    { 
      title: "📈 兴趣演化", 
      content: "热力图展示30天兴趣变化趋势，点击日期查看详情。DIEN 通过 AUGRU 门控机制捕捉兴趣漂移。",
      icon: Activity,
      color: "emerald",
      gradient: "from-emerald-600 via-emerald-500 to-teal-500",
      bgGradient: "from-emerald-600/20 via-emerald-500/10 to-teal-500/20",
      glow: "shadow-emerald-500/50",
      stat: "AUGRU 门控"
    },
    { 
      title: "🎯 推荐算法", 
      content: "SHAP值展示每条推荐的决策依据，完全透明。LightGCN + DIEN + MMoE 联合优化，告别黑盒推荐。",
      icon: Brain,
      color: "pink",
      gradient: "from-pink-600 via-pink-500 to-rose-500",
      bgGradient: "from-pink-600/20 via-pink-500/10 to-rose-500/20",
      glow: "shadow-pink-500/50",
      stat: "SHAP 可解释"
    },
    { 
      title: "🌍 兴趣地图", 
      content: "3D地图展示全球兴趣热力分布，支持缩放。基于地理位置的热点分析，发现兴趣流动趋势。",
      icon: Globe,
      color: "blue",
      gradient: "from-blue-600 via-blue-500 to-cyan-500",
      bgGradient: "from-blue-600/20 via-blue-500/10 to-cyan-500/20",
      glow: "shadow-blue-500/50",
      stat: "全球热力"
    },
    { 
      title: "🚀 MAML 冷启动", 
      content: "新用户在3~5次交互内即可获得个性化推荐！MAML 元学习从8个领域迁移先验知识，AUC从0.58→0.72。",
      icon: Rocket,
      color: "orange",
      gradient: "from-orange-600 via-orange-500 to-amber-500",
      bgGradient: "from-orange-600/20 via-orange-500/10 to-amber-500/20",
      glow: "shadow-orange-500/50",
      stat: "AUC +24%"
    },
    { 
      title: "🔬 LightGCN 协同", 
      content: "通过图神经网络挖掘你与陌生用户的隐性兴趣关联。二阶传播：用户→内容→商品→相似用户→跨域推荐。",
      icon: Users,
      color: "indigo",
      gradient: "from-indigo-600 via-indigo-500 to-violet-500",
      bgGradient: "from-indigo-600/20 via-indigo-500/10 to-violet-500/20",
      glow: "shadow-indigo-500/50",
      stat: "图神经网络"
    },
    { 
      title: "⚖️ 信息茧房检测", 
      content: "基于 Shannon 熵和 Gini 系数实时检测兴趣多样性。推荐探索新领域可提升推荐多样性最高40%。",
      icon: Shield,
      color: "rose",
      gradient: "from-rose-600 via-rose-500 to-red-500",
      bgGradient: "from-rose-600/20 via-rose-500/10 to-red-500/20",
      glow: "shadow-rose-500/50",
      stat: "多样性+40%"
    },
    { 
      title: "🎮 兴趣模拟器", 
      content: "「如果...会怎样？」What-If 分析。调整兴趣权重，实时观察 SHAP 推荐分数的变化，支持协同效应模拟。",
      icon: Sliders,
      color: "amber",
      gradient: "from-amber-600 via-amber-500 to-yellow-500",
      bgGradient: "from-amber-600/20 via-amber-500/10 to-yellow-500/20",
      glow: "shadow-amber-500/50",
      stat: "实时模拟"
    },
    { 
      title: "💎 内容推荐", 
      content: "基于 DIEN 兴趣演化层和 AUGRU 门控机制，为你精准推荐感兴趣的内容和商品。",
      icon: Gem,
      color: "purple",
      gradient: "from-purple-600 via-fuchsia-500 to-pink-500",
      bgGradient: "from-purple-600/20 via-fuchsia-500/10 to-pink-500/20",
      glow: "shadow-fuchsia-500/50",
      stat: "精准推荐"
    },
    { 
      title: "🏆 成就系统", 
      content: "完成交互任务解锁成就徽章！探索者、兴趣达人、活跃用户等徽章等你来拿。",
      icon: Trophy,
      color: "yellow",
      gradient: "from-yellow-600 via-yellow-500 to-amber-500",
      bgGradient: "from-yellow-600/20 via-yellow-500/10 to-amber-500/20",
      glow: "shadow-yellow-500/50",
      stat: "6枚徽章"
    }
  ];
  
  const current = tips[currentTip];
  const IconComponent = current.icon;
  
  // 自动轮播
  useEffect(() => {
    if (isAutoPlay && !userInteracted) {
      intervalRef.current = setInterval(() => {
        setCurrentTip((prev) => (prev + 1) % tips.length);
      }, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAutoPlay, userInteracted, tips.length]);
  
  const handlePrev = () => {
    setCurrentTip((prev) => (prev - 1 + tips.length) % tips.length);
    setUserInteracted(true);
    setIsAutoPlay(false);
    setTimeout(() => {
      setIsAutoPlay(true);
      setUserInteracted(false);
    }, 10000);
  };
  
  const handleNext = () => {
    setCurrentTip((prev) => (prev + 1) % tips.length);
    setUserInteracted(true);
    setIsAutoPlay(false);
    setTimeout(() => {
      setIsAutoPlay(true);
      setUserInteracted(false);
    }, 10000);
  };

  const getColorClasses = (color: string) => {
    const colors: Record<string, { gradient: string; bgGradient: string; text: string; border: string; glow: string }> = {
      purple: { gradient: "from-purple-600 to-fuchsia-500", bgGradient: "from-purple-600/20 via-purple-500/10 to-fuchsia-500/20", text: "text-purple-400", border: "border-purple-500/30", glow: "shadow-purple-500/30" },
      emerald: { gradient: "from-emerald-600 to-teal-500", bgGradient: "from-emerald-600/20 via-emerald-500/10 to-teal-500/20", text: "text-emerald-400", border: "border-emerald-500/30", glow: "shadow-emerald-500/30" },
      pink: { gradient: "from-pink-600 to-rose-500", bgGradient: "from-pink-600/20 via-pink-500/10 to-rose-500/20", text: "text-pink-400", border: "border-pink-500/30", glow: "shadow-pink-500/30" },
      blue: { gradient: "from-blue-600 to-cyan-500", bgGradient: "from-blue-600/20 via-blue-500/10 to-cyan-500/20", text: "text-blue-400", border: "border-blue-500/30", glow: "shadow-blue-500/30" },
      orange: { gradient: "from-orange-600 to-amber-500", bgGradient: "from-orange-600/20 via-orange-500/10 to-amber-500/20", text: "text-orange-400", border: "border-orange-500/30", glow: "shadow-orange-500/30" },
      indigo: { gradient: "from-indigo-600 to-violet-500", bgGradient: "from-indigo-600/20 via-indigo-500/10 to-violet-500/20", text: "text-indigo-400", border: "border-indigo-500/30", glow: "shadow-indigo-500/30" },
      rose: { gradient: "from-rose-600 to-red-500", bgGradient: "from-rose-600/20 via-rose-500/10 to-red-500/20", text: "text-rose-400", border: "border-rose-500/30", glow: "shadow-rose-500/30" },
      amber: { gradient: "from-amber-600 to-yellow-500", bgGradient: "from-amber-600/20 via-amber-500/10 to-yellow-500/20", text: "text-amber-400", border: "border-amber-500/30", glow: "shadow-amber-500/30" },
      yellow: { gradient: "from-yellow-600 to-amber-500", bgGradient: "from-yellow-600/20 via-yellow-500/10 to-amber-500/20", text: "text-yellow-400", border: "border-yellow-500/30", glow: "shadow-yellow-500/30" },
    };
    return colors[color] || colors.purple;
  };
  
  const colorStyle = getColorClasses(current.color);
  
  // 进度条动画
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (isAutoPlay && !userInteracted) {
      setProgress(0);
      const startTime = Date.now();
      const timer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = (elapsed / 5000) * 100;
        if (newProgress >= 100) {
          clearInterval(timer);
          setProgress(0);
        } else {
          setProgress(newProgress);
        }
      }, 50);
      return () => clearInterval(timer);
    }
  }, [currentTip, isAutoPlay, userInteracted]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="relative overflow-hidden rounded-2xl shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 粒子背景 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-purple-400/20"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      
      {/* 光晕效果 */}
      <motion.div
        className={`absolute -inset-1 bg-gradient-to-r ${colorStyle.gradient} rounded-2xl blur-xl opacity-20`}
        animate={{ opacity: isHovered ? 0.4 : 0.2 }}
        transition={{ duration: 0.3 }}
      />
      
      <div className={`relative bg-gradient-to-br ${colorStyle.bgGradient} backdrop-blur-sm rounded-2xl p-6 border ${colorStyle.border}`}>
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-4">
          <motion.div 
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
          >
            <div className={`p-2 rounded-xl bg-gradient-to-r ${colorStyle.gradient} shadow-lg ${colorStyle.glow}`}>
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">每日推荐</h3>
              <p className="text-[9px] text-purple-300/60">AI 精选 · 每日更新</p>
            </div>
          </motion.div>
          
          <div className="flex items-center gap-2">
            {isAutoPlay && !userInteracted && (
              <motion.div 
                className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-500/20 border border-purple-500/30"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] text-purple-300">智能轮播中</span>
              </motion.div>
            )}
            <div className="flex gap-1">
              <motion.button 
                onClick={handlePrev}
                whileHover={{ scale: 1.1, x: -2 }}
                whileTap={{ scale: 0.9 }}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
              >
                <ChevronRight className="w-4 h-4 rotate-180 text-purple-300" />
              </motion.button>
              <motion.button 
                onClick={handleNext}
                whileHover={{ scale: 1.1, x: 2 }}
                whileTap={{ scale: 0.9 }}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
              >
                <ChevronRight className="w-4 h-4 text-purple-300" />
              </motion.button>
            </div>
          </div>
        </div>
        
        {/* 主卡片内容 - 3D 翻转效果 */}
        <div className="relative perspective-1000">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTip}
              initial={{ opacity: 0, rotateY: -30, x: -50 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: 30, x: 50 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 300 }}
              className="relative"
            >
              {/* 装饰星标 */}
              <motion.div 
                className="absolute -top-2 -right-2"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Star className="w-6 h-6 text-yellow-400/40 fill-yellow-400/20" />
              </motion.div>
              
              <div className="flex items-start gap-4">
                {/* 图标区域 - 带脉冲效果 */}
                <motion.div 
                  className="relative"
                  whileHover={{ scale: 1.1 }}
                  animate={{ 
                    boxShadow: isHovered 
                      ? [`0 0 0 0 rgba(139, 92, 246, 0)`, `0 0 0 10px rgba(139, 92, 246, 0.3)`, `0 0 0 0 rgba(139, 92, 246, 0)`]
                      : []
                  }}
                  transition={{ duration: 1.5, repeat: isHovered ? Infinity : 0 }}
                >
                  <div className={`p-3 rounded-2xl bg-gradient-to-r ${colorStyle.gradient} shadow-xl ${colorStyle.glow}`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  {/* 脉冲光环 */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 opacity-30 animate-ping" />
                </motion.div>
                
                <div className="flex-1">
                  {/* 标题和统计 */}
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <motion.h4 
                      className="text-lg font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      {current.title}
                    </motion.h4>
                    <motion.div 
                      className={`px-2 py-0.5 rounded-full bg-gradient-to-r ${colorStyle.gradient} text-[9px] text-white font-medium shadow-sm`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 }}
                    >
                      {current.stat}
                    </motion.div>
                  </div>
                  
                  {/* 内容 */}
                  <motion.p 
                    className="text-xs text-purple-200/80 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {current.content}
                  </motion.p>
                  
                  {/* 操作提示 */}
                  <motion.div 
                    className="mt-3 flex items-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                  >
                    <div className="flex items-center gap-1 text-[9px] text-purple-400/70">
                      <Lightbulb className="w-3 h-3" />
                      <span>点击对应模块体验</span>
                    </div>
                    <motion.div 
                      className="w-4 h-4 rounded-full border border-purple-400/30 flex items-center justify-center"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <ChevronRight className="w-2.5 h-2.5 text-purple-400" />
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        
        {/* 进度条 */}
        {isAutoPlay && !userInteracted && (
          <motion.div 
            className="mt-4 h-1 bg-purple-500/20 rounded-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div 
              className={`h-full rounded-full bg-gradient-to-r ${colorStyle.gradient}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.05 }}
            />
          </motion.div>
        )}
        
        {/* 指示器点 */}
        <div className="flex justify-center gap-2 mt-4">
          {tips.map((_, idx) => (
            <motion.button
              key={idx}
              onClick={() => {
                setCurrentTip(idx);
                setUserInteracted(true);
                setIsAutoPlay(false);
                setTimeout(() => {
                  setIsAutoPlay(true);
                  setUserInteracted(false);
                }, 10000);
              }}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className={`rounded-full transition-all duration-300 ${
                currentTip === idx 
                  ? `w-6 h-2 bg-gradient-to-r ${colorStyle.gradient} shadow-sm` 
                  : 'w-2 h-2 bg-purple-500/30 hover:bg-purple-500/50'
              }`}
            />
          ))}
        </div>
        
        {/* 底部操作栏 */}
        <div className="mt-4 pt-3 border-t border-purple-500/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <motion.div 
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className="text-[9px] text-muted-foreground">AI 实时更新 · 智能推荐</span>
          </div>
          
          <motion.button
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-3 py-1 rounded-full text-[9px] font-medium transition-all ${
              isAutoPlay 
                ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30' 
                : 'bg-white/5 text-muted-foreground hover:bg-white/10'
            }`}
          >
            {isAutoPlay ? '⏸ 暂停' : '▶ 播放'}
          </motion.button>
        </div>
      </div>
      
      {/* 装饰性光晕边缘 */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${colorStyle.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none`} />
    </motion.div>
  );
}