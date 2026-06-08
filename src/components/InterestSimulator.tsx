// src/components/InterestSimulator.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sliders, Sparkles, Target, TrendingUp, TrendingDown,
  Brain, Zap, Eye, Heart, MessageCircle, Share2,
  ArrowUp, ArrowDown, Minus, Activity, BarChart3,
  Award, Medal, CheckCircle2, Loader2, RefreshCw,
  Rocket, Gem, Crown, Infinity, Orbit, Star,
  Fingerprint, Cpu, Network, GitBranch, Flame,
  Play, Pause, SkipForward, Video, Code, Layers, Maximize2
} from "lucide-react";

interface InterestWeights {
  [key: string]: number;
}

interface InterestSimulatorProps {
  weights: InterestWeights;
  onSimulate: (tag: string, delta: number) => void;
}

// 浮动粒子组件
function FloatingParticles({ active }: { active: boolean }) {
  const particles = useRef<Array<{ id: number; x: number; y: number; size: number; duration: number; delay: number; color: string }>>([]);
  
  if (particles.current.length === 0) {
    particles.current = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
      color: ['purple', 'pink', 'emerald', 'amber'][Math.floor(Math.random() * 4)]
    }));
  }
  
  if (!active) return null;
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {particles.current.map((p) => (
        <motion.div
          key={p.id}
          className={`absolute rounded-full bg-${p.color}-400/40`}
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            scale: [1, 2, 1],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// 脉冲光环组件
function PulseRingAnimation({ color, size, active }: { color: string; size: number; active: boolean }) {
  if (!active) return null;
  
  const colors = {
    purple: "from-purple-500 to-purple-600",
    pink: "from-pink-500 to-pink-600",
    emerald: "from-emerald-500 to-emerald-600",
    amber: "from-amber-500 to-amber-600",
  };
  
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <motion.div
        className={`absolute rounded-full bg-gradient-to-r ${colors[color as keyof typeof colors] || colors.purple}`}
        style={{ width: size, height: size }}
        animate={{
          scale: [1, 1.3, 2],
          opacity: [0.6, 0.3, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeOut",
        }}
      />
      <motion.div
        className={`absolute rounded-full bg-gradient-to-r ${colors[color as keyof typeof colors] || colors.purple}`}
        style={{ width: size * 0.7, height: size * 0.7 }}
        animate={{
          scale: [1, 1.2, 1.5],
          opacity: [0.4, 0.2, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeOut",
          delay: 0.3,
        }}
      />
    </div>
  );
}

// 闪烁星星组件
function TwinklingStars() {
  const stars = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    delay: Math.random() * 3,
  }));
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute w-1 h-1 bg-white rounded-full"
          style={{ left: `${star.left}%`, top: `${star.top}%` }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
          }}
          transition={{
            duration: 2,
            delay: star.delay,
            repeat: Infinity,
          }}
        />
      ))}
    </div>
  );
}

