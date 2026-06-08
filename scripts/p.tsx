"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useAppStore } from "@/lib/store";
import {
  BarChart3, TrendingUp, Zap, Target, Users, Shield,
  Sparkles, ArrowUp, ArrowDown, Minus
} from "lucide-react";

const INTEREST_COLORS: Record<string, string> = {
  "摄影": "#8b5cf6", "美食": "#f59e0b", "旅行": "#10b981", "科技": "#3b82f6", "时尚": "#ec4899", "音乐": "#6366f1"
};

function FactorBar({ name, weight, color, value }: { name: string; weight: number; color: string; value: number }) {
  return (
    <div className="bg-secondary/20 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium" style={{ color }}>{name}</span>
        <span className="text-lg font-extrabold" style={{ color }}>{(value * 100).toFixed(1)}%</span>
      </div>
      <div className="h-3 bg-secondary/50 rounded-full overflow-hidden mb-1">
        <div className="h-full rounded-full transition-all duration-1000 score-bar" style={{ width: `${value * 100}%`, background: color, "--score-width": `${value * 100}%` } as React.CSSProperties} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>权重: {weight}%</span>
        <span>贡献: {(value * weight / 100 * 100).toFixed(1)}分</span>
      </div>
    </div>
  );
}

function ScoreDistributionChart({ feed }: { feed: Array<{ recommendationScore: number; tags: string[] }> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || feed.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = 500, h = 200;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = "rgba(139, 92, 246, 0.06)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Sort by score and draw line
    const sorted = [...feed].sort((a, b) => b.recommendationScore - a.recommendationScore);
    const maxScore = sorted[0]?.recommendationScore || 1;
    const step = (w - 60) / Math.max(sorted.length - 1, 1);

    // Area fill
    ctx.beginPath();
    ctx.moveTo(40, h - 20);
    sorted.forEach((item, i) => {
      const x = 40 + i * step;
      const y = h - 20 - (item.recommendationScore / maxScore) * (h - 40);
      if (i === 0) ctx.lineTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.lineTo(40 + (sorted.length - 1) * step, h - 20);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(139, 92, 246, 0.25)");
    grad.addColorStop(1, "rgba(139, 92, 246, 0.02)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    sorted.forEach((item, i) => {
      const x = 40 + i * step;
      const y = h - 20 - (item.recommendationScore / maxScore) * (h - 40);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots
    sorted.slice(0, 20).forEach((item, i) => {
      const x = 40 + i * step;
      const y = h - 20 - (item.recommendationScore / maxScore) * (h - 40);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = INTEREST_COLORS[item.tags[0]] || "#8b5cf6";
      ctx.fill();
    });

    // Labels
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "rgba(139, 92, 246, 0.5)";
    ctx.textAlign = "center";
    ctx.fillText("推荐排名 →", w / 2, h - 2);
    ctx.save();
    ctx.translate(12, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("匹配度 ↑", 0, 0);
    ctx.restore();
  }, [feed]);

  return <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 500, height: 200 }} />;
}

function DiversityGauge({ score }: { score: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const size = 160;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2, cy = size / 2, r = 55;

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.1)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();

    // Value arc
    const endAngle = Math.PI * 0.75 + score * Math.PI * 1.5;
    const color = score > 0.7 ? "#22c55e" : score > 0.4 ? "#f59e0b" : "#ef4444";
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, endAngle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();

    // Center text
    ctx.font = "bold 28px sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${(score * 100).toFixed(0)}%`, cx, cy - 5);
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "rgba(139, 92, 246, 0.5)";
    ctx.fillText("多样性指数", cx, cy + 18);
  }, [score]);

  return <canvas ref={canvasRef} style={{ width: 160, height: 160 }} />;
}

