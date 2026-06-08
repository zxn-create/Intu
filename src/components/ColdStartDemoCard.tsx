// src/components/ColdStartDemoCard.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, ArrowRight, Sparkles, Zap, Target, TrendingUp, 
  CheckCircle2, Loader2, RefreshCw, Users, Clock, 
  Medal, Rocket, Star, Award, Play, Pause, SkipForward,
  GitBranch, Cpu, Network, Eye, Heart, Layers, Globe,
  Activity, BarChart3, LineChart, Sigma, Code, Database, X,
  Volume2, VolumeX, Maximize2, Minimize2
} from "lucide-react";

interface ColdStartRec {
  id: number;
  title: string;
  reason: string;
  score: number;
  tags: string[];
  category: string;
  icon: string;
}

interface ColdStartDemoCardProps {
  onInteraction?: () => void;
}

// ==================== 增强版 DIEN 算法三步动画组件 ====================
function DIENAlgorithmDemo({ 
  isActive, 
  stage,
  onClose 
}: { 
  isActive: boolean; 
  stage: "cold" | "warm";
  onClose: () => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [attentionValues, setAttentionValues] = useState<number[]>([0.32, 0.45, 0.38, 0.51, 0.47, 0.62]);
  const [evolutionCurve, setEvolutionCurve] = useState<number[]>([0.3, 0.35, 0.42, 0.48, 0.53, 0.58, 0.62, 0.65]);
  const [showFormula, setShowFormula] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [glowIntensity, setGlowIntensity] = useState(0);
  
  // 步骤配置 - 每步约 3-4 秒，总计约 10-12 秒
  const steps = [
    {
      id: 1,
      name: "兴趣抽取层",
      enName: "Interest Extractor Layer",
      icon: Eye,
      color: "from-blue-500 to-cyan-500",
      bgColor: "from-blue-600/20 to-cyan-600/20",
      borderColor: "border-blue-500/50",
      textColor: "text-blue-400",
      glowColor: "rgba(59,130,246,0.5)",
      description: "GRU 门控循环单元 · 行为序列编码 · 将用户行为转化为兴趣表征",
      formula: "h(t) = GRU(i(t), h(t-1))",
      subSteps: ["用户行为序列输入 (点击/浏览/收藏)", "时间步 t=1...T 循环编码", "隐藏状态 h(t) 输出兴趣表征"],
      metrics: { input: "行为序列长度: 12", hidden: "隐藏维度: 128", output: "兴趣表征: 64维" },
      detailedDesc: "兴趣抽取层使用 GRU 网络对用户行为序列进行建模。每个时间步 t 的输入 i(t) 是当前行为的特征向量，GRU 通过门控机制选择性记忆重要信息，遗忘无关信息，输出隐藏状态 h(t) 作为该时刻的兴趣表征。",
      animationDuration: 3500
    },
    {
      id: 2,
      name: "兴趣演化层",
      enName: "Interest Evolution Layer",
      icon: Activity,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-600/20 to-pink-600/20",
      borderColor: "border-purple-500/50",
      textColor: "text-purple-400",
      glowColor: "rgba(168,85,247,0.5)",
      description: "AUGRU 注意力门控机制 · 兴趣漂移建模 · 捕捉兴趣演化路径",
      formula: "α(t) = softmax(h(t)⊤ · e_target)\nã(t) = α(t) · h(t)",
      subSteps: ["目标商品嵌入 e_target 计算", "注意力分数 α(t) 计算", "加权兴趣表征 ã(t) 输出"],
      metrics: { attention: "注意力维度: 8头", gate: "AUGRU 门控", drift: "兴趣漂移检测" },
      detailedDesc: "兴趣演化层引入 AUGRU（注意力更新门控）机制。首先计算当前兴趣 h(t) 与目标商品 e_target 的相关性得分，通过 softmax 得到注意力权重 α(t)，再用注意力权重对历史兴趣进行加权求和，得到与当前目标最相关的兴趣表征 ã(t)。",
      animationDuration: 4000
    },
    {
      id: 3,
      name: "兴趣预测层",
      enName: "Interest Prediction Layer",
      icon: Target,
      color: "from-emerald-500 to-teal-500",
      bgColor: "from-emerald-600/20 to-teal-600/20",
      borderColor: "border-emerald-500/50",
      textColor: "text-emerald-400",
      glowColor: "rgba(16,185,129,0.5)",
      description: "多层感知机 · 兴趣权重输出 · 生成最终推荐分数",
      formula: "ŷ = σ(W·h* + b)\nInterest_Score = MLP(ã(t))",
      subSteps: ["拼接所有兴趣表征", "三层 MLP 非线性变换", "Softmax 输出兴趣权重分布"],
      metrics: { auc: "AUC: 0.742", improvement: "↑26% vs 传统方法", output: "5维兴趣权重" },
      detailedDesc: "兴趣预测层将演化后的兴趣表征 ã(t) 输入多层感知机（MLP）。MLP 包含三层全连接网络，通过非线性变换学习兴趣与物品之间的复杂交互关系，最终通过 Softmax 输出归一化的兴趣权重分布，用于推荐排序。",
      animationDuration: 3500
    }
  ];
  
  const current = steps[currentStep];
  const totalDuration = steps.reduce((sum, s) => sum + s.animationDuration, 0);
  
  // 自动播放动画 - 总时长约 11 秒
  useEffect(() => {
    if (!isActive) {
      setCurrentStep(0);
      setAnimationProgress(0);
      setStepProgress(0);
      return;
    }
    
    if (!isPlaying) return;
    
    let globalStartTime = Date.now();
    let currentStepStartTime = Date.now();
    let currentStepIndex = 0;
    
    // 光晕强度动画
    const glowInterval = setInterval(() => {
      setGlowIntensity(prev => (prev + 0.05) % 1);
    }, 100);
    
    const runSteps = () => {
      const updateInterval = setInterval(() => {
        const now = Date.now();
        const elapsedInStep = now - currentStepStartTime;
        const stepDuration = steps[currentStepIndex].animationDuration;
        
        // 更新当前步骤进度
        const stepProgressValue = Math.min(1, elapsedInStep / stepDuration);
        setStepProgress(stepProgressValue);
        
        // 更新全局进度
        const globalElapsed = now - globalStartTime;
        setAnimationProgress(Math.min(1, globalElapsed / totalDuration));
        
        // 检查是否需要切换到下一步
        if (elapsedInStep >= stepDuration && currentStepIndex < steps.length - 1) {
          currentStepIndex++;
          setCurrentStep(currentStepIndex);
          currentStepStartTime = now;
        }
        
        // 动画完成
        if (currentStepIndex >= steps.length - 1 && elapsedInStep >= stepDuration) {
          clearInterval(updateInterval);
          clearInterval(glowInterval);
        }
      }, 50);
      
      return () => clearInterval(updateInterval);
    };
    
    const timer = setTimeout(runSteps, 100);
    
    return () => {
      clearTimeout(timer);
      clearInterval(glowInterval);
    };
  }, [isActive, isPlaying, totalDuration]);
  
  // 模拟注意力权重动画（兴趣演化层）
  useEffect(() => {
    if (isActive && currentStep === 1 && isPlaying) {
      const interval = setInterval(() => {
        setAttentionValues(prev => prev.map(v => {
          // 渐进式收敛到目标值
          const target = [0.52, 0.68, 0.45, 0.73, 0.61, 0.82][Math.floor(Math.random() * 6)];
          return v + (target - v) * 0.1;
        }));
      }, 400);
      return () => clearInterval(interval);
    }
  }, [isActive, currentStep, isPlaying]);
  
  // 模拟演化曲线动画
  useEffect(() => {
    if (isActive && currentStep === 1 && isPlaying) {
      const interval = setInterval(() => {
        setEvolutionCurve(prev => {
          const newCurve = [...prev];
          const trend = stepProgress * 0.6;
          const newValue = Math.min(0.85, 0.3 + trend + (Math.random() - 0.5) * 0.03);
          newCurve.push(newValue);
          if (newCurve.length > 12) newCurve.shift();
          return newCurve;
        });
      }, 600);
      return () => clearInterval(interval);
    }
  }, [isActive, currentStep, isPlaying, stepProgress]);
  
  // 全局光晕脉冲
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setGlowIntensity(prev => (prev + 0.1) % 1);
    }, 200);
    return () => clearInterval(interval);
  }, [isActive]);
  
  if (!isActive) return null;
  
  const containerClass = isFullscreen 
    ? "fixed inset-0 z-50 bg-black/98 backdrop-blur-xl rounded-none"
    : "absolute inset-0 bg-black/95 backdrop-blur-xl rounded-2xl z-30 overflow-hidden";
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={containerClass}
    >
      {/* 动态光晕背景 */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
          style={{ 
            background: `radial-gradient(circle, ${current.glowColor} ${20 + glowIntensity * 30}%, transparent 70%)`,
            opacity: 0.4 + glowIntensity * 0.3
          }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
          style={{ 
            background: `radial-gradient(circle, ${current.glowColor} 0%, transparent 80%)`,
            opacity: 0.3
          }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 3, repeat: Infinity, delay: 1 }}
        />
      </div>
      
      <div className="relative h-full flex flex-col p-6 overflow-y-auto max-h-[750px]">
        {/* 标题区 - 带脉冲效果 */}
        <div className="text-center mb-4">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1], 
              rotate: [0, 5, -5, 0],
              boxShadow: [
                "0 0 0px rgba(139,92,246,0)",
                "0 0 30px rgba(139,92,246,0.7)",
                "0 0 0px rgba(139,92,246,0)"
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mb-3 shadow-lg"
          >
            <Brain className="w-8 h-8 text-white" />
          </motion.div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            DIEN 深度兴趣演化网络
          </h3>
          <p className="text-xs text-purple-300 mt-1">Deep Interest Evolution Network · 端到端实时推理演示</p>
        </div>
        
        {/* 三步进度指示器 - 增强版 */}
        <div className="flex justify-center gap-4 mb-6">
          {steps.map((step, idx) => {
            const isCompleted = currentStep > idx;
            const isActiveStep = currentStep === idx;
            const progressWidth = isActiveStep ? stepProgress * 100 : (isCompleted ? 100 : 0);
            
            return (
              <motion.div
                key={step.id}
                className="relative cursor-pointer"
                onClick={() => {
                  if (!isPlaying) {
                    setCurrentStep(idx);
                    setStepProgress(0);
                  }
                }}
              >
                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all ${
                  isActiveStep
                    ? `bg-gradient-to-r ${step.color} text-white shadow-lg`
                    : isCompleted
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-white/10 text-muted-foreground"
                }`}>
                  <span className="text-sm font-bold">{step.id}</span>
                  <span className="text-xs hidden sm:inline">{step.name}</span>
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 ml-1" />}
                  {isActiveStep && (
                    <motion.div 
                      className="w-1.5 h-1.5 rounded-full bg-white"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                  )}
                </div>
                {/* 进度条 */}
                {isActiveStep && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white/30 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-white rounded-full"
                      style={{ width: `${progressWidth}%` }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
        
        {/* 控制栏 */}
        <div className="flex justify-center gap-3 mb-5">
          <motion.button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </motion.button>
          <motion.button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <SkipForward className="w-4 h-4 rotate-180" />
          </motion.button>
          <motion.button
            onClick={() => setCurrentStep(Math.min(2, currentStep + 1))}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <SkipForward className="w-4 h-4" />
          </motion.button>
          <motion.button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </motion.button>
        </div>
        
        {/* 全局进度条 */}
        <div className="mb-4 px-2">
          <div className="flex justify-between text-[8px] text-muted-foreground mb-1">
            <span>🎬 算法演示总进度</span>
            <span>{Math.floor(animationProgress * 100)}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-500"
              style={{ width: `${animationProgress * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[7px] text-muted-foreground mt-1 px-1">
            <span>兴趣抽取层</span>
            <span>兴趣演化层</span>
            <span>兴趣预测层</span>
          </div>
        </div>
        
        {/* 当前步骤动画 - 增强版 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50, rotateY: -15 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            exit={{ opacity: 0, x: -50, rotateY: 15 }}
            transition={{ duration: 0.6, type: "spring", damping: 20 }}
            className={`flex-1 bg-gradient-to-br ${current.bgColor} rounded-2xl border-2 ${current.borderColor} p-6 shadow-2xl`}
          >
            {/* 步骤标题 - 带闪烁效果 */}
            <div className="flex items-center gap-3 mb-4">
              <motion.div 
                className={`p-2.5 rounded-xl bg-gradient-to-r ${current.color} shadow-lg`}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <current.icon className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <motion.h4 
                  className={`text-xl font-bold ${current.textColor}`}
                  animate={{ textShadow: glowIntensity > 0.5 ? `0 0 10px ${current.glowColor}` : "none" }}
                >
                  {current.name}
                </motion.h4>
                <p className="text-xs text-muted-foreground">{current.enName}</p>
              </div>
              {currentStep < steps.length - 1 && isPlaying && (
                <motion.div
                  animate={{ x: [0, 8, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="ml-auto"
                >
                  <ArrowRight className="w-5 h-5 text-purple-400" />
                </motion.div>
              )}
              {/* 步骤计时器 */}
              <div className="ml-auto text-right">
                <div className="text-[10px] text-muted-foreground">步骤进度</div>
                <div className="text-sm font-mono text-purple-400">{Math.floor(stepProgress * 100)}%</div>
              </div>
            </div>
            
            <motion.p 
              className="text-sm text-white/80 mb-3 leading-relaxed"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {current.description}
            </motion.p>
            
            {/* 详细说明 - 带渐变边框 */}
            <motion.div
              className="mb-4 p-3 bg-black/40 rounded-xl text-xs text-white/70 leading-relaxed border-l-4 border-purple-500"
              initial={{ opacity: 0.7, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              💡 {current.detailedDesc}
            </motion.div>
            
            {/* 公式展示 - 带翻转效果 */}
            <motion.div
              className="mb-5 p-3 bg-black/40 rounded-xl font-mono text-sm text-center cursor-pointer hover:bg-black/50 transition-all"
              onClick={() => setShowFormula(!showFormula)}
              whileHover={{ scale: 1.01 }}
            >
              <AnimatePresence mode="wait">
                {showFormula ? (
                  <motion.div
                    key="formula"
                    initial={{ opacity: 0, rotateX: -90 }}
                    animate={{ opacity: 1, rotateX: 0 }}
                    exit={{ opacity: 0, rotateX: 90 }}
                    transition={{ duration: 0.3 }}
                  >
                    <code className="text-purple-300 whitespace-pre-wrap text-xs">
                      {current.formula}
                    </code>
                  </motion.div>
                ) : (
                  <motion.div
                    key="click"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <Sigma className="w-4 h-4 text-purple-400" />
                    <span className="text-[10px] text-muted-foreground">点击查看数学公式</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            
            {/* 步骤特定可视化 - 增强版 */}
            {currentStep === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* GRU 单元可视化 - 带流水线动画 */}
                <div className="bg-black/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Database className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-medium text-blue-400">GRU 门控循环单元结构</span>
                    <motion.div 
                      className="ml-auto text-[8px] text-blue-400"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      ⚡ 实时编码中
                    </motion.div>
                  </div>
                  <div className="relative h-52">
                    {/* 输入序列 - 流水线动画 */}
                    <div className="absolute bottom-0 left-0 right-0 flex justify-around">
                      {['点击', '浏览', '收藏', '分享', '购买'].map((label, idx) => (
                        <motion.div
                          key={idx}
                          className="text-center"
                          animate={{ 
                            y: [0, -8, 0],
                            scale: [1, 1.1, 1]
                          }}
                          transition={{ 
                            delay: idx * 0.4, 
                            duration: 1.5, 
                            repeat: Infinity,
                            repeatDelay: idx * 0.2
                          }}
                        >
                          <div className="w-14 h-10 rounded-lg bg-blue-500/30 border-2 border-blue-500/60 flex items-center justify-center text-xs font-medium shadow-lg shadow-blue-500/20">
                            {label}
                          </div>
                          <div className="text-[8px] text-muted-foreground mt-1">i(t)</div>
                        </motion.div>
                      ))}
                    </div>
                    
                    {/* GRU 单元 - 脉冲核心 */}
                    <motion.div
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-gradient-to-r from-blue-500/40 to-cyan-500/40 border-3 border-blue-500/70 flex flex-col items-center justify-center shadow-2xl"
                      animate={{ 
                        scale: [1, 1.08, 1],
                        boxShadow: [
                          "0 0 0px rgba(59,130,246,0)",
                          "0 0 30px rgba(59,130,246,0.6)",
                          "0 0 0px rgba(59,130,246,0)"
                        ]
                      }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <span className="text-lg font-bold text-blue-300">GRU</span>
                      <div className="flex gap-1.5 mt-1">
                        <motion.div className="w-2 h-2 rounded-full bg-blue-400" animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                        <motion.div className="w-2 h-2 rounded-full bg-cyan-400" animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }} />
                        <motion.div className="w-2 h-2 rounded-full bg-blue-400" animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }} />
                      </div>
                      <span className="text-[8px] text-cyan-300 mt-1">门控循环单元</span>
                    </motion.div>
                    
                    {/* 隐藏状态输出 - 带脉冲 */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 text-center">
                      <motion.div
                        className="w-16 h-10 rounded-lg bg-cyan-500/30 border-2 border-cyan-500/60 flex items-center justify-center shadow-lg"
                        animate={{ 
                          scale: [1, 1.1, 1],
                          boxShadow: [
                            "0 0 0px rgba(6,182,212,0)",
                            "0 0 20px rgba(6,182,212,0.5)",
                            "0 0 0px rgba(6,182,212,0)"
                          ]
                        }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <span className="text-sm font-bold text-cyan-300">hₜ</span>
                      </motion.div>
                      <div className="text-[8px] text-muted-foreground mt-1">隐藏状态输出</div>
                    </div>
                    
                    {/* 数据流粒子 */}
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-1.5 h-1.5 rounded-full bg-blue-400"
                        initial={{ 
                          left: `${15 + i * 15}%`, 
                          top: '75%',
                          opacity: 0
                        }}
                        animate={{ 
                          top: ['75%', '45%', '15%'],
                          opacity: [0, 1, 0],
                          left: [`${15 + i * 15}%`, `${25 + i * 10}%`, `${35 + i * 5}%`]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity,
                          delay: i * 0.4,
                          ease: "easeInOut"
                        }}
                      />
                    ))}
                  </div>
                  <div className="text-center text-[10px] text-blue-400/80 mt-3">
                    📥 输入序列 → 🔄 GRU 循环编码 → 📤 兴趣表征输出
                  </div>
                </div>
                
                {/* 子步骤列表 - 带进度指示 */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-blue-400 mb-2 flex items-center gap-2">
                    <Code className="w-3.5 h-3.5" />
                    执行流程
                    <motion.div className="text-[8px] text-blue-400" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity }}>
                      处理中...
                    </motion.div>
                  </div>
                  {current.subSteps.map((step, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.3 }}
                      className="flex items-center gap-2 text-xs text-white/80"
                    >
                      <motion.div 
                        className="w-6 h-6 rounded-full bg-blue-500/30 flex items-center justify-center text-[10px] font-bold"
                        animate={{ scale: stepProgress > (idx + 1) / 3 ? [1, 1.2, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        {idx + 1}
                      </motion.div>
                      <span>{step}</span>
                      {stepProgress > (idx + 1) / 3 && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="ml-auto"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* 注意力权重可视化 - 带脉冲柱状图 */}
                <div className="bg-black/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Heart className="w-4 h-4 text-pink-400" />
                    <span className="text-xs font-medium text-pink-400">AUGRU 注意力权重分布</span>
                    <motion.div 
                      className="ml-auto text-[8px] text-pink-400"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      🎯 实时计算中
                    </motion.div>
                  </div>
                  <div className="flex items-end gap-1.5 h-44">
                    {attentionValues.map((val, idx) => (
                      <motion.div
                        key={idx}
                        className="flex-1 bg-gradient-to-t from-pink-500 to-purple-500 rounded-t-lg relative cursor-pointer group"
                        initial={{ height: 0 }}
                        animate={{ height: `${val * 100}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                        whileHover={{ scaleX: 1.05 }}
                      >
                        <motion.div
                          className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.15 }}
                        >
                          {(val * 100).toFixed(0)}%
                        </motion.div>
                        <motion.div
                          className="absolute inset-x-0 -top-1 h-1 bg-white/50 rounded-full"
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: idx * 0.1 }}
                        />
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-3 text-[8px] text-muted-foreground">
                    <span>t₁</span><span>t₂</span><span>t₃</span><span>t₄</span><span>t₅</span><span>t₆</span>
                  </div>
                  <div className="text-center text-[10px] text-pink-400/80 mt-3">
                    🎯 注意力分数越高 = 该时刻兴趣与目标商品越相关
                  </div>
                </div>
                
                {/* 兴趣演化曲线 - 动态绘制 */}
                <div className="bg-black/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <LineChart className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-medium text-purple-400">兴趣演化轨迹 (30天)</span>
                    <motion.div 
                      className="ml-auto text-[8px] text-purple-400"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      📈 趋势分析中
                    </motion.div>
                  </div>
                  <div className="relative h-36">
                    <svg className="w-full h-full">
                      {/* 网格线 */}
                      {[0, 0.25, 0.5, 0.75, 1].map((y, idx) => (
                        <line
                          key={idx}
                          x1="0" y1={y * 100} x2="100%" y2={y * 100}
                          stroke="rgba(139,92,246,0.15)" strokeWidth="0.5"
                          strokeDasharray="4 4"
                        />
                      ))}
                      
                      {/* 填充区域 */}
                      <motion.polygon
                        points={`0,100 ${evolutionCurve.map((val, idx) => `${(idx / (evolutionCurve.length - 1)) * 100},${(1 - val) * 100}`).join(' ')} ${100},100`}
                        fill="url(#gradientFill)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                      />
                      
                      {/* 演化曲线 */}
                      <motion.polyline
                        points={evolutionCurve.map((val, idx) => `${(idx / (evolutionCurve.length - 1)) * 100},${(1 - val) * 100}`).join(' ')}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5 }}
                      />
                      
                      {/* 数据点 */}
                      {evolutionCurve.map((val, idx) => (
                        <motion.circle
                          key={idx}
                          cx={(idx / (evolutionCurve.length - 1)) * 100}
                          cy={(1 - val) * 100}
                          r="4"
                          fill="#ec4899"
                          initial={{ scale: 0 }}
                          animate={{ scale: [1, 1.3, 1] }}
                          transition={{ delay: idx * 0.08, duration: 1, repeat: Infinity }}
                        />
                      ))}
                      
                      {/* 渐变定义 */}
                      <defs>
                        <linearGradient id="gradientFill" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3"/>
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="flex justify-between mt-2 text-[8px] text-muted-foreground">
                    <span>第1天</span><span>第5天</span><span>第10天</span><span>第15天</span><span>第20天</span><span>第25天</span><span>第30天</span>
                  </div>
                  <motion.div 
                    className="text-center text-[10px] text-purple-400/80 mt-2"
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    📈 {evolutionCurve[evolutionCurve.length - 1] > evolutionCurve[0] ? "兴趣上升趋势 ↑ 兴趣强度持续增长" : "兴趣下降趋势 ↓"}
                  </motion.div>
                </div>
                
                {/* 子步骤列表 */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-purple-400 mb-2 flex items-center gap-2">
                    <Target className="w-3.5 h-3.5" />
                    执行流程
                    <motion.div className="text-[8px] text-purple-400" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity }}>
                      注意力计算中...
                    </motion.div>
                  </div>
                  {current.subSteps.map((step, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.3 }}
                      className="flex items-center gap-2 text-xs text-white/80"
                    >
                      <motion.div 
                        className="w-6 h-6 rounded-full bg-purple-500/30 flex items-center justify-center text-[10px] font-bold"
                        animate={{ scale: stepProgress > (idx + 1) / 3 ? [1, 1.2, 1] : 1 }}
                      >
                        {idx + 1}
                      </motion.div>
                      <span>{step}</span>
                      {stepProgress > (idx + 1) / 3 && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            
            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* MLP 网络可视化 - 3D 风格 */}
                <div className="bg-black/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-400">MLP 多层感知机结构</span>
                    <motion.div 
                      className="ml-auto text-[8px] text-emerald-400"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      🧠 前向传播中
                    </motion.div>
                  </div>
                  <div className="flex justify-center items-center gap-6 py-6">
                    {/* 输入层 */}
                    <div className="text-center">
                      <div className="flex flex-col gap-2">
                        {[1, 2, 3, 4].map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-12 h-9 rounded-lg bg-emerald-500/30 border-2 border-emerald-500/60 flex items-center justify-center text-[10px] font-medium"
                            animate={{ 
                              opacity: [0.6, 1, 0.6],
                              scale: [1, 1.05, 1]
                            }}
                            transition={{ delay: i * 0.1, duration: 1.5, repeat: Infinity }}
                          >
                            x{i+1}
                          </motion.div>
                        ))}
                      </div>
                      <div className="text-[8px] text-muted-foreground mt-2 font-medium">输入层</div>
                      <div className="text-[7px] text-emerald-400/60">64维</div>
                    </div>
                    
                    <motion.div
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </motion.div>
                    
                    {/* 隐藏层 */}
                    <div className="text-center">
                      <div className="flex flex-col gap-2">
                        {[1, 2, 3].map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-12 h-9 rounded-lg bg-purple-500/30 border-2 border-purple-500/60 flex items-center justify-center text-[10px] font-medium"
                            animate={{ 
                              scale: [1, 1.08, 1],
                              boxShadow: [
                                "0 0 0px rgba(168,85,247,0)",
                                "0 0 15px rgba(168,85,247,0.5)",
                                "0 0 0px rgba(168,85,247,0)"
                              ]
                            }}
                            transition={{ delay: i * 0.15, duration: 1.2, repeat: Infinity }}
                          >
                            h{i+1}
                          </motion.div>
                        ))}
                      </div>
                      <div className="text-[8px] text-muted-foreground mt-2 font-medium">隐藏层</div>
                      <div className="text-[7px] text-purple-400/60">128维</div>
                    </div>
                    
                    <motion.div
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
                    >
                      <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </motion.div>
                    
                    {/* 输出层 */}
                    <div className="text-center">
                      <div className="flex flex-col gap-2">
                        {['📱', '💄', '🏠', '👗', '🍜'].map((icon, i) => (
                          <motion.div
                            key={i}
                            className="w-12 h-9 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-lg shadow-lg"
                            animate={{ 
                              y: [0, -4, 0],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ delay: i * 0.1, duration: 1.5, repeat: Infinity }}
                          >
                            {icon}
                          </motion.div>
                        ))}
                      </div>
                      <div className="text-[8px] text-muted-foreground mt-2 font-medium">输出层</div>
                      <div className="text-[7px] text-pink-400/60">5维 (Softmax)</div>
                    </div>
                  </div>
                  
                  {/* 网络连接线动画 */}
                  <div className="relative h-4">
                    <svg className="absolute inset-0 w-full">
                      {[...Array(4)].map((_, i) => (
                        <motion.line
                          key={i}
                          x1="28%" y1={20 + i * 15} x2="42%" y2="60%"
                          stroke="rgba(255,255,255,0.15)" strokeWidth="1"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                        />
                      ))}
                      {[...Array(3)].map((_, i) => (
                        <motion.line
                          key={i}
                          x1="58%" y1={25 + i * 18} x2="72%" y2="60%"
                          stroke="rgba(255,255,255,0.15)" strokeWidth="1"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1, delay: i * 0.15 }}
                        />
                      ))}
                    </svg>
                  </div>
                  
                  <div className="text-center text-[10px] text-emerald-400/80 mt-2">
                    🔗 全连接网络 · ReLU 激活函数 · Dropout 正则化
                  </div>
                </div>
                
                {/* 兴趣权重输出 - 最终结果 */}
                <div className="bg-black/40 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-400">Softmax 兴趣权重输出</span>
                    <motion.div 
                      className="ml-auto text-[8px] text-emerald-400"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    >
                      ✅ 推理完成
                    </motion.div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { tag: "数码", weight: stage === "cold" ? 0.35 : 0.52, color: "#3b82f6", icon: "📱", gradient: "from-blue-500 to-blue-600" },
                      { tag: "美妆", weight: stage === "cold" ? 0.28 : 0.48, color: "#ec4899", icon: "💄", gradient: "from-pink-500 to-pink-600" },
                      { tag: "家居", weight: stage === "cold" ? 0.15 : 0.32, color: "#10b981", icon: "🏠", gradient: "from-emerald-500 to-emerald-600" },
                      { tag: "穿搭", weight: stage === "cold" ? 0.12 : 0.28, color: "#f59e0b", icon: "👗", gradient: "from-amber-500 to-amber-600" },
                      { tag: "美食", weight: stage === "cold" ? 0.10 : 0.25, color: "#ef4444", icon: "🍜", gradient: "from-red-500 to-red-600" },
                    ].map((item, idx) => (
                      <motion.div 
                        key={item.tag} 
                        className="flex items-center gap-2"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <span className="text-base w-8">{item.icon}</span>
                        <span className="text-xs w-10" style={{ color: item.color }}>{item.tag}</span>
                        <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full bg-gradient-to-r ${item.gradient}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.weight * 100}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.1, type: "spring" }}
                          >
                            <motion.div
                              className="h-full w-full rounded-full"
                              animate={{ opacity: [0.6, 1, 0.6] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                          </motion.div>
                        </div>
                        <motion.span 
                          className="text-xs font-mono text-white/80 w-12"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 0.5, delay: idx * 0.1 }}
                        >
                          {(item.weight * 100).toFixed(0)}%
                        </motion.span>
                      </motion.div>
                    ))}
                  </div>
                  <motion.div 
                    className="text-center text-[10px] text-emerald-400/80 mt-3"
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    🎯 兴趣权重越高 = 推荐匹配度越高
                  </motion.div>
                </div>
                
                {/* 子步骤列表 */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-emerald-400 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    执行流程
                    <motion.div className="text-[8px] text-emerald-400" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity }}>
                      结果输出中...
                    </motion.div>
                  </div>
                  {current.subSteps.map((step, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.3 }}
                      className="flex items-center gap-2 text-xs text-white/80"
                    >
                      <motion.div 
                        className="w-6 h-6 rounded-full bg-emerald-500/30 flex items-center justify-center text-[10px] font-bold"
                        animate={{ scale: stepProgress > (idx + 1) / 3 ? [1, 1.2, 1] : 1 }}
                      >
                        {idx + 1}
                      </motion.div>
                      <span>{step}</span>
                      {stepProgress > (idx + 1) / 3 && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            
            {/* 性能指标 - 带边框特效 */}
            <div className="mt-5 pt-3 border-t border-white/10">
              <div className="grid grid-cols-3 gap-3 text-center">
                {Object.entries(current.metrics).map(([key, value], idx) => (
                  <motion.div 
                    key={key} 
                    className="bg-black/30 rounded-lg p-2 relative overflow-hidden"
                    whileHover={{ scale: 1.02 }}
                  >
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                    />
                    <div className="text-[8px] text-muted-foreground uppercase tracking-wider">{key}</div>
                    <motion.div 
                      className="text-sm font-mono text-white/90 font-bold"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.2 }}
                    >
                      {value}
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all z-10"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </motion.div>
  );
}

// ==================== 特征空间可视化组件 ====================
function FeatureSpaceVisualization({ 
  stage, 
  interactionCount, 
  isAnimating,
  onPointClick 
}: { 
  stage: "cold" | "warm";
  interactionCount: number;
  isAnimating: boolean;
  onPointClick?: (point: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [particleFlow, setParticleFlow] = useState<{ x: number; y: number; progress: number }[]>([]);
  
  const points = {
    cold: [
      { id: "p1", x: 0.35, y: 0.45, category: "数码", color: "#3b82f6", entropy: 0.85, uncertainty: 0.8 },
      { id: "p2", x: 0.5, y: 0.55, category: "数码", color: "#3b82f6", entropy: 0.75, uncertainty: 0.7 },
      { id: "p3", x: 0.6, y: 0.3, category: "美妆", color: "#ec4899", entropy: 0.82, uncertainty: 0.75 },
      { id: "p4", x: 0.25, y: 0.7, category: "美妆", color: "#ec4899", entropy: 0.78, uncertainty: 0.72 },
      { id: "p5", x: 0.7, y: 0.65, category: "家居", color: "#10b981", entropy: 0.8, uncertainty: 0.74 },
      { id: "p6", x: 0.45, y: 0.8, category: "穿搭", color: "#f59e0b", entropy: 0.83, uncertainty: 0.78 },
      { id: "p7", x: 0.55, y: 0.2, category: "美食", color: "#ef4444", entropy: 0.81, uncertainty: 0.76 },
      { id: "p8", x: 0.8, y: 0.5, category: "旅行", color: "#06b6d4", entropy: 0.79, uncertainty: 0.73 },
    ],
    warm: [
      { id: "p1", x: 0.28, y: 0.42, category: "数码", color: "#3b82f6", entropy: 0.25, uncertainty: 0.2 },
      { id: "p2", x: 0.48, y: 0.58, category: "数码", color: "#3b82f6", entropy: 0.22, uncertainty: 0.18 },
      { id: "p3", x: 0.65, y: 0.32, category: "美妆", color: "#ec4899", entropy: 0.28, uncertainty: 0.22 },
      { id: "p4", x: 0.22, y: 0.68, category: "美妆", color: "#ec4899", entropy: 0.26, uncertainty: 0.2 },
      { id: "p5", x: 0.72, y: 0.62, category: "家居", color: "#10b981", entropy: 0.3, uncertainty: 0.25 },
      { id: "p6", x: 0.42, y: 0.78, category: "穿搭", color: "#f59e0b", entropy: 0.32, uncertainty: 0.27 },
      { id: "p7", x: 0.58, y: 0.18, category: "美食", color: "#ef4444", entropy: 0.29, uncertainty: 0.24 },
      { id: "p8", x: 0.78, y: 0.48, category: "旅行", color: "#06b6d4", entropy: 0.27, uncertainty: 0.22 },
    ]
  };
  
  const currentPoints = points[stage];
  const margin = 50;
  const width = 500;
  const height = 400;
  
  useEffect(() => {
    if (isAnimating && interactionCount > 0) {
      const newParticles = [];
      for (let i = 0; i < 12; i++) {
        newParticles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          progress: 0
        });
      }
      setParticleFlow(newParticles);
      
      const interval = setInterval(() => {
        setParticleFlow(prev => prev.map(p => ({
          ...p,
          progress: p.progress + 0.04
        })).filter(p => p.progress < 1));
      }, 50);
      
      return () => clearInterval(interval);
    }
  }, [isAnimating, interactionCount]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    if (stage === "cold") {
      gradient.addColorStop(0, "rgba(59,130,246,0.08)");
      gradient.addColorStop(0.33, "rgba(236,72,153,0.08)");
      gradient.addColorStop(0.66, "rgba(16,185,129,0.08)");
      gradient.addColorStop(1, "rgba(245,158,11,0.08)");
    } else {
      gradient.addColorStop(0, "rgba(59,130,246,0.25)");
      gradient.addColorStop(0.33, "rgba(236,72,153,0.25)");
      gradient.addColorStop(0.66, "rgba(16,185,129,0.25)");
      gradient.addColorStop(1, "rgba(245,158,11,0.25)");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    currentPoints.forEach((point) => {
      const x = margin + point.x * (width - 2 * margin);
      const y = margin + point.y * (height - 2 * margin);
      const radius = 8 + (stage === "cold" ? point.entropy * 6 : 6 - point.entropy * 4);
      
      ctx.save();
      ctx.shadowBlur = stage === "cold" ? 8 : 12;
      ctx.shadowColor = point.color;
      
      if (stage === "cold" && point.uncertainty > 0.5) {
        ctx.beginPath();
        ctx.arc(x, y, radius * (1 + point.uncertainty), 0, 2 * Math.PI);
        ctx.fillStyle = `${point.color}30`;
        ctx.fill();
      }
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = point.color;
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.4, 0, 2 * Math.PI);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      
      ctx.font = "bold 10px Inter";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(point.category, x, y - radius - 5);
      
      ctx.restore();
    });
    
    if (isAnimating) {
      particleFlow.forEach(particle => {
        const x = margin + particle.progress * (width - 2 * margin);
        const y = margin + 0.5 * (height - 2 * margin) + Math.sin(particle.progress * Math.PI * 4) * 30;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = `rgba(255, 215, 0, ${1 - particle.progress})`;
        ctx.fill();
        
        for (let i = 1; i <= 3; i++) {
          ctx.beginPath();
          ctx.arc(x - i * 5, y, 3 - i, 0, 2 * Math.PI);
          ctx.fillStyle = `rgba(255, 215, 0, ${0.3 - i * 0.1})`;
          ctx.fill();
        }
      });
    }
    
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.textAlign = "center";
    ctx.fillText("📊 MAML + CLIP 特征空间演化", width / 2, 18);
    
    ctx.font = "8px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText("🔵 数码", 10, height - 10);
    ctx.fillText("💗 美妆", 80, height - 10);
    ctx.fillText("🟢 家居", 150, height - 10);
    ctx.fillText("🟡 穿搭", 220, height - 10);
    ctx.fillText("🔴 美食", 290, height - 10);
    ctx.fillText("🔷 旅行", 360, height - 10);
  }, [stage, hoveredPoint, isAnimating, particleFlow, interactionCount]);
  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    
    for (const point of currentPoints) {
      const x = margin + point.x * (width - 2 * margin);
      const y = margin + point.y * (height - 2 * margin);
      const dx = mouseX - x;
      const dy = mouseY - y;
      if (Math.hypot(dx, dy) <= 15) {
        setHoveredPoint(point.id);
        onPointClick?.(point.category);
        return;
      }
    }
    setHoveredPoint(null);
  };
  
  return (
    <canvas 
      ref={canvasRef}
      className="w-full rounded-xl cursor-pointer"
      style={{ width: "100%", maxWidth: 500, height: 400 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredPoint(null)}
    />
  );
}

// ==================== CLIP 语义射线动画组件 ====================
function CLIPSemanticRays({ active, stage, interactionCount }: { active: boolean; stage: "cold" | "warm"; interactionCount: number }) {
  const [rayStrength, setRayStrength] = useState(0);
  
  useEffect(() => {
    if (active) {
      const interval = setInterval(() => {
        setRayStrength(prev => (prev + 0.05) % 1);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [active]);
  
  const texts = [
    { label: "数码测评", x: 10, y: 30, color: "#3b82f6", targetX: 200, targetY: 150 },
    { label: "美妆护肤", x: 10, y: 60, color: "#ec4899", targetX: 350, targetY: 120 },
    { label: "家居好物", x: 10, y: 90, color: "#10b981", targetX: 250, targetY: 280 },
    { label: "穿搭时尚", x: 10, y: 120, color: "#f59e0b", targetX: 400, targetY: 250 },
    { label: "美食探店", x: 10, y: 150, color: "#ef4444", targetX: 150, targetY: 320 },
  ];
  
  const intensity = stage === "warm" ? 1 : (interactionCount / 3) * 0.8;
  
  if (!active && stage !== "warm") return null;
  
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {texts.map((text, idx) => {
        const progress = (rayStrength + idx * 0.1) % 1;
        const currentX = text.x + (text.targetX - text.x) * progress;
        const currentY = text.y + (text.targetY - text.y) * progress;
        
        return (
          <g key={idx}>
            <line
              x1={text.x}
              y1={text.y}
              x2={text.targetX}
              y2={text.targetY}
              stroke={`${text.color}40`}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <circle
              cx={currentX}
              cy={currentY}
              r="4"
              fill={text.color}
              opacity={0.7}
              filter="url(#glow)"
            >
              <animate
                attributeName="opacity"
                values="0.3;1;0.3"
                dur="1s"
                repeatCount="indefinite"
              />
            </circle>
            <rect
              x={text.x - 25}
              y={text.y - 10}
              width="50"
              height="18"
              rx="9"
              fill={`${text.color}30`}
              stroke={text.color}
              strokeWidth="1"
            />
            <text
              x={text.x}
              y={text.y + 3}
              fill="white"
              fontSize="8"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {text.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ==================== 决策边界动画组件 ====================
function DecisionBoundaryAnimation({ stage, isAnimating }: { stage: "cold" | "warm"; isAnimating: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    if (isAnimating) {
      const interval = setInterval(() => {
        setProgress(prev => (prev + 0.02) % 1);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isAnimating]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const width = 200;
    const height = 150;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    
    const boundaryPoints = [];
    for (let i = 0; i <= width; i += 10) {
      let y;
      if (stage === "cold") {
        const noise = Math.sin(i * 0.05) * 20 + Math.cos(i * 0.1) * 10;
        y = height / 2 + noise * (1 - progress);
      } else {
        y = height / 2 + Math.sin(i * 0.02) * 5;
      }
      boundaryPoints.push({ x: i, y });
    }
    
    ctx.beginPath();
    ctx.moveTo(boundaryPoints[0].x, boundaryPoints[0].y);
    for (let i = 1; i < boundaryPoints.length; i++) {
      ctx.lineTo(boundaryPoints[i].x, boundaryPoints[i].y);
    }
    ctx.strokeStyle = stage === "cold" ? "#f59e0b" : "#10b981";
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(boundaryPoints[0].x, 0);
    for (let i = 0; i < boundaryPoints.length; i++) {
      ctx.lineTo(boundaryPoints[i].x, boundaryPoints[i].y);
    }
    ctx.lineTo(boundaryPoints[boundaryPoints.length - 1].x, 0);
    ctx.fillStyle = stage === "cold" ? "rgba(245,158,11,0.1)" : "rgba(16,185,129,0.15)";
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(boundaryPoints[0].x, height);
    for (let i = 0; i < boundaryPoints.length; i++) {
      ctx.lineTo(boundaryPoints[i].x, boundaryPoints[i].y);
    }
    ctx.lineTo(boundaryPoints[boundaryPoints.length - 1].x, height);
    ctx.fillStyle = stage === "cold" ? "rgba(59,130,246,0.1)" : "rgba(59,130,246,0.15)";
    ctx.fill();
    
    ctx.font = "bold 8px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.textAlign = "center";
    ctx.fillText(stage === "cold" ? "⚠️ 锯齿边界（高熵）" : "✅ 平滑边界（低熵）", width / 2, 12);
  }, [stage, isAnimating, progress]);
  
  return <canvas ref={canvasRef} className="rounded-lg" width={200} height={150} />;
}

// ==================== 主组件 ====================
export function ColdStartDemoCard({ onInteraction }: ColdStartDemoCardProps) {
  const [stage, setStage] = useState<"cold" | "warm">("cold");
  const [animation, setAnimation] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showFeatureSpace, setShowFeatureSpace] = useState(true);
  const [selectedPoint, setSelectedPoint] = useState<string | null>(null);
  const [gradientStep, setGradientStep] = useState(0);
  const [mamlProgress, setMamlProgress] = useState(0);
  const [showAlgorithmDemo, setShowAlgorithmDemo] = useState(false);
  
  // 冷启动推荐
  const coldStartRecs: ColdStartRec[] = [
    { id: 1, title: "新手必看：如何开始你的种草之旅", reason: "MAML 元学习 · 从 8 个领域迁移先验知识", score: 58, tags: ["新手", "入门"], category: "引导", icon: "🌱" },
    { id: 2, title: "热门话题：近期大家都在讨论什么", reason: "CLIP 跨模态对齐 · 视觉语义匹配热门内容", score: 62, tags: ["热门", "趋势"], category: "热点", icon: "🔥" },
    { id: 3, title: "兴趣探索：你可能喜欢的内容方向", reason: "多样性探索策略 · 避免冷启动信息茧房", score: 55, tags: ["探索", "推荐"], category: "探索", icon: "🧭" },
  ];
  
  // 暖启动推荐
  const warmStartRecs: ColdStartRec[] = [
    { id: 4, title: "iPhone 15 Pro 深度测评：值得买吗？", reason: "DIEN 兴趣演化层 · 数码兴趣匹配度 +32%", score: 89, tags: ["数码", "测评"], category: "数码", icon: "📱" },
    { id: 5, title: "秋冬美妆新品合集｜我的私藏好物", reason: "AUGRU 门控机制 · 美妆权重 +28%", score: 85, tags: ["美妆", "护肤"], category: "美妆", icon: "💄" },
    { id: 6, title: "极简家居好物分享｜提升幸福感", reason: "LightGCN 协同过滤 · 相似用户偏好", score: 78, tags: ["家居", "生活"], category: "家居", icon: "🏠" },
  ];
  
  const currentRecs = stage === "cold" ? coldStartRecs : warmStartRecs;
  const aucCold = 0.58;
  const aucWarm = 0.72;
  const currentAuc = stage === "cold" ? aucCold : aucWarm;
  const improvement = ((aucWarm - aucCold) * 100).toFixed(0);
  const progressPercent = Math.min(100, (interactionCount / 3) * 100);
  
  // MAML 梯度步进动画
  useEffect(() => {
    if (isSimulating) {
      const interval = setInterval(() => {
        setGradientStep(prev => (prev + 1) % 8);
        setMamlProgress(prev => Math.min(1, prev + 0.125));
      }, 150);
      return () => clearInterval(interval);
    } else if (stage === "warm") {
      setMamlProgress(1);
    }
  }, [isSimulating, stage]);
  
  // 模拟交互
  const handleSimulateInteraction = useCallback(() => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    setAnimation(true);
    
    setTimeout(() => {
      const newCount = interactionCount + 1;
      setInteractionCount(newCount);
      
      if (stage === "cold" && newCount >= 3) {
        setShowCelebration(true);
        setTimeout(() => {
          setStage("warm");
          setShowCelebration(false);
        }, 1500);
      }
      
      setAnimation(false);
      setIsSimulating(false);
      onInteraction?.();
    }, 1200);
  }, [isSimulating, interactionCount, stage, onInteraction]);
  
  // 重置
  const handleReset = useCallback(() => {
    setStage("cold");
    setInteractionCount(0);
    setShowCelebration(false);
    setSelectedPoint(null);
    setMamlProgress(0);
    setGradientStep(0);
    setAnimation(true);
    setTimeout(() => setAnimation(false), 500);
  }, []);
  
  // 直接切换模式
  const handleDirectSwitch = useCallback((newStage: "cold" | "warm") => {
    if (newStage === stage) return;
    setStage(newStage);
    setAnimation(true);
    setTimeout(() => setAnimation(false), 500);
  }, [stage]);
  
  // 特征点点击
  const handlePointClick = useCallback((category: string) => {
    setSelectedPoint(category);
    setTimeout(() => setSelectedPoint(null), 2000);
  }, []);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-pink-900/50 rounded-2xl border-2 border-purple-500/40 shadow-2xl shadow-purple-500/20"
    >
      {/* 装饰背景 */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      
      {/* DIEN 算法演示弹层 */}
      <DIENAlgorithmDemo 
        isActive={showAlgorithmDemo}
        stage={stage}
        onClose={() => setShowAlgorithmDemo(false)}
      />
      
      <div className="relative p-6">
        {/* 标题区 */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30"
              animate={{ rotate: animation ? [0, 360] : 0 }}
              transition={{ duration: 1 }}
            >
              <Brain className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h3 className="font-bold text-xl bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                MAML + CLIP 冷启动演示
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full animate-pulse">元学习 · 快速适应</span>
                <span className="text-[10px] text-pink-300 bg-pink-500/20 px-2 py-0.5 rounded-full">CLIP · 跨模态对齐</span>
                <span className="text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full">MAML 内循环</span>
              </div>
            </div>
          </div>
          
          {/* 按钮组 */}
          <div className="flex gap-2">
            <motion.button
              onClick={() => setShowAlgorithmDemo(true)}
              className="px-4 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg flex items-center gap-1.5"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Play className="w-3 h-3" />
              DIEN 算法演示
            </motion.button>
            
            <div className="flex gap-2 bg-black/30 rounded-full p-1">
              <button
                onClick={() => handleDirectSwitch("cold")}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                  stage === "cold" ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' : 'text-muted-foreground hover:text-purple-300'
                }`}
              >
                <span>🧊</span> 冷启动
              </button>
              <button
                onClick={() => handleDirectSwitch("warm")}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                  stage === "warm" ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' : 'text-muted-foreground hover:text-purple-300'
                }`}
              >
                <span>🔥</span> 暖启动
              </button>
            </div>
          </div>
        </div>

        {/* 核心指标 */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <motion.div className="bg-white/5 rounded-xl p-2.5 text-center" whileHover={{ scale: 1.02, y: -2 }}>
            <Users className="w-4 h-4 text-purple-400 mx-auto mb-1" />
            <div className="text-xs text-muted-foreground">先验领域</div>
            <div className="text-lg font-bold text-purple-300">8个</div>
          </motion.div>
          <motion.div className="bg-white/5 rounded-xl p-2.5 text-center" whileHover={{ scale: 1.02, y: -2 }}>
            <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1 animate-pulse" />
            <div className="text-xs text-muted-foreground">快速适应</div>
            <div className="text-lg font-bold text-amber-400">3~5次</div>
          </motion.div>
          <motion.div className="bg-white/5 rounded-xl p-2.5 text-center" whileHover={{ scale: 1.02, y: -2 }}>
            <TrendingUp className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <div className="text-xs text-muted-foreground">AUC提升</div>
            <div className="text-lg font-bold text-emerald-400">+24%</div>
          </motion.div>
        </div>

        {/* 双栏布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-5">
          {/* 左侧：特征空间 */}
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-medium">MAML + CLIP 特征空间演化</span>
              </div>
              <button onClick={() => setShowFeatureSpace(!showFeatureSpace)} className="text-[9px] text-purple-400 hover:text-purple-300">
                {showFeatureSpace ? "收起" : "展开"}
              </button>
            </div>
            
            {showFeatureSpace && (
              <motion.div className="relative" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <FeatureSpaceVisualization 
                  stage={stage} 
                  interactionCount={interactionCount}
                  isAnimating={animation || isSimulating}
                  onPointClick={handlePointClick}
                />
                <CLIPSemanticRays active={isSimulating || stage === "warm"} stage={stage} interactionCount={interactionCount} />
                
                {selectedPoint && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black/70 backdrop-blur-sm rounded-full px-3 py-1 text-[10px] text-purple-300"
                  >
                    ✨ 点击了「{selectedPoint}」兴趣簇
                  </motion.div>
                )}
                
                {isSimulating && (
                  <div className="absolute bottom-2 right-2 bg-black/50 rounded-lg px-2 py-1">
                    <div className="flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
                      <span className="text-[8px] text-amber-400">MAML 内循环中...</span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
          
          {/* 右侧：推荐列表 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-medium">
                {stage === "cold" ? "冷启动推荐 (MAML + CLIP 先验)" : "暖启动推荐 (DIEN + 个性化)"}
              </span>
            </div>
            
            <motion.div animate={animation ? { scale: 0.98, opacity: 0.7 } : { scale: 1, opacity: 1 }} className="space-y-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={stage}
                  initial={{ opacity: 0, x: stage === "cold" ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stage === "cold" ? 20 : -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3"
                >
                  {currentRecs.map((rec, idx) => (
                    <motion.div
                      key={rec.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className="group relative bg-gradient-to-r from-white/5 to-white/0 hover:from-white/10 rounded-xl p-3 transition-all duration-300 cursor-pointer border border-purple-500/20 hover:border-purple-500/40"
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-2xl">{rec.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="font-medium text-sm group-hover:text-purple-300 transition-colors">{rec.title}</div>
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{rec.category}</span>
                          </div>
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {rec.tags.map(tag => (
                              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/30 text-purple-300/80">#{tag}</span>
                            ))}
                          </div>
                          <p className="text-[10px] text-purple-300/70 mt-1">{rec.reason}</p>
                        </div>
                        <div className="text-right">
                          <div className={`text-xl font-bold ${
                            rec.score >= 80 ? 'text-emerald-400' : rec.score >= 70 ? 'text-amber-400' : 'text-purple-400'
                          }`}>
                            {rec.score}%
                          </div>
                          <div className="text-[9px] text-muted-foreground">匹配度</div>
                        </div>
                      </div>
                      <div className="mt-2 h-1 bg-purple-500/20 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${rec.score}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.1 }}
                          className={`h-full rounded-full ${
                            rec.score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
                            rec.score >= 70 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                            'bg-gradient-to-r from-purple-500 to-pink-500'
                          }`}
                        />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        {/* 决策边界对比 + AUC 评估 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <GitBranch className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] font-medium">决策边界演化</span>
            </div>
            <DecisionBoundaryAnimation stage={stage} isAnimating={isSimulating} />
            <div className="text-center text-[8px] text-muted-foreground mt-2">
              {stage === "cold" ? "⚠️ 锯齿边界（高熵，不稳定）" : "✅ 平滑边界（低熵，稳定）"}
            </div>
          </div>
          
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[10px] font-medium">DIEN AUC 评估</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className={`font-mono text-sm ${stage === "cold" ? "text-amber-400" : "text-muted-foreground"}`}>{aucCold.toFixed(2)}</span>
              <ArrowRight className="w-3 h-3 text-purple-400" />
              <span className={`font-mono text-sm font-bold ${stage === "warm" ? "text-emerald-400" : "text-muted-foreground"}`}>{aucWarm.toFixed(2)}</span>
            </div>
            <div className="relative h-2 bg-purple-500/20 rounded-full overflow-hidden">
              <motion.div animate={{ width: `${currentAuc * 100}%` }} className={`h-full rounded-full ${stage === "cold" ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-green-500'}`} />
              {stage === "warm" && (
                <motion.div initial={{ left: "58%" }} animate={{ left: "72%" }} className="absolute top-1/2 -translate-y-1/2 w-2.5 h-4 bg-white rounded-sm shadow-lg" />
              )}
            </div>
            <div className="text-[9px] text-emerald-400 mt-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>MAML 快速适应: AUC +{improvement}%</span>
            </div>
          </div>
          
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] font-medium">Shannon 熵值</span>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{stage === "cold" ? "0.85" : "0.28"}</div>
              <div className="text-[8px] text-muted-foreground">/ 1.79</div>
              <div className="h-1.5 bg-blue-500/20 rounded-full mt-2 overflow-hidden">
                <motion.div animate={{ width: stage === "cold" ? "47%" : "16%" }} className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
              </div>
              <div className="text-[8px] text-muted-foreground mt-2">{stage === "cold" ? "📊 高不确定性" : "🎯 低不确定性，高置信度"}</div>
            </div>
          </div>
        </div>

        {/* 交互模拟器 */}
        <div className="p-4 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-xl border border-purple-500/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-sm font-medium">模拟用户交互（MAML 内循环）</span>
            </div>
            <span className="text-xs text-purple-400">交互次数: {interactionCount} / 3</span>
          </div>
          
          {isSimulating && (
            <div className="mb-3">
              <div className="flex justify-between text-[8px] text-muted-foreground mb-1">
                <span>MAML 内循环步数</span>
                <span>{Math.floor(mamlProgress * 8)}/8</span>
              </div>
              <div className="flex gap-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className={`flex-1 h-1.5 rounded-full transition-all ${
                      i <= Math.floor(mamlProgress * 8) ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-purple-500/20'
                    }`}
                    animate={i === gradientStep && isSimulating ? { scaleY: [1, 2, 1] } : {}}
                  />
                ))}
              </div>
            </div>
          )}
          
          <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden mb-4">
            <motion.div animate={{ width: `${progressPercent}%` }} className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
          </div>

          <div className="flex gap-3">
            <motion.button
              onClick={handleSimulateInteraction}
              disabled={isSimulating || (stage === "warm" && interactionCount >= 3)}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isSimulating ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}><Loader2 className="w-4 h-4" /></motion.div>
                  MAML 梯度下降中...
                </>
              ) : stage === "cold" ? (
                <><Zap className="w-4 h-4" />模拟点击 + MAML 内循环</>
              ) : (
                <><RefreshCw className="w-4 h-4" />重置演示</>
              )}
            </motion.button>
            
            {stage === "warm" && interactionCount >= 3 && (
              <motion.button onClick={handleReset} className="px-4 py-2.5 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <RefreshCw className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </div>

        {/* 庆祝动画 */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotateX: -90 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateX: 90 }}
              transition={{ type: "spring", damping: 15 }}
              className="absolute inset-0 flex items-center justify-center bg-black/90 backdrop-blur-xl rounded-2xl z-20"
            >
              <div className="text-center">
                <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} className="text-7xl mb-4">🎉🏆🎉</motion.div>
                <div className="text-2xl font-bold bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 bg-clip-text text-transparent mb-2">MAML 快速适应完成！</div>
                <div className="text-sm text-purple-300 mb-1">AUC 从 0.58 → 0.72 (+24%)</div>
                <div className="text-xs text-emerald-400">特征空间已收敛 | 决策边界平滑 | 推荐准确率显著提升</div>
                <motion.div className="mt-4 flex justify-center gap-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <div className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px]">✨ CLIP 语义锁定完成</div>
                  <div className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-[10px]">⚡ MAML 内循环收敛</div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部技术说明 */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-[9px] text-muted-foreground/70">
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" /><span>MAML: 从 8 个领域迁移先验知识</span></div>
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" style={{ animationDelay: "0.2s" }} /><span>CLIP: 视觉-文本跨模态对齐</span></div>
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: "0.4s" }} /><span>3~5 次交互内完成快速适应</span></div>
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: "0.6s" }} /><span>AUC +24% | 推荐准确率提升</span></div>
        </div>

        {/* 荣誉标识 */}
        <div className="mt-3 flex justify-center gap-3">
          <div className="flex items-center gap-2 text-[10px] bg-gradient-to-r from-amber-500/10 to-yellow-500/10 px-3 py-1 rounded-full">
            <Medal className="w-3 h-3 text-amber-400" />
            <span className="text-amber-300">国家一等奖 · 算法创新项目</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-3 py-1 rounded-full">
            <Cpu className="w-3 h-3 text-purple-400" />
            <span className="text-purple-300">MAML + CLIP + DIEN 联合优化</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}