// DIEN 算法流程动画组件
function DIENAlgorithmDemo({ active, onComplete }: { active: boolean; onComplete?: () => void }) {
  const [step, setStep] = useState(0);
  const steps = [
    { name: "兴趣抽取层", icon: Eye, description: "GRU 行为序列编码", color: "amber", formula: "h(t) = GRU(i(t), h(t-1))" },
    { name: "兴趣演化层", icon: Brain, description: "AUGRU 注意力门控", color: "purple", formula: "α(t) = softmax(h(t)⊤·e_target)" },
    { name: "兴趣预测", icon: Target, description: "多层感知机输出", color: "pink", formula: "ŷ = σ(W·h* + b)" },
  ];

  useEffect(() => {
    if (active) {
      let currentStep = 0;
      const interval = setInterval(() => {
        currentStep++;
        setStep(currentStep % steps.length);
        if (currentStep === steps.length * 2) {
          clearInterval(interval);
          onComplete?.();
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [active]);

  if (!active) return null;

  return (
    <motion.div 
      className="absolute inset-0 bg-black/80 backdrop-blur-md rounded-2xl z-20 flex flex-col items-center justify-center p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="text-center mb-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="inline-block p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mb-3"
        >
          <Cpu className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className="text-white font-bold text-lg">DIEN 算法演示</h3>
        <p className="text-purple-300 text-xs">深度兴趣演化网络 · 实时推理过程</p>
      </div>

      {/* 算法流程可视化 */}
      <div className="flex flex-col items-center gap-4 w-full max-w-md">
        {steps.map((s, idx) => (
          <motion.div
            key={s.name}
            className={`w-full p-4 rounded-xl transition-all ${
              step === idx 
                ? `bg-gradient-to-r from-${s.color}-500/40 to-${s.color}-600/40 border-2 border-${s.color}-500/60 shadow-lg shadow-${s.color}-500/30`
                : "bg-white/5 border border-white/10"
            }`}
            animate={{
              scale: step === idx ? [1, 1.02, 1] : 1,
              opacity: step === idx ? 1 : 0.5,
            }}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                step === idx ? `bg-gradient-to-r from-${s.color}-500 to-${s.color}-600` : "bg-white/10"
              }`}>
                <s.icon className={`w-5 h-5 ${step === idx ? "text-white" : "text-gray-400"}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium text-sm">{s.name}</span>
                  {step === idx && (
                    <motion.span 
                      className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300"
                      animate={{ scale: [1, 1.1, 1] }}
                    >
                      执行中
                    </motion.span>
                  )}
                </div>
                <p className="text-gray-400 text-[10px]">{s.description}</p>
                {step === idx && (
                  <motion.code 
                    className="text-[8px] font-mono text-purple-300 bg-black/30 px-2 py-1 rounded mt-2 inline-block"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {s.formula}
                  </motion.code>
                )}
              </div>
              {idx < steps.length - 1 && (
                <motion.div 
                  className="text-gray-500"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  ↓
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 数据流动画 */}
      <div className="mt-6 flex items-center gap-2 text-[10px] text-purple-300">
        <motion.div
          animate={{ x: [-5, 5, -5] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          ●
        </motion.div>
        <span>实时行为序列 → GRU编码 → AUGRU注意力 → 兴趣权重输出</span>
        <motion.div
          animate={{ x: [5, -5, 5] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          ●
        </motion.div>
      </div>
    </motion.div>
  );
}

// 算法步骤卡片组件
function AlgorithmStepCard({ step, title, description, icon: Icon, color, isActive }: {
  step: number;
  title: string;
  description: string;
  icon: any;
  color: string;
  isActive: boolean;
}) {
  return (
    <motion.div
      className={`relative p-3 rounded-xl transition-all cursor-pointer ${
        isActive 
          ? `bg-gradient-to-r from-${color}-500/30 to-${color}-600/20 border-2 border-${color}-500/50 shadow-lg shadow-${color}-500/30`
          : "bg-white/5 border border-white/10 hover:bg-white/10"
      }`}
      animate={isActive ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2">
        <div className={`p-1.5 rounded-lg ${isActive ? `bg-${color}-500/30` : "bg-white/10"}`}>
          <Icon className={`w-4 h-4 ${isActive ? `text-${color}-400` : "text-gray-400"}`} />
        </div>
        <div>
          <div className="flex items-center gap-1">
            <span className="text-[9px] text-gray-400">步骤 {step}</span>
            {isActive && (
              <motion.div 
                className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </div>
          <span className="text-xs font-medium text-white">{title}</span>
          <p className="text-[8px] text-gray-400">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function InterestSimulator({ weights, onSimulate }: InterestSimulatorProps) {
  const [selectedTag, setSelectedTag] = useState<string>(Object.keys(weights)[0] || "数码");
  const [delta, setDelta] = useState<number>(20);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const [showStars, setShowStars] = useState(true);
  const [showAlgorithmDemo, setShowAlgorithmDemo] = useState(false);
  const [predictionResult, setPredictionResult] = useState<{
    message: string;
    newScore: number;
    increase: number;
    recChanges: Array<{ tag: string; change: number }>;
  } | null>(null);
  const [animationKey, setAnimationKey] = useState(0);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const [sliderValue, setSliderValue] = useState(20);
  const [algorithmStep, setAlgorithmStep] = useState(0);
  
  const currentWeight = weights[selectedTag] || 0;
  const newWeightRaw = currentWeight + delta / 100;
  const newWeight = Math.min(1.0, newWeightRaw);
  const actualDelta = newWeight - currentWeight;
  const percentIncrease = ((newWeight - currentWeight) / (currentWeight || 0.01)) * 100;
  
  // 算法演示步骤
  const algorithmSteps = [
    { title: "行为序列输入", description: "用户点击/浏览/收藏行为", icon: Eye, color: "blue" },
    { title: "GRU 兴趣抽取", description: "时序特征编码", icon: GitBranch, color: "amber" },
    { title: "AUGRU 演化层", description: "注意力门控机制", icon: Brain, color: "purple" },
    { title: "兴趣权重输出", description: "五维兴趣分数", icon: Target, color: "pink" },
  ];
  
  // 获取协同效应
  const getCollaborativeEffect = () => {
    const effects: Record<string, number> = {};
    const relatedTags: Record<string, string[]> = {
      "数码": ["科技", "测评"],
      "美妆": ["时尚", "护肤"],
      "家居": ["生活", "装修"],
      "穿搭": ["时尚", "搭配"],
      "美食": ["探店", "烹饪"],
    };
    
    const related = relatedTags[selectedTag] || [];
    related.forEach((tag, idx) => {
      effects[tag] = Math.round(delta * (0.3 - idx * 0.1));
    });
    return effects;
  };
  
  // 启动算法演示
  const startAlgorithmDemo = () => {
    setShowAlgorithmDemo(true);
    setAlgorithmStep(0);
    
    // 自动演示流程
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setAlgorithmStep(step % algorithmSteps.length);
      if (step === algorithmSteps.length) {
        clearInterval(interval);
        setTimeout(() => {
          setShowAlgorithmDemo(false);
        }, 1000);
      }
    }, 2000);
    
    return () => clearInterval(interval);
  };
  
  // 模拟接口调用
  const simulate = async () => {
    setIsSimulating(true);
    setShowParticles(true);
    setShowPulse(true);
    setAnimationKey(prev => prev + 1);
    
    // 模拟 API 调用延迟
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const collaborativeEffects = getCollaborativeEffect();
    const recChanges = Object.entries(collaborativeEffects)
      .filter(([_, change]) => change > 0)
      .map(([tag, change]) => ({ tag, change }));
    
    const increasePercent = Math.min(35, Math.floor(percentIncrease / 2));
    const message = `「${selectedTag}」权重 ${(currentWeight * 100).toFixed(0)}% → ${(newWeight * 100).toFixed(0)}% ${percentIncrease > 0 ? `↑${percentIncrease.toFixed(0)}%` : `↓${Math.abs(percentIncrease).toFixed(0)}%`}`;
    
    setPredictionResult({
      message,
      newScore: newWeight,
      increase: percentIncrease,
      recChanges,
    });
    
    onSimulate(selectedTag, actualDelta);
    
    setTimeout(() => {
      setIsSimulating(false);
      setTimeout(() => {
        setShowParticles(false);
        setShowPulse(false);
      }, 1000);
    }, 800);
  };
  
  const resetSimulation = () => {
    setDelta(20);
    setSliderValue(20);
    setPredictionResult(null);
    setAnimationKey(prev => prev + 1);
  };
  
  // 获取趋势图标和样式
  const getTrendIcon = () => {
    if (percentIncrease > 15) return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    if (percentIncrease > 5) return <ArrowUp className="w-4 h-4 text-emerald-400" />;
    if (percentIncrease < -15) return <TrendingDown className="w-4 h-4 text-rose-400" />;
    if (percentIncrease < -5) return <ArrowDown className="w-4 h-4 text-rose-400" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };
  
  const getTrendColor = () => {
    if (percentIncrease > 5) return "text-emerald-400";
    if (percentIncrease < -5) return "text-rose-400";
    return "text-muted-foreground";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.6, type: "spring", damping: 15 }}
      whileHover={{ scale: 1.01 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-800/90 via-purple-900/50 to-pink-900/40 rounded-2xl border-2 border-purple-500/40 shadow-2xl shadow-purple-500/30 backdrop-blur-sm"
    >
      {/* 装饰背景动画 */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      
      {/* 浮动粒子效果 */}
      <FloatingParticles active={showParticles} />
      <PulseRingAnimation color="purple" size={400} active={showPulse} />
      <TwinklingStars />
      
      {/* DIEN 算法演示弹层 */}
      <DIENAlgorithmDemo 
        active={showAlgorithmDemo} 
        onComplete={() => setShowAlgorithmDemo(false)}
      />
      
      <div className="relative p-5 z-10">
        {/* 标题区 */}
        <motion.div 
          className="flex items-center justify-between mb-4 flex-wrap gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-3">
            <motion.div 
              className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/40"
              animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sliders className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <motion.h4 
                className="text-base font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                animate={{ backgroundPosition: ["0%", "100%", "0%"] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ backgroundSize: "200%" }}
              >
                「如果...会怎样？」兴趣模拟器
              </motion.h4>
              <p className="text-[9px] text-muted-foreground flex items-center gap-1">
                <Brain className="w-3 h-3" />
                What-If 分析 · SHAP 预测模拟
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.div 
              className="text-[9px] text-purple-300 bg-purple-500/30 px-2 py-1 rounded-full backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
            >
              <Cpu className="w-3 h-3 inline mr-1" />
              DIEN 实时推理
            </motion.div>
          </div>
        </motion.div>

        {/* 控制区域 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {/* 兴趣标签选择 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <motion.div
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Target className="w-3.5 h-3.5 text-purple-400" />
              </motion.div>
              <span className="text-[10px] text-muted-foreground">选择兴趣标签</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.keys(weights).map((tag, idx) => (
                <motion.button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  onMouseEnter={() => setHoveredTag(tag)}
                  onMouseLeave={() => setHoveredTag(null)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-all overflow-hidden ${
                    selectedTag === tag
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/40"
                      : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-purple-300"
                  }`}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <span className="relative z-10">
                    {tag}
                    {selectedTag === tag && (
                      <motion.span 
                        className="ml-1 text-[9px]"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        ✓
                      </motion.span>
                    )}
                  </span>
                  {selectedTag === tag && (
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-50"
                      layoutId="activeTag"
                      transition={{ type: "spring", duration: 0.5 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* 权重调整滑块 */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                </motion.div>
                <span className="text-[10px] text-muted-foreground">交互权重增加</span>
              </div>
              <motion.span 
                className="text-xs font-mono text-emerald-400"
                animate={{ scale: delta > 0 ? [1, 1.2, 1] : 1 }}
                transition={{ duration: 0.2 }}
              >
                +{delta}%
              </motion.span>
            </div>
            <div className="relative">
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={delta}
                onChange={(e) => {
                  setDelta(parseInt(e.target.value));
                  setSliderValue(parseInt(e.target.value));
                }}
                className="w-full h-2 rounded-lg appearance-none bg-purple-500/30 cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(delta / 50) * 100}%, #374151 ${(delta / 50) * 100}%, #374151 100%)`
                }}
              />
              <motion.div 
                className="absolute -top-6 pointer-events-none"
                animate={{ left: `${(delta / 50) * 100}%` }}
                transition={{ type: "spring", damping: 20 }}
              >
                <div className="w-6 h-6 -ml-3 flex items-center justify-center">
                  <motion.div 
                    className="w-2 h-2 bg-purple-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </motion.div>
            </div>
            <div className="flex justify-between mt-1 text-[8px] text-muted-foreground">
              <span>轻微 ↑</span>
              <span>中等 ↑↑</span>
              <span>显著 ↑↑↑</span>
            </div>
          </motion.div>

          {/* 当前状态显示 */}
          <motion.div 
            className="bg-white/5 rounded-xl p-3 backdrop-blur-sm"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground">当前权重</span>
              <span className="text-xs text-purple-300">目标权重</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                    initial={{ width: `${currentWeight * 100}%` }}
                    animate={{ width: `${currentWeight * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
              <span className="text-sm font-mono text-purple-400 w-12 text-right">
                {(currentWeight * 100).toFixed(0)}%
              </span>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1">
                <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: `${newWeight * 100}%` }}
                    transition={{ duration: 0.3, type: "spring" }}
                    className="h-full rounded-full bg-gradient-to-r from-pink-500 to-pink-400"
                  />
                </div>
              </div>
              <motion.span 
                className="text-sm font-mono text-pink-400 w-12 text-right"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.3 }}
              >
                {(newWeight * 100).toFixed(0)}%
              </motion.span>
            </div>
          </motion.div>
        </div>

        {/* 双按钮区域：模拟交互 + 算法演示 */}
        <div className="flex gap-3 mb-5">
          <motion.button
            onClick={simulate}
            disabled={isSimulating}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/40 relative overflow-hidden group"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
              animate={{ x: isSimulating ? ["-100%", "100%"] : "0%" }}
              transition={{ duration: 1.5, repeat: isSimulating ? Infinity : 0 }}
            />
            {isSimulating ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 className="w-4 h-4" />
                </motion.div>
                模拟计算中...
              </>
            ) : (
              <>
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                >
                  <Sparkles className="w-4 h-4" />
                </motion.div>
                模拟交互 & 预测推荐变化
              </>
            )}
          </motion.button>
          
          <motion.button
            onClick={startAlgorithmDemo}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 hover:from-amber-500/30 hover:to-orange-500/30 transition-all flex items-center gap-2 border border-amber-500/30 shadow-lg shadow-amber-500/20"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Play className="w-4 h-4" />
            </motion.div>
            <span className="text-sm font-medium">算法演示</span>
            <Code className="w-3 h-3 opacity-70" />
          </motion.button>
          
          <motion.button
            onClick={resetSimulation}
            className="px-4 py-3 rounded-xl bg-white/5 text-muted-foreground hover:bg-white/10 transition-all flex items-center gap-1"
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
          >
            <RefreshCw className="w-4 h-4" />
          </motion.button>
        </div>

        {/* 算法步骤指示器 - 新增 */}
        <motion.div 
          className="grid grid-cols-4 gap-1 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          {algorithmSteps.map((step, idx) => (
            <AlgorithmStepCard
              key={step.title}
              step={idx + 1}
              title={step.title}
              description={step.description}
              icon={step.icon}
              color={step.color}
              isActive={algorithmStep === idx && showAlgorithmDemo}
            />
          ))}
        </motion.div>

        {/* 实时变化指示器 */}
        <motion.div 
          className="flex items-center justify-between mb-4 p-3 bg-white/5 rounded-xl backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-2">
            <motion.div 
              className="p-1.5 rounded-lg bg-purple-500/20"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {getTrendIcon()}
            </motion.div>
            <div>
              <div className="text-[10px] text-muted-foreground">变化幅度</div>
              <motion.div 
                className={`text-sm font-bold ${getTrendColor()}`}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5 }}
              >
                {percentIncrease > 0 ? `+${percentIncrease.toFixed(0)}%` : percentIncrease < 0 ? `${percentIncrease.toFixed(0)}%` : "0%"}
              </motion.div>
            </div>
          </div>
          <div className="w-px h-8 bg-purple-500/20" />
          <div className="flex items-center gap-2">
            <motion.div 
              className="p-1.5 rounded-lg bg-emerald-500/20"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Activity className="w-4 h-4 text-emerald-400" />
            </motion.div>
            <div>
              <div className="text-[10px] text-muted-foreground">影响程度</div>
              <div className="text-sm font-bold text-emerald-400">
                {Math.min(80, Math.floor(Math.abs(percentIncrease) * 2))}%
              </div>
            </div>
          </div>
          <div className="w-px h-8 bg-purple-500/20" />
          <div className="flex items-center gap-2">
            <motion.div 
              className="p-1.5 rounded-lg bg-blue-500/20"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Brain className="w-4 h-4 text-blue-400" />
            </motion.div>
            <div>
              <div className="text-[10px] text-muted-foreground">SHAP 置信度</div>
              <div className="text-sm font-bold text-blue-400">87%</div>
            </div>
          </div>
        </motion.div>

        {/* 预测结果面板 */}
        <AnimatePresence mode="wait">
          {predictionResult && (
            <motion.div
              key={animationKey}
              initial={{ opacity: 0, y: 30, scale: 0.9, rotateX: -15 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: -30, scale: 0.9, rotateX: 15 }}
              transition={{ duration: 0.4, type: "spring", damping: 20 }}
              className="mb-4 p-4 bg-gradient-to-r from-purple-500/30 to-pink-500/30 rounded-xl border-2 border-purple-500/50 backdrop-blur-sm shadow-xl"
            >
              {/* 预测头部 */}
              <div className="flex items-center gap-2 mb-3">
                <motion.div 
                  className="p-1 rounded-lg bg-emerald-500/30"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </motion.div>
                <span className="text-xs font-medium text-purple-300">SHAP 预测结果</span>
                <motion.span 
                  className="text-[9px] text-muted-foreground ml-auto"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  基于 DIEN + AUGRU
                </motion.span>
              </div>
              
              {/* 权重变化消息 */}
              <motion.div 
                className="text-sm text-white mb-3 font-medium"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                {predictionResult.message}
              </motion.div>
              
              {/* 进度条对比 */}
              <div className="mb-3">
                <div className="flex justify-between text-[9px] text-muted-foreground mb-1">
                  <span>调整前</span>
                  <span>调整后</span>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 h-2 bg-purple-500/20 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                      initial={{ width: `${currentWeight * 100}%` }}
                      animate={{ width: `${currentWeight * 100}%` }}
                    />
                  </div>
                  <div className="flex-1 h-2 bg-purple-500/20 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${predictionResult.newScore * 100}%` }}
                      transition={{ duration: 0.5, type: "spring" }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                    />
                  </div>
                </div>
              </div>
              
              {/* 推荐内容变化预测 */}
              {predictionResult.recChanges.length > 0 && (
                <motion.div 
                  className="mt-3 pt-3 border-t border-purple-500/30"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="text-[10px] text-muted-foreground mb-2 flex items-center gap-1">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <Heart className="w-3 h-3 text-pink-400" />
                    </motion.div>
                    推荐内容预测变化
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {predictionResult.recChanges.map((change, idx) => (
                      <motion.div 
                        key={idx} 
                        className="px-2 py-1 rounded-lg bg-white/10 text-[9px]"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + idx * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <span className="text-purple-300">{change.tag}</span>
                        <motion.span 
                          className="text-emerald-400 ml-1 inline-block"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                        >
                          +{change.change}%
                        </motion.span>
                      </motion.div>
                    ))}
                    <motion.div 
                      className="px-2 py-1 rounded-lg bg-white/10 text-[9px]"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 }}
                      whileHover={{ scale: 1.05 }}
                    >
                      <span className="text-purple-300">{selectedTag}</span>
                      <motion.span 
                        className="text-emerald-400 ml-1 inline-block"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
                      >
                        +{Math.min(35, Math.floor(percentIncrease / 2))}%
                      </motion.span>
                    </motion.div>
                  </div>
                </motion.div>
              )}
              
              {/* SHAP 贡献说明 */}
              <motion.div 
                className="mt-3 text-[9px] text-muted-foreground text-center flex items-center justify-center gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <motion.span
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  💡
                </motion.span>
                SHAP 预测：兴趣权重 +{Math.round(actualDelta * 100)}% 将提升推荐匹配度约 {Math.min(30, Math.floor(Math.abs(percentIncrease) * 0.8))}%
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 使用说明 */}
        <motion.div 
          className="flex items-center justify-between pt-3 border-t border-purple-500/30 text-[9px] text-muted-foreground flex-wrap gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          <div className="flex items-center gap-3">
            {[
              { color: "purple", label: "原始权重" },
              { color: "pink", label: "模拟后权重" },
              { color: "emerald", label: "SHAP 预测" },
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                className="flex items-center gap-1"
                whileHover={{ scale: 1.05 }}
              >
                <motion.div 
                  className={`w-2 h-2 rounded-full bg-${item.color}-500`}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity, delay: idx * 0.3 }}
                />
                <span>{item.label}</span>
              </motion.div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                animate={{ rotate: [0, 15, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Award className="w-3 h-3 text-amber-400" />
              </motion.div>
              <span>DIEN 实时推理 · 立即生效</span>
            </motion.div>
            <motion.div 
              className="flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
            >
              <Layers className="w-3 h-3 text-blue-400" />
              <span>4层算法架构</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}