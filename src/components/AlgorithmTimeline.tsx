// src/components/AlgorithmTimeline.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Eye, Activity, Users, Brain, Target, Sparkles, CheckCircle2, 
  ArrowRight, GitBranch, Zap, Clock, Server, BarChart3, 
  TrendingUp, Cpu, Network, Gauge, Loader2, Play, Pause,
  RefreshCw, Award, Medal, Trophy
} from "lucide-react";

interface StepData {
  name: string;
  latency: number;
  qps: number;
  icon: any;
  color: string;
  gradient: string;
  description: string;
}

export function AlgorithmTimeline() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [simulatedLoad, setSimulatedLoad] = useState(0);
  const [realTimeLatency, setRealTimeLatency] = useState<number[]>([]);
  const [showPerformance, setShowPerformance] = useState(false);

  const steps: StepData[] = [
    { 
      name: "用户行为", 
      latency: 5, 
      qps: 125000,
      icon: Eye, 
      color: "from-indigo-500", 
      gradient: "from-indigo-500 to-indigo-600",
      description: "SDK采集 · 实时上报"
    },
    { 
      name: "Flink特征", 
      latency: 10, 
      qps: 110000,
      icon: Activity, 
      color: "from-blue-500", 
      gradient: "from-blue-500 to-blue-600",
      description: "实时特征工程 · 窗口聚合"
    },
    { 
      name: "LightGCN召回", 
      latency: 20, 
      qps: 95000,
      icon: Users, 
      color: "from-emerald-500", 
      gradient: "from-emerald-500 to-emerald-600",
      description: "协同过滤 · 向量检索"
    },
    { 
      name: "MMoE+DIEN精排", 
      latency: 35, 
      qps: 85000,
      icon: Brain, 
      color: "from-purple-500", 
      gradient: "from-purple-500 to-purple-600",
      description: "多目标优化 · 兴趣演化"
    },
    { 
      name: "SHAP解释", 
      latency: 15, 
      qps: 80000,
      icon: Sparkles, 
      color: "from-pink-500", 
      gradient: "from-pink-500 to-pink-600",
      description: "特征归因 · 可解释性"
    },
    { 
      name: "推荐输出", 
      latency: 8, 
      qps: 75000,
      icon: CheckCircle2, 
      color: "from-amber-500", 
      gradient: "from-amber-500 to-amber-600",
      description: "结果排序 · 响应返回"
    },
  ];

  const totalLatency = steps.reduce((sum, s) => sum + s.latency, 0);
  const p99Latency = totalLatency + 25; // P99 = 平均值 + 25ms抖动
  const avgQPS = Math.round(steps.reduce((sum, s) => sum + s.qps, 0) / steps.length);

  // 模拟实时延迟数据
  useEffect(() => {
    const interval = setInterval(() => {
      if (isAnimating) {
        setSimulatedLoad(prev => Math.min(100, prev + Math.random() * 5));
        setRealTimeLatency(prev => {
          const newLatency = [...prev, Math.random() * 30 + totalLatency];
          if (newLatency.length > 20) newLatency.shift();
          return newLatency;
        });
      } else {
        setSimulatedLoad(prev => Math.max(0, prev - Math.random() * 3));
      }
    }, 500);
    return () => clearInterval(interval);
  }, [isAnimating, totalLatency]);

  const handleStartAnimation = () => {
    setIsAnimating(true);
    let step = 0;
    const interval = setInterval(() => {
      setCurrentStep(step);
      step++;
      if (step >= steps.length) {
        clearInterval(interval);
        setTimeout(() => {
          setCurrentStep(-1);
          setIsAnimating(false);
        }, 500);
      }
    }, 600);
  };

  const handleReset = () => {
    setIsAnimating(false);
    setCurrentStep(-1);
    setSimulatedLoad(0);
    setRealTimeLatency([]);
  };

  // 计算当前性能指标
  const currentLatency = realTimeLatency.length > 0 
    ? realTimeLatency[realTimeLatency.length - 1].toFixed(0) 
    : totalLatency;
  const isHealthy = parseInt(currentLatency as string) < 150;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden bg-gradient-to-br from-slate-800/80 via-purple-900/40 to-slate-800/80 rounded-2xl border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20 mt-4"
    >
      {/* 装饰背景 */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl" />
      
      <div className="relative p-5">
        {/* 标题区 */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30">
              <GitBranch className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-base font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                端到端推荐链路 · 性能监控
              </h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[9px] text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">P99 &lt; 150ms</span>
                <span className="text-[9px] text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">QPS ≥ 10⁵</span>
              </div>
            </div>
          </div>
          
          {/* 实时状态 */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono ${
              isHealthy ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isHealthy ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
              {isHealthy ? "服务正常" : "高负载"}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Server className="w-3 h-3" />
              <span>实时延迟: {currentLatency}ms</span>
            </div>
          </div>
        </div>

        {/* 主流程时间线 */}
        <div className="relative mb-6">
          {/* 连接线 */}
          <div className="absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-30" />
          
          <div className="flex flex-wrap justify-around gap-2 relative">
            {steps.map((step, idx) => (
              <motion.div
                key={step.name}
                animate={{
                  scale: currentStep === idx ? [1, 1.1, 1] : 1,
                  y: currentStep === idx ? [0, -5, 0] : 0,
                }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center relative z-10"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-12 h-12 rounded-full bg-gradient-to-r ${step.gradient} flex items-center justify-center shadow-lg ${
                    currentStep === idx ? "ring-3 ring-purple-400 ring-offset-2 ring-offset-slate-900" : ""
                  }`}
                >
                  <step.icon className="w-5 h-5 text-white" />
                </motion.div>
                <span className="text-[10px] font-medium mt-2 text-purple-300 whitespace-nowrap">{step.name}</span>
                <span className="text-[8px] text-emerald-400 font-mono">&lt;{step.latency}ms</span>
                <span className="text-[7px] text-muted-foreground mt-0.5">{step.qps.toLocaleString()} QPS</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 性能仪表板 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {/* 延迟分布图 */}
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-xs font-medium">延迟分布 (ms)</span>
            </div>
            <div className="space-y-1.5">
              {steps.map((step, idx) => (
                <div key={idx} className="group">
                  <div className="flex justify-between text-[9px] mb-0.5">
                    <span className="text-muted-foreground">{step.name}</span>
                    <span className="text-purple-300 font-mono">&lt;{step.latency}ms</span>
                  </div>
                  <div className="h-1.5 bg-purple-500/20 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(step.latency / totalLatency) * 100}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                      className={`h-full rounded-full bg-gradient-to-r ${step.gradient}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 性能仪表盘 */}
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-medium">系统负载模拟</span>
            </div>
            <div className="text-center mb-2">
              <div className="text-2xl font-bold text-purple-400">{simulatedLoad.toFixed(0)}%</div>
              <div className="text-[9px] text-muted-foreground">当前负载率</div>
            </div>
            <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden mb-2">
              <motion.div
                animate={{ width: `${simulatedLoad}%` }}
                className={`h-full rounded-full ${
                  simulatedLoad > 80 ? "bg-gradient-to-r from-red-500 to-red-400" :
                  simulatedLoad > 60 ? "bg-gradient-to-r from-amber-500 to-amber-400" :
                  "bg-gradient-to-r from-emerald-500 to-emerald-400"
                }`}
              />
            </div>
            <div className="flex justify-between text-[8px] text-muted-foreground">
              <span>轻载</span>
              <span>中载</span>
              <span>重载</span>
            </div>
          </div>

          {/* QPS 统计 */}
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-medium">吞吐量统计</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-blue-400">{(avgQPS / 1000).toFixed(0)}k</div>
                <div className="text-[8px] text-muted-foreground">平均 QPS</div>
              </div>
              <div>
                <div className="text-lg font-bold text-emerald-400">{steps[0].qps.toLocaleString()}</div>
                <div className="text-[8px] text-muted-foreground">峰值 QPS</div>
              </div>
            </div>
            <div className="mt-2 p-1.5 bg-emerald-500/10 rounded-lg">
              <div className="flex items-center justify-center gap-1 text-[9px] text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                <span>支持百万级并发请求</span>
              </div>
            </div>
          </div>
        </div>

        {/* 实时延迟监控图表 */}
        <div className="mb-5 p-3 bg-white/5 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-xs font-medium">实时延迟监控 (ms)</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleStartAnimation}
                disabled={isAnimating}
                className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all text-[10px] flex items-center gap-1 disabled:opacity-50"
              >
                <Play className="w-3 h-3" />
                模拟请求
              </button>
              <button
                onClick={handleReset}
                className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all text-[10px] flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                重置
              </button>
            </div>
          </div>
          
          {/* 监控图表 */}
          <div className="h-16 flex items-end gap-0.5">
            {realTimeLatency.map((lat, idx) => (
              <motion.div
                key={idx}
                initial={{ height: 0 }}
                animate={{ height: `${Math.min(100, (lat / 200) * 100)}%` }}
                className={`flex-1 ${
                  lat < 100 ? "bg-emerald-500" : lat < 150 ? "bg-amber-500" : "bg-red-500"
                } rounded-t-sm`}
                style={{ height: `${Math.min(100, (lat / 200) * 100)}%` }}
              />
            ))}
            {realTimeLatency.length === 0 && (
              <div className="w-full text-center text-[9px] text-muted-foreground py-4">
                点击"模拟请求"开始监控实时延迟
              </div>
            )}
          </div>
          
          <div className="flex justify-between mt-2 text-[8px] text-muted-foreground">
            <span>P50: {totalLatency}ms</span>
            <span>P95: {(totalLatency + 15)}ms</span>
            <span>P99: {p99Latency}ms</span>
          </div>
        </div>

        {/* 技术栈标签 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { name: "Flink", tech: "实时特征", color: "from-blue-500" },
            { name: "LightGCN", tech: "协同召回", color: "from-emerald-500" },
            { name: "DIEN", tech: "兴趣演化", color: "from-purple-500" },
            { name: "MMoE", tech: "多目标", color: "from-pink-500" },
            { name: "SHAP", tech: "可解释", color: "from-amber-500" },
            { name: "ONNX", tech: "量化加速", color: "from-indigo-500" },
          ].map((item, idx) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`px-2.5 py-1 rounded-full bg-gradient-to-r ${item.color}/20 border border-${item.color.split('-')[1]}-500/30`}
            >
              <span className="text-[9px] font-medium text-purple-300">{item.name}</span>
              <span className="text-[8px] text-muted-foreground ml-1">{item.tech}</span>
            </motion.div>
          ))}
        </div>

        {/* 架构优势说明 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-[9px]">
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
            <Zap className="w-3 h-3 text-amber-400" />
            <span className="text-muted-foreground">微服务架构</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
            <Cpu className="w-3 h-3 text-purple-400" />
            <span className="text-muted-foreground">GPU 推理加速</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
            <Network className="w-3 h-3 text-blue-400" />
            <span className="text-muted-foreground">gRPC 通信</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-2">
            <Target className="w-3 h-3 text-emerald-400" />
            <span className="text-muted-foreground">AB测试平台</span>
          </div>
        </div>

        {/* 荣誉标识 */}
        <div className="mt-4 flex justify-center items-center gap-3">
          <div className="flex items-center gap-1.5 text-[9px] bg-gradient-to-r from-amber-500/10 to-yellow-500/10 px-3 py-1.5 rounded-full">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-300">国家一等奖</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-3 py-1.5 rounded-full">
            <Award className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-purple-300">算法创新项目</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] bg-gradient-to-r from-emerald-500/10 to-green-500/10 px-3 py-1.5 rounded-full">
            <Medal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-300">高并发架构</span>
          </div>
        </div>

        {/* 总延迟总结 */}
        <div className="mt-4 pt-3 border-t border-purple-500/20">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-[10px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-muted-foreground">端到端总延迟</span>
              <span className="font-mono text-purple-300 font-bold">&lt;{totalLatency}ms</span>
              <ArrowRight className="w-3 h-3 text-muted-foreground" />
              <span className="font-mono text-emerald-400 font-bold">P99 &lt; {p99Latency}ms</span>
            </div>
            <div className="text-[9px] text-muted-foreground">
              ✅ 支持 QPS ≥ 10⁵ | ONNX INT8 量化加速 | 弹性伸缩
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}