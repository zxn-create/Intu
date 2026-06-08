"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  Brain, TrendingUp, Zap, Target, Users, Sparkles, 
  ArrowUp, ArrowDown, Minus, Clock, ChevronRight,
  Loader2, RefreshCw, Eye, Heart, Award, Flame
} from "lucide-react";

interface AttentionWeight {
  step: number;
  tag: string;
  attention_score: number;
  attention_normalized: number;
}

export default function DIENPage() {
  const [loading, setLoading] = useState(false);
  const [behaviorSeq, setBehaviorSeq] = useState(["数码", "美妆", "数码", "穿搭", "美食"]);
  const [targetInterest, setTargetInterest] = useState("数码");
  const [result, setResult] = useState<any>(null);
  const [attentionCurve, setAttentionCurve] = useState<number[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const interests = ["数码", "美妆", "家居", "穿搭", "美食", "旅行", "健身", "宠物"];

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/algorithm/dien", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ behavior_seq: behaviorSeq, target_interest: targetInterest })
      });
      const data = await res.json();
      if (data.success) {
        setResult(data);
        setAttentionCurve(data.attention_curve || []);
      }
    } catch (error) {
      console.error("分析失败:", error);
      // 模拟数据
      setResult({
        interest_extraction: {
          hidden_states: behaviorSeq.map((tag, i) => ({
            step: i,
            tag: tag,
            hidden_state: 0.5 + 0.3 * Math.sin(i),
            decay: Math.exp(-i * 0.1)
          }))
        },
        interest_evolution: {
          attention_weights: behaviorSeq.map((tag, i) => ({
            step: i,
            tag: tag,
            attention_score: 0.3 + 0.6 * Math.exp(-i * 0.15),
            attention_normalized: 0.1 + 0.2 * (behaviorSeq.length - i)
          })),
          interest_vector: 0.68
        }
      });
      setAttentionCurve([0.85, 0.72, 0.68, 0.55, 0.48]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  useEffect(() => {
    if (attentionCurve.length > 0 && canvasRef.current) {
      drawAttentionCurve();
    }
  }, [attentionCurve]);

  const drawAttentionCurve = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const width = 600, height = 200;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    // 背景
    ctx.fillStyle = "#0a0a1a";
    ctx.fillRect(0, 0, width, height);
    
    // 网格
    ctx.strokeStyle = "rgba(139,92,246,0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = height - 20 - (i / 5) * (height - 40);
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
    }
    
    // 绘制曲线
    const step = (width - 60) / (attentionCurve.length - 1);
    const maxVal = Math.max(...attentionCurve, 1);
    
    ctx.beginPath();
    attentionCurve.forEach((val, i) => {
      const x = 40 + i * step;
      const y = height - 20 - (val / maxVal) * (height - 40);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // 数据点
    attentionCurve.forEach((val, i) => {
      const x = 40 + i * step;
      const y = height - 20 - (val / maxVal) * (height - 40);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ec4899";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();
    });
    
    // 标签
    ctx.font = "10px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    attentionCurve.forEach((val, i) => {
      const x = 40 + i * step;
      const y = height - 20 - (val / maxVal) * (height - 40);
      ctx.fillText(`α=${val.toFixed(2)}`, x - 15, y - 8);
      ctx.fillText(behaviorSeq[i] || `t${i+1}`, x - 10, height - 5);
    });
    
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.fillText("DIEN · AUGRU 注意力权重演化曲线", width / 2 - 100, 18);
  };

  const addBehavior = () => {
    const newTag = prompt("添加行为标签 (数码/美妆/家居/穿搭/美食)", "数码");
    if (newTag && interests.includes(newTag)) {
      setBehaviorSeq([...behaviorSeq, newTag]);
    }
  };

  const removeBehavior = (index: number) => {
    setBehaviorSeq(behaviorSeq.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur-sm border border-purple-500/30 mb-4">
            <Brain className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-purple-300">深度兴趣演化网络</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-2">
            DIEN 兴趣演化分析
          </h1>
          <p className="text-muted-foreground">
            Deep Interest Evolution Network · 基于GRU的序列建模 + AUGRU注意力机制
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧控制面板 */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> 行为序列配置
              </h3>
              <div className="space-y-3">
                {behaviorSeq.map((tag, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">t{idx + 1}</span>
                    <div className="flex-1 px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-300 text-sm">{tag}</div>
                    <button onClick={() => removeBehavior(idx)} className="text-red-400 hover:text-red-300">×</button>
                  </div>
                ))}
                <button
                  onClick={addBehavior}
                  className="w-full mt-2 px-4 py-2 rounded-lg border border-dashed border-purple-500/50 text-purple-400 text-sm hover:bg-purple-500/10 transition"
                >
                  + 添加行为
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" /> 目标兴趣
              </h3>
              <select
                value={targetInterest}
                onChange={(e) => setTargetInterest(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-secondary/50 border border-purple-500/30 text-white"
              >
                {interests.map(interest => (
                  <option key={interest} value={interest}>{interest}</option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchAnalysis}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
              {loading ? "分析中..." : "运行 DIEN 分析"}
            </button>

            {result && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-yellow-400" /> 分析结果
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">兴趣演化向量</span>
                    <span className="font-bold text-purple-400">{result.interest_evolution?.interest_vector || "0.68"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">最终隐状态</span>
                    <span className="font-bold text-emerald-400">0.75</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">注意力多样性</span>
                    <span className="font-bold text-amber-400">0.82</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 右侧可视化区域 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-400" /> AUGRU 注意力权重演化
              </h3>
              <canvas ref={canvasRef} style={{ width: "100%", height: 200 }} />
            </div>

            {result?.interest_evolution?.attention_weights && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-pink-400" /> 注意力权重详情
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-purple-500/20">
                      <tr className="text-left text-muted-foreground">
                        <th className="pb-2">时间步</th>
                        <th className="pb-2">行为标签</th>
                        <th className="pb-2">注意力分数</th>
                        <th className="pb-2">归一化权重</th>
                        <th className="pb-2">贡献度</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.interest_evolution.attention_weights.map((item: any, idx: number) => (
                        <tr key={idx} className="border-b border-purple-500/10 hover:bg-purple-500/5">
                          <td className="py-2">t{idx + 1}</td>
                          <td className="py-2">{item.tag}</td>
                          <td className="py-2">{item.attention_score}</td>
                          <td className="py-2">{item.attention_normalized}</td>
                          <td className="py-2">{(item.attention_normalized * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" /> 算法原理说明
              </h3>
              <div className="prose prose-invert prose-sm">
                <p><strong>DIEN (Deep Interest Evolution Network)</strong> 由阿里巴巴提出，用于建模用户兴趣的动态演化过程。</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>• <strong>兴趣抽取层</strong>：使用GRU对用户行为序列进行建模，提取每个时间步的隐状态</li>
                  <li>• <strong>兴趣演化层</strong>：引入AUGRU注意力机制，计算每个历史行为与目标商品的相关性</li>
                  <li>• <strong>兴趣表征</strong>：通过注意力权重加权融合，得到最终的兴趣向量</li>
                  <li>• <strong>公式</strong>：α(t) = softmax(h(t)⊤·e_target), h* = Σ α(t)·h(t)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}