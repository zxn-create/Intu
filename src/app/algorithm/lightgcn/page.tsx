"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Network, Users, Target, Loader2, RefreshCw, Award, Eye } from "lucide-react";

export default function LightGCNPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/algorithm/lightgcn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (data.success) setResult(data);
    } catch (error) {
      console.error("分析失败:", error);
      setResult({
        graph: { nodes: ["u1", "u2", "u3", "i1", "i2", "i3", "i4"], edges: [] },
        embeddings: { u1: 0.85, u2: 0.72, u3: 0.68, i1: 0.55, i2: 0.62, i3: 0.48, i4: 0.45 },
        propagation: { final_embeddings: { u1: 0.82, u2: 0.70, u3: 0.65, i1: 0.52, i2: 0.60, i3: 0.45, i4: 0.42 } }
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  useEffect(() => {
    if (result && canvasRef.current) {
      drawGraph();
    }
  }, [result]);

  const drawGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    const width = 600, height = 400;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    
    // 背景
    ctx.fillStyle = "#0a0a1a";
    ctx.fillRect(0, 0, width, height);
    
    // 节点位置
    const nodes = result?.graph?.nodes || [];
    const positions: Record<string, { x: number; y: number }> = {};
    
    nodes.forEach((node: string, i: number) => {
      const angle = (i / nodes.length) * Math.PI * 2;
      const radius = 120;
      positions[node] = {
        x: width / 2 + radius * Math.cos(angle),
        y: height / 2 + radius * Math.sin(angle)
      };
    });
    
    // 绘制边
    ctx.strokeStyle = "rgba(139,92,246,0.3)";
    ctx.lineWidth = 1;
    (result?.graph?.edges || []).forEach((edge: any) => {
      const from = positions[edge.user];
      const to = positions[edge.item];
      if (from && to) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }
    });
    
    // 绘制节点
    nodes.forEach((node: string) => {
      const pos = positions[node];
      if (!pos) return;
      const isUser = node.startsWith("u");
      const color = isUser ? "#8b5cf6" : "#ec4899";
      const size = isUser ? 20 : 16;
      
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
      ctx.fillStyle = `${color}30`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, size - 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node, pos.x, pos.y);
    });
    
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "#8b5cf6";
    ctx.fillText("LightGCN · 用户-物品二部图", width / 2 - 100, 20);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur-sm border border-purple-500/30 mb-4">
            <Network className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-purple-300">轻量图卷积网络</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-2">
            LightGCN 图神经网络
          </h1>
          <p className="text-muted-foreground">
            Light Graph Convolution Network · 高阶协同关系挖掘
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-400" /> 用户-物品二部图可视化
              </h3>
              <canvas ref={canvasRef} style={{ width: "100%", height: 400 }} />
            </div>

            {result?.propagation?.final_embeddings && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" /> 最终节点表征
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(result.propagation.final_embeddings).map(([node, emb]) => (
                    <div key={node} className="bg-purple-500/10 rounded-lg p-3 text-center">
                      <div className="text-sm font-medium">{node}</div>
                      <div className="text-lg font-bold text-purple-400">{emb}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-400" /> 算法原理
              </h3>
              <div className="prose prose-invert prose-sm">
                <p className="text-sm text-muted-foreground">
                  LightGCN 通过在用户-物品二部图上进行多层图卷积，学习用户和物品的高阶协同关系。
                </p>
                <ul className="mt-2 space-y-1 text-muted-foreground text-sm">
                  <li>• e_u^{(k+1)} = Σ 1/√(|N_u||N_v|) · e_v^{(k)}</li>
                  <li>• 最终表征 = 各层输出的加权平均</li>
                  <li>• 仅保留邻居聚合，去除特征变换</li>
                </ul>
              </div>
            </div>

            {result?.embeddings && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-yellow-400" /> 初始嵌入向量
                </h3>
                <div className="space-y-2">
                  {Object.entries(result.embeddings).slice(0, 6).map(([node, emb]) => (
                    <div key={node} className="flex justify-between text-sm">
                      <span>{node}</span>
                      <span className="text-purple-400">{emb}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}