export default function InsightsPage() {
  const { user, feed, products, circles, interestHistory } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const avgFeedScore = useMemo(() => {
    if (feed.length === 0) return 0;
    return feed.reduce((s, f) => s + f.recommendationScore, 0) / feed.length;
  }, [feed]);

  const avgProductScore = useMemo(() => {
    if (products.length === 0) return 0;
    return products.reduce((s, p) => s + p.recommendationScore, 0) / products.length;
  }, [products]);

  const tagDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    feed.forEach(f => f.tags.forEach(t => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [feed]);

  const factorValues = useMemo(() => ({
    interest: Math.min(avgFeedScore * 1.2, 1),
    engagement: Math.min(avgFeedScore * 0.8, 1),
    freshness: 0.6,
    collaborative: 0.4,
  }), [avgFeedScore]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 md:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold gradient-text mb-2 flex items-center gap-2">
          <BarChart3 className="w-8 h-8" /> 算法洞察
        </h1>
        <p className="text-sm text-muted-foreground">推荐引擎运行状态 · 因子分解 · 兴趣演化分析</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Target, label: "平均匹配度", value: `${(avgFeedScore * 100).toFixed(1)}%`, color: "text-purple-400" },
          { icon: Sparkles, label: "内容池", value: `${feed.length} 篇`, color: "text-pink-400" },
          { icon: Zap, label: "交互次数", value: `${interestHistory.length} 次`, color: "text-amber-400" },
          { icon: Users, label: "协同用户", value: `${circles.filter(c => c.joined).length} 圈层`, color: "text-emerald-400" },
        ].map((stat) => (
          <div key={stat.label} className="glass-panel rounded-2xl p-4">
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <div className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Factor Decomposition */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" /> 推荐因子分解
          </h3>
          <div className="space-y-3">
            <FactorBar name="兴趣匹配度" weight={50} color="#a78bfa" value={factorValues.interest} />
            <FactorBar name="互动热度" weight={25} color="#fbbf24" value={factorValues.engagement} />
            <FactorBar name="时间新鲜度" weight={15} color="#34d399" value={factorValues.freshness} />
            <FactorBar name="协同过滤" weight={10} color="#60a5fa" value={factorValues.collaborative} />
          </div>
          <div className="mt-4 p-3 bg-secondary/20 rounded-xl">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">综合推荐得分</span>
              <span className="font-extrabold gradient-text">
                {(factorValues.interest * 0.5 + factorValues.engagement * 0.25 + factorValues.freshness * 0.15 + factorValues.collaborative * 0.1).toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        {/* Score Distribution */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" /> 推荐分数分布
          </h3>
          <ScoreDistributionChart feed={feed} />
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(INTEREST_COLORS).slice(0, 4).map(([tag, color]) => (
              <span key={tag} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <div className="w-2 h-2 rounded-full" style={{ background: color }} /> {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Diversity Gauge */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col items-center">
          <h3 className="font-bold mb-4 flex items-center gap-2 self-start">
            <Shield className="w-5 h-5 text-emerald-400" /> 信息茧房检测
          </h3>
          <DiversityGauge score={user.diversityScore} />
          <div className="mt-3 text-center">
            <div className={`text-sm font-bold ${user.diversityScore > 0.7 ? "text-emerald-400" : user.diversityScore > 0.4 ? "text-amber-400" : "text-red-400"}`}>
              {user.diversityScore > 0.7 ? "探索者模式" : user.diversityScore > 0.4 ? "均衡者模式" : "深耕者模式"}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              Shannon熵: {(user.diversityScore * 1.79).toFixed(2)} / 1.79
            </p>
          </div>
        </div>

        {/* Tag Distribution */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-pink-400" /> 标签分布
          </h3>
          <div className="space-y-3">
            {tagDistribution.slice(0, 6).map(([tag, count]) => {
              const maxCount = tagDistribution[0]?.[1] || 1;
              return (
                <div key={tag}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span style={{ color: INTEREST_COLORS[tag] || "#c084fc" }}>{tag}</span>
                    <span className="text-muted-foreground">{count} 篇</span>
                  </div>
                  <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(count / maxCount) * 100}%`, background: INTEREST_COLORS[tag] || "#8b5cf6" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interest Evolution Summary */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" /> 兴趣变动
          </h3>
          <div className="space-y-3">
            {(Object.entries(user.profile) as [string, number][]).sort((a, b) => {
              const diffA = Math.abs(a[1] - ({ "摄影": 0.85, "美食": 0.6, "旅行": 0.75, "科技": 0.5, "时尚": 0.3, "音乐": 0.4 }[a[0]] || 0.5));
              const diffB = Math.abs(b[1] - ({ "摄影": 0.85, "美食": 0.6, "旅行": 0.75, "科技": 0.5, "时尚": 0.3, "音乐": 0.4 }[b[0]] || 0.5));
              return diffB - diffA;
            }).map(([tag, current]) => {
              const initial = { "摄影": 0.85, "美食": 0.6, "旅行": 0.75, "科技": 0.5, "时尚": 0.3, "音乐": 0.4 }[tag] || 0.5;
              const diff = current - initial;
              return (
                <div key={tag} className="flex items-center gap-3">
                  <span className="text-lg w-6 text-center">{INTEREST_COLORS[tag] ? ({ "摄影": "📸", "美食": "🍳", "旅行": "✈️", "科技": "💻", "时尚": "👗", "音乐": "🎵" }[tag as string] ?? "•") : "•"}</span>
                  <span className="text-sm w-10">{tag}</span>
                  <div className="flex-1" />
                  {diff > 0.005 ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-0.5"><ArrowUp className="w-3 h-3" />+{(diff * 100).toFixed(1)}%</span>
                  ) : diff < -0.005 ? (
                    <span className="text-xs font-bold text-red-400 flex items-center gap-0.5"><ArrowDown className="w-3 h-3" />{(diff * 100).toFixed(1)}%</span>
                  ) : (
                    <span className="text-xs text-muted-foreground flex items-center gap-0.5"><Minus className="w-3 h-3" />0%</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Algorithm Architecture */}
      <div className="glass-panel rounded-2xl p-6">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-400" /> 算法架构
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { step: "1", title: "用户画像", desc: "动态兴趣权重向量", color: "#a78bfa" },
            { step: "2", title: "多信号采集", desc: "点赞/收藏/想买/评论", color: "#fbbf24" },
            { step: "3", title: "四维加权评分", desc: "兴趣+热度+新鲜+协同", color: "#34d399" },
            { step: "4", title: "多样性优化", desc: "惩罚+探索因子+Shannon熵", color: "#60a5fa" },
            { step: "5", title: "实时演化", desc: "画像更新→推荐重排", color: "#f472b6" },
          ].map((item) => (
            <div key={item.step} className="bg-secondary/20 rounded-xl p-4 text-center relative">
              <div className="w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-sm font-bold" style={{ background: item.color }}>
                {item.step}
              </div>
              <div className="text-sm font-bold mb-1" style={{ color: item.color }}>{item.title}</div>
              <div className="text-[10px] text-muted-foreground">{item.desc}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-muted-foreground">
          <span>内容输入</span>
          <div className="flex-1 h-px bg-gradient-to-r from-purple-500/30 via-purple-500/10 to-purple-500/30" />
          <span>推荐输出</span>
        </div>
      </div>
    </div>
  );
}
