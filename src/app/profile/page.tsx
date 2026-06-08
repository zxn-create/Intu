// app/profile/page.tsx
"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import {
  Calendar, Award, Shield, TrendingUp,
  CheckCircle2, Sparkles, BarChart3, Target, Clock, Flame,
  User, Mail, Lock, Edit2, Save, X, Camera, LogOut,
  Settings, Bell, Moon, Sun, Globe, Heart, Bookmark, MessageCircle,
  Share2, Upload, Trash2, Check, AlertCircle, Plus, Minus, RefreshCw, Brain,
  Zap, Rocket, Cpu, Network, GitBranch, Eye, Activity
} from "lucide-react";

const INTEREST_COLORS: Record<string, string> = {
  "摄影": "#8b5cf6", "美食": "#f59e0b", "旅行": "#10b981", "科技": "#3b82f6", 
  "时尚": "#ec4899", "音乐": "#6366f1", "数码": "#06b6d4", "美妆": "#ec4899",
  "穿搭": "#f43f5e", "家居": "#a855f7", "健身": "#22c55e", "阅读": "#eab308",
  "宠物": "#f97316", "游戏": "#d946ef", "汽车": "#0284c7", "母婴": "#fb923c"
};

const INTEREST_ICONS: Record<string, string> = {
  "摄影": "📸", "美食": "🍳", "旅行": "✈️", "科技": "💻", 
  "时尚": "👗", "音乐": "🎵", "数码": "📱", "美妆": "💄",
  "穿搭": "👚", "家居": "🏠", "健身": "💪", "阅读": "📚",
  "宠物": "🐱", "游戏": "🎮", "汽车": "🚗", "母婴": "👶"
};

// 完整的兴趣列表（16个）
const ALL_INTERESTS = [
  "摄影", "美食", "旅行", "科技", "时尚", "音乐", 
  "数码", "美妆", "穿搭", "家居", "健身", "阅读",
  "宠物", "游戏", "汽车", "母婴"
];

// 兴趣强度滑块组件
function InterestSlider({ interest, value, onChange }: { 
  interest: string; 
  value: number; 
  onChange: (interest: string, value: number) => void;
}) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium flex items-center gap-2">
          <span className="text-lg">{INTEREST_ICONS[interest] || "•"}</span> {interest}
        </span>
        <span className="text-sm font-bold" style={{ color: INTEREST_COLORS[interest] || "#c084fc" }}>
          {Math.round(value * 100)}%
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Minus className="w-3 h-3 text-muted-foreground cursor-pointer hover:text-purple-400" 
          onClick={() => onChange(interest, Math.max(0, value - 0.05))} />
        <div className="flex-1 h-2.5 bg-secondary/50 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ 
              width: `${value * 100}%`,
              background: `linear-gradient(90deg, ${INTEREST_COLORS[interest] || "#8b5cf6"}, ${INTEREST_COLORS[interest] || "#c084fc"}88)` 
            }}
          />
        </div>
        <Plus className="w-3 h-3 text-muted-foreground cursor-pointer hover:text-purple-400" 
          onClick={() => onChange(interest, Math.min(1, value + 0.05))} />
      </div>
    </div>
  );
}

function RadarChart({ profile, size = 260 }: { profile: Record<string, number>; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !profile) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2, cy = size / 2;
    const maxR = size / 2 - 40;
    const entries = Object.entries(profile).slice(0, 8);
    const n = entries.length;
    const angleStep = (Math.PI * 2) / (n || 1);

    ctx.clearRect(0, 0, size, size);
    
    if (n === 0) {
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "rgba(139, 92, 246, 0.5)";
      ctx.textAlign = "center";
      ctx.fillText("选择兴趣开始", cx, cy);
      return;
    }

    for (let level = 5; level >= 1; level--) {
      const r = (maxR * level) / 5;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(139, 92, 246, 0.12)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let i = 0; i < n; i++) {
      const angle = i * angleStep - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + maxR * Math.cos(angle), cy + maxR * Math.sin(angle));
      ctx.strokeStyle = "rgba(139, 92, 246, 0.08)";
      ctx.stroke();
    }

    ctx.beginPath();
    entries.forEach(([_tag, value], i) => {
      const angle = i * angleStep - Math.PI / 2;
      const r = maxR * Math.max(value || 0.05, 0.05);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(139, 92, 246, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    entries.forEach(([tag, value], i) => {
      const angle = i * angleStep - Math.PI / 2;
      const r = maxR * Math.max(value || 0.05, 0.05);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = INTEREST_COLORS[tag] || "#8b5cf6";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 2;
      ctx.stroke();

      const labelR = maxR + 25;
      const lx = cx + labelR * Math.cos(angle);
      const ly = cy + labelR * Math.sin(angle);
      ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = INTEREST_COLORS[tag] || "#c084fc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${INTEREST_ICONS[tag] || "•"} ${tag}`, lx, ly);
      
      const valR = maxR - 15;
      const vx = cx + valR * Math.cos(angle);
      const vy = cy + valR * Math.sin(angle);
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = "white";
      ctx.fillText(`${Math.round(value * 100)}%`, vx, vy);
    });
  }, [profile, size]);

  return <canvas ref={canvasRef} />;
}

function EvolutionTimeline({ history }: { history: Array<any> }) {
  if (!history || history.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
        <p>选择兴趣后开始记录演化轨迹</p>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {history.slice(-10).reverse().map((entry, i) => (
        <div key={i} className="flex gap-3 relative">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
              entry.action === "like" ? "bg-pink-500/15 text-pink-400" :
              entry.action === "save" ? "bg-purple-500/15 text-purple-400" :
              entry.action === "purchase" ? "bg-amber-500/15 text-amber-400" : "bg-secondary text-muted-foreground"
            }`}>
              {entry.action === "like" ? "❤️" : entry.action === "save" ? "⭐" : entry.action === "purchase" ? "🛒" : "•"}
            </div>
            {i < 9 && <div className="w-0.5 flex-1 bg-purple-500/10 mt-1" />}
          </div>
          <div className="pb-4 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium">{INTEREST_ICONS[entry.tag] || ""} {entry.tag}</span>
              <span className={`text-xs font-bold ${(entry.delta || 0) > 0 ? "text-emerald-400" : "text-red-400"}`}>
                {entry.delta > 0 ? "+" : ""}{((entry.delta || 0) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {entry.action === "like" ? "点赞" : entry.action === "save" ? "收藏" : entry.action === "purchase" ? "购买" : "浏览"} · 
              {new Date(entry.timestamp).toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AchievementBadge({ icon, title, desc, unlocked }: { icon: string; title: string; desc: string; unlocked: boolean }) {
  return (
    <div className={`rounded-2xl p-4 text-center transition-all ${unlocked ? "bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30" : "bg-secondary/20 opacity-50"}`}>
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-xs font-bold mb-0.5">{title}</div>
      <div className="text-[10px] text-muted-foreground">{desc}</div>
      {unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mt-1" />}
    </div>
  );
}

function EditProfileModal({ isOpen, onClose, user, onUpdate }: any) {
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else if (selectedInterests.length < 8) {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      await onUpdate({ username, bio, interests: selectedInterests });
      setMessage({ type: "success", text: "资料更新成功！" });
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "更新失败" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-lg mx-4 overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
          <h2 className="text-xl font-bold">编辑个人资料</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-purple-500/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">用户名</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="用户名"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">个人简介</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 150))}
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="介绍一下自己吧..."
            />
            <div className="text-right text-xs text-muted-foreground mt-1">
              {bio.length}/150
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">兴趣标签（最多8个）</label>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map(interest => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedInterests.includes(interest)
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                      : "bg-secondary/50 text-muted-foreground hover:bg-purple-500/20 hover:text-purple-400"
                  }`}
                >
                  <span className="mr-1">{INTEREST_ICONS[interest]}</span>
                  {interest}
                  {selectedInterests.includes(interest) && <Check className="w-3 h-3 ml-1 inline" />}
                </button>
              ))}
            </div>
          </div>

          {message && (
            <div className={`p-3 rounded-xl flex items-center gap-2 text-sm ${
              message.type === "success" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
            }`}>
              {message.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50"
          >
            {isLoading ? "保存中..." : "保存修改"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChangePasswordModal({ isOpen, onClose, onChangePassword }: any) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async () => {
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "两次输入的新密码不一致" });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "新密码长度至少6位" });
      return;
    }
    
    setIsLoading(true);
    setMessage(null);
    try {
      await onChangePassword(oldPassword, newPassword);
      setMessage({ type: "success", text: "密码修改成功！" });
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "修改失败" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-md mx-4 overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
          <h2 className="text-xl font-bold">修改密码</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-purple-500/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">原密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="请输入原密码"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">新密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="请输入新密码（至少6位）"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">确认新密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="请再次输入新密码"
              />
            </div>
          </div>

          {message && (
            <div className={`p-3 rounded-xl flex items-center gap-2 text-sm ${
              message.type === "success" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
            }`}>
              {message.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50"
          >
            {isLoading ? "修改中..." : "确认修改"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ isOpen, onClose, user, onUpdate }: any) {
  const [theme, setTheme] = useState(user?.settings?.theme || "dark");
  const [notifications, setNotifications] = useState(user?.settings?.notifications !== false);
  const [language, setLanguage] = useState(user?.settings?.language || "zh-CN");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await onUpdate({ settings: { theme, notifications, language } });
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.error("保存设置失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-md mx-4 overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
          <h2 className="text-xl font-bold">设置</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-purple-500/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span>深色模式</span>
            </div>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`w-12 h-6 rounded-full transition-all ${theme === "dark" ? "bg-purple-500" : "bg-secondary"}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-all ${theme === "dark" ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <span>接收通知</span>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full transition-all ${notifications ? "bg-purple-500" : "bg-secondary"}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-all ${notifications ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span>语言</span>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-purple-500/20"
            >
              <option value="zh-CN">简体中文</option>
              <option value="en-US">English</option>
            </select>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isLoading ? "保存中..." : "保存设置"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AvatarUploadModal({ isOpen, onClose, onUpload }: any) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("图片大小不能超过5MB");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    try {
      await onUpload(selectedFile);
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.error("上传失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-md mx-4 overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
          <h2 className="text-xl font-bold">更换头像</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-purple-500/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4 text-center">
          <div className="relative inline-block mx-auto">
            {preview ? (
              <img src={preview} alt="预览" className="w-32 h-32 rounded-full object-cover border-4 border-purple-500 shadow-xl" />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-5xl shadow-xl">
                ✨
              </div>
            )}
            <label className="absolute bottom-0 right-0 p-2 rounded-full bg-purple-500 cursor-pointer hover:bg-purple-600 transition-colors shadow-lg">
              <Upload className="w-4 h-4 text-white" />
              <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
            </label>
          </div>

          <button
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isLoading ? "上传中..." : "确认上传"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LoginModal({ isOpen, onClose, onLogin }: any) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      if (isRegister) {
        if (password !== confirmPassword) {
          setMessage({ type: "error", text: "两次输入的密码不一致" });
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setMessage({ type: "error", text: "密码长度至少6位" });
          setIsLoading(false);
          return;
        }
        await onLogin.register(email, username, password, confirmPassword);
      } else {
        await onLogin.login(username, password);
      }
      onClose();
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || (isRegister ? "注册失败" : "登录失败") });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl w-full max-w-md mx-4 overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
          <h2 className="text-xl font-bold">{isRegister ? "注册账号" : "登录"}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-purple-500/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-1">邮箱</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="your@email.com"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">{isRegister ? "用户名" : "用户名/邮箱"}</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder={isRegister ? "用户名" : "用户名或邮箱"}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="请输入密码"
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-1">确认密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-secondary/50 border border-purple-500/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="请再次输入密码"
                />
              </div>
            </div>
          )}

          {message && (
            <div className={`p-3 rounded-xl flex items-center gap-2 text-sm ${
              message.type === "success" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
            }`}>
              {message.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50"
          >
            {isLoading ? (isRegister ? "注册中..." : "登录中...") : (isRegister ? "注册" : "登录")}
          </button>

          <div className="text-center">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage(null);
              }}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              {isRegister ? "已有账号？去登录" : "没有账号？立即注册"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== 算法说明卡片组件 ====================
function AlgorithmInfoCard() {
  const algorithms = [
    { name: "DIEN 兴趣演化", icon: Activity, color: "purple", desc: "深度兴趣演化网络，捕捉兴趣动态变迁", metric: "AUC +26%" },
    { name: "LightGCN 协同过滤", icon: Network, color: "blue", desc: "图神经网络挖掘高阶用户-内容关联", metric: "召回率 +32%" },
    { name: "MMoE 多目标优化", icon: Target, color: "amber", desc: "联合优化 CTR/CVR，缓解跷跷板效应", metric: "CVR +18%" },
    { name: "SHAP 可解释推荐", icon: Shield, color: "emerald", desc: "透明化推荐决策，每条推荐都有理由", metric: "用户信任度 +45%" },
    { name: "MAML 元学习冷启动", icon: Rocket, color: "rose", desc: "3~5次交互即可精准建模新用户", metric: "冷启动 AUC 0.72" },
    { name: "多臂老虎机", icon: GitBranch, color: "indigo", desc: "探索与利用平衡，避免信息茧房", metric: "多样性 +40%" },
  ];

  return (
    <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5 text-purple-400" /> 推荐算法架构
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {algorithms.map((algo, idx) => (
          <div key={idx} className="bg-secondary/20 rounded-xl p-3 hover:bg-purple-500/10 transition-all">
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-6 h-6 rounded-lg bg-${algo.color}-500/20 flex items-center justify-center`}>
                <algo.icon className={`w-3.5 h-3.5 text-${algo.color}-400`} />
              </div>
              <span className="text-xs font-medium">{algo.name}</span>
            </div>
            <p className="text-[10px] text-muted-foreground line-clamp-2">{algo.desc}</p>
            <div className="mt-1 text-[9px] text-emerald-400">{algo.metric}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== 主页面组件 ====================
export default function ProfilePage() {
  const user = useAppStore((state) => state.user);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const login = useAppStore((state) => state.login);
  const register = useAppStore((state) => state.register);
  const logout = useAppStore((state) => state.logout);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const uploadAvatar = useAppStore((state) => state.uploadAvatar);
  const changePassword = useAppStore((state) => state.changePassword);
  const checkIn = useAppStore((state) => state.checkIn);
  const fetchUserData = useAppStore((state) => state.fetchUserData);
  const refreshAuthState = useAppStore((state) => state.refreshAuthState);
  const recordInteraction = useAppStore((state) => state.recordInteraction);
  
  // 本地兴趣权重状态（可调整）
  const [localProfile, setLocalProfile] = useState<Record<string, number>>({});
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [tab, setTab] = useState<"profile" | "evolution" | "achievements" | "algorithm">("profile");
  const [checkedIn, setCheckedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showInterestAdjuster, setShowInterestAdjuster] = useState(false);
  const [interestHistory, setInterestHistory] = useState<any[]>([]);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [avatarError, setAvatarError] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [recommendationRefreshKey, setRecommendationRefreshKey] = useState(0);

  // 从用户数据加载兴趣
  useEffect(() => {
    if (user?.profile) {
      setLocalProfile(user.profile);
    }
    if (user?.interests) {
      setSelectedInterests(user.interests);
    }
    if (user?.interestHistory) {
      setInterestHistory(user.interestHistory);
    }
  }, [user]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 优化后的认证检查
  useEffect(() => {
    if (!mounted) return;
    
    const initAuth = async () => {
      setIsAuthChecking(true);
      try {
        const token = localStorage.getItem('intu-token');
        
        if (token) {
          if (!user) {
            await fetchUserData();
          }
          if (refreshAuthState) {
            await refreshAuthState();
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsAuthChecking(false);
      }
    };
    
    initAuth();
  }, [mounted, user, fetchUserData, refreshAuthState]);

  const handleCheckIn = useCallback(async () => {
    try {
      await checkIn();
      setCheckedIn(true);
    } catch (error) {
      console.error("签到失败:", error);
    }
  }, [checkIn]);

  const handleUpdateProfile = async (data: any) => {
    await updateProfile(data);
    await fetchUserData();
  };

  const handleUploadAvatar = async (file: File) => {
    await uploadAvatar(file);
    setAvatarError(false);
  };

  const handleChangePassword = async (oldPassword: string, newPassword: string) => {
    await changePassword(oldPassword, newPassword);
  };

  const handleLogout = () => {
    logout();
  };

  // 触发后端算法重新计算推荐
  const triggerRecommendationRefresh = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/interest/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('intu-token')}`
        },
        body: JSON.stringify({
          user_id: user?.id,
          behavior_seq: interestHistory.slice(-20).map(h => ({
            tag: h.tag,
            action: h.action,
            delta: h.delta,
            timestamp: h.timestamp
          }))
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.interest_weights) {
          setLocalProfile(prev => ({ ...prev, ...data.interest_weights }));
        }
        setRecommendationRefreshKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('触发算法刷新失败:', error);
    }
  }, [user?.id, interestHistory]);

  // 调整单个兴趣权重
  const handleInterestWeightChange = async (interest: string, newValue: number) => {
    const delta = newValue - (localProfile[interest] || 0);
    setLocalProfile(prev => ({ ...prev, [interest]: newValue }));
    
    if (Math.abs(delta) > 0.01) {
      setIsUpdating(true);
      await recordInteraction(interest, "adjust", delta);
      await triggerRecommendationRefresh();
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  // 添加新兴趣
  const handleAddInterest = async (interest: string) => {
    if (selectedInterests.includes(interest)) {
      return;
    }
    if (selectedInterests.length >= 10) {
      alert("最多选择10个兴趣标签");
      return;
    }
    
    setSelectedInterests(prev => [...prev, interest]);
    setLocalProfile(prev => ({ ...prev, [interest]: 0.3 }));
    await recordInteraction(interest, "add", 0.05);
    await triggerRecommendationRefresh();
    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 500);
  };

  // 移除兴趣
  const handleRemoveInterest = async (interest: string) => {
    if (!selectedInterests.includes(interest)) {
      return;
    }
    setSelectedInterests(prev => prev.filter(i => i !== interest));
    const newProfile = { ...localProfile };
    delete newProfile[interest];
    setLocalProfile(newProfile);
    await recordInteraction(interest, "remove", -0.1);
    await triggerRecommendationRefresh();
    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 500);
  };

  // 重置所有兴趣权重
  const handleResetWeights = async () => {
    const resetProfile: Record<string, number> = {};
    selectedInterests.forEach(interest => {
      resetProfile[interest] = 0.3;
    });
    setLocalProfile(resetProfile);
    
    for (const interest of selectedInterests) {
      await recordInteraction(interest, "reset", -0.05);
    }
    await triggerRecommendationRefresh();
    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 500);
  };

  const getAvatarColor = (username: string) => {
    const colors = [
      "from-indigo-500 via-purple-500 to-pink-500",
      "from-blue-500 via-cyan-500 to-teal-500",
      "from-orange-500 via-amber-500 to-yellow-500",
      "from-emerald-500 via-teal-500 to-cyan-500",
      "from-rose-500 via-pink-500 to-fuchsia-500",
      "from-violet-500 via-purple-500 to-fuchsia-500",
    ];
    const index = username?.length % colors.length || 0;
    return colors[index];
  };

  const interestEntries = useMemo(() => {
    return (Object.entries(localProfile) as [string, number][]).sort((a, b) => b[1] - a[1]);
  }, [localProfile]);

  const diversityScore = useMemo(() => {
    const weights = Object.values(localProfile);
    if (weights.length === 0) return 0.5;
    const total = weights.reduce((a, b) => a + b, 0);
    const probs = weights.map(w => w / total);
    const entropy = -probs.reduce((sum, p) => sum + (p > 0 ? p * Math.log(p) : 0), 0);
    const maxEntropy = Math.log(weights.length);
    return maxEntropy > 0 ? entropy / maxEntropy : 0.5;
  }, [localProfile]);

  const diversityLevel = useMemo(() => {
    if (diversityScore > 0.7) return { label: "探索者", color: "text-emerald-400", desc: "兴趣广泛，探索精神强" };
    if (diversityScore > 0.4) return { label: "均衡者", color: "text-amber-400", desc: "兴趣适中，有偏好但不局限" };
    return { label: "深耕者", color: "text-red-400", desc: "兴趣集中，深度投入" };
  }, [diversityScore]);

  const achievements = useMemo(() => [
    { icon: "🌟", title: "初次探索", desc: "首次互动", unlocked: interestHistory.length > 0 },
    { icon: "🔥", title: "热情互动", desc: "互动5次", unlocked: interestHistory.length >= 5 },
    { icon: "📸", title: "摄影爱好者", desc: "摄影兴趣>70%", unlocked: (localProfile["摄影"] || 0) > 0.7 },
    { icon: "🍳", title: "美食鉴赏家", desc: "美食兴趣>70%", unlocked: (localProfile["美食"] || 0) > 0.7 },
    { icon: "✈️", title: "旅行达人", desc: "旅行兴趣>70%", unlocked: (localProfile["旅行"] || 0) > 0.7 },
    { icon: "🎯", title: "兴趣多元", desc: "多样性>70%", unlocked: diversityScore > 0.7 },
    { icon: "📅", title: "每日签到", desc: "完成签到", unlocked: user?.checkedToday || checkedIn },
    { icon: "💎", title: "深度用户", desc: "互动10次", unlocked: interestHistory.length >= 10 },
  ], [interestHistory, localProfile, diversityScore, user?.checkedToday, checkedIn]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  // 加载中状态
  if (!mounted || isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录状态
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl">
            <span className="text-5xl">✨</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">欢迎来到 IntU</h1>
          <p className="text-muted-foreground mb-6">登录后查看你的个人主页和兴趣图谱</p>
          <button
            onClick={() => setShowLoginModal(true)}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all"
          >
            立即登录 / 注册
          </button>
          <LoginModal
            isOpen={showLoginModal}
            onClose={() => setShowLoginModal(false)}
            onLogin={{ login, register }}
          />
        </div>
      </div>
    );
  }

  // 已登录状态
  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 md:px-6 py-8">
      {/* 更新中提示 */}
      {isUpdating && (
        <div className="fixed bottom-4 right-4 z-50 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2 animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin" />
          DIEN 算法重新计算中...
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-3xl p-6 md:p-8 mb-6 border border-purple-500/20">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative group cursor-pointer" onClick={() => setShowAvatarModal(true)}>
            {user.avatar && !avatarError ? (
              <img 
                src={user.avatar} 
                alt={user.username}
                className="w-20 h-20 rounded-full object-cover border-4 border-purple-500/30 shadow-lg shadow-purple-500/20"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${getAvatarColor(user.username)} flex items-center justify-center text-3xl shadow-lg border-4 border-purple-500/30`}>
                {user.username?.charAt(0).toUpperCase() || '✨'}
              </div>
            )}
            <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
              {user.checkinStreak || 0}
            </div>
          </div>
          
          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {user.username}
              </h1>
              <button
                onClick={() => setShowEditModal(true)}
                className="p-1 rounded-full hover:bg-purple-500/10 transition-colors"
              >
                <Edit2 className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{user.bio || "这个人很懒，什么都没写~"}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground justify-center sm:justify-start">
              <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-amber-400" /> 连续 {user.checkinStreak || 0} 天</span>
              <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-purple-400" /> {interestHistory.length} 次互动</span>
              <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-emerald-400" /> {unlockedCount} 成就</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowInterestAdjuster(!showInterestAdjuster)}
              className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 transition-all ${
                showInterestAdjuster
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                  : "bg-secondary/50 text-purple-400 hover:bg-purple-500/20"
              }`}
            >
              <Brain className="w-4 h-4" />
              调整兴趣
            </button>
            <button
              onClick={handleCheckIn}
              disabled={user?.checkedToday || checkedIn}
              className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 transition-all ${
                user?.checkedToday || checkedIn
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
              }`}
            >
              {user?.checkedToday || checkedIn ? (
                <><CheckCircle2 className="w-4 h-4" /> 已签到</>
              ) : (
                <><Calendar className="w-4 h-4" /> 签到</>
              )}
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-2 rounded-full bg-secondary/50 hover:bg-purple-500/10 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full bg-secondary/50 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>
      </div>

      {/* 兴趣调整面板 */}
      {showInterestAdjuster && (
        <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 mb-6 border border-purple-500/20 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" />
              兴趣权重调整
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleResetWeights}
                className="px-3 py-1.5 rounded-lg bg-secondary/50 text-muted-foreground hover:bg-purple-500/20 text-sm flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                重置
              </button>
              <button
                onClick={() => setShowInterestAdjuster(false)}
                className="px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-sm"
              >
                完成
              </button>
            </div>
          </div>
          
          {/* 已选兴趣滑块 */}
          <div className="mb-6">
            <h4 className="text-sm font-medium mb-3">当前兴趣强度</h4>
            {interestEntries.map(([interest, weight]) => (
              <InterestSlider
                key={interest}
                interest={interest}
                value={weight}
                onChange={handleInterestWeightChange}
              />
            ))}
          </div>
          
          {/* 添加新兴趣 */}
          <div>
            <h4 className="text-sm font-medium mb-3">添加新兴趣</h4>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map(interest => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    onClick={() => isSelected ? handleRemoveInterest(interest) : handleAddInterest(interest)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "bg-secondary/50 text-muted-foreground hover:bg-purple-500/20 hover:text-purple-400"
                    }`}
                  >
                    <span className="mr-1">{INTEREST_ICONS[interest]}</span>
                    {interest}
                    {isSelected && <Check className="w-3 h-3 ml-1 inline" />}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {selectedInterests.length >= 10 
                ? "⚠️ 已达到最大兴趣数量（10个）" 
                : "💡 点击未选择的兴趣即可添加，点击已选择的兴趣可移除"}
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-secondary/30 p-1 rounded-full">
        {([
          { key: "profile", label: "兴趣图谱", icon: Target },
          { key: "evolution", label: "演化轨迹", icon: TrendingUp },
          { key: "achievements", label: "成就系统", icon: Award },
          { key: "algorithm", label: "推荐算法", icon: Cpu },
        ] as const).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-full text-sm font-medium flex items-center justify-center gap-1.5 transition-all ${
              tab === t.key ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Interest Profile */}
      {tab === "profile" && (
        <div className="space-y-6 animate-fade-up">
          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" /> 兴趣基因图谱
              <span className="text-xs text-muted-foreground ml-2">（基于 DIEN 实时演化）</span>
            </h3>
            <div className="flex justify-center">
              <RadarChart profile={localProfile} size={300} />
            </div>
            {interestEntries.length === 0 && (
              <p className="text-center text-muted-foreground text-sm mt-4">
                点击上方"调整兴趣"按钮，选择你的兴趣标签开始
              </p>
            )}
          </div>

          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" /> 兴趣权重详情
            </h3>
            <div className="space-y-4">
              {interestEntries.map(([tag, weight]) => (
                <div key={tag}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <span className="text-lg">{INTEREST_ICONS[tag] || "•"}</span> {tag}
                    </span>
                    <span className="text-sm font-bold" style={{ color: INTEREST_COLORS[tag] || "#c084fc" }}>
                      {(weight * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-secondary/50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${weight * 100}%`, background: `linear-gradient(90deg, ${INTEREST_COLORS[tag] || "#8b5cf6"}, ${INTEREST_COLORS[tag] || "#c084fc"}88)` }}
                    />
                  </div>
                </div>
              ))}
              {interestEntries.length === 0 && (
                <p className="text-center text-muted-foreground py-8">暂无兴趣数据，请先选择兴趣标签</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" /> 信息茧房检测
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="text-center">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-secondary/30" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={diversityScore > 0.7 ? "#22c55e" : diversityScore > 0.4 ? "#f59e0b" : "#ef4444"}
                      strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={`${diversityScore * 264} 264`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div>
                      <div className={`text-2xl font-extrabold ${diversityLevel.color}`}>
                        {(diversityScore * 100).toFixed(0)}%
                      </div>
                      <div className="text-[10px] text-muted-foreground">多样性</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-lg font-bold ${diversityLevel.color}`}>{diversityLevel.label}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{diversityLevel.desc}</p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-muted-foreground">Shannon熵: <b className="text-foreground">{diversityScore.toFixed(3)}</b> / 1.79</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                    <span className="text-muted-foreground">探索因子: 每个未知标签基础分 <b className="text-foreground">0.1</b></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="text-muted-foreground">多样性惩罚: 同标签连续出现降权 <b className="text-foreground">15%</b></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Evolution Timeline */}
      {tab === "evolution" && (
        <div className="space-y-6 animate-fade-up">
          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" /> 兴趣演化轨迹
            </h3>
            <EvolutionTimeline history={interestHistory} />
          </div>

          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" /> 兴趣变化趋势
            </h3>
            <div className="space-y-3">
              {interestEntries.map(([tag, current]) => {
                const initial = 0.3;
                const diff = current - initial;
                return (
                  <div key={tag} className="flex items-center gap-3">
                    <span className="text-lg w-6 text-center">{INTEREST_ICONS[tag]}</span>
                    <span className="text-sm w-10">{tag}</span>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 h-2 bg-secondary/50 rounded-full overflow-hidden relative">
                        <div className="absolute h-full rounded-full bg-purple-500/30" style={{ width: `${initial * 100}%` }} />
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${current * 100}%`, background: INTEREST_COLORS[tag] || "#8b5cf6" }} />
                      </div>
                    </div>
                    <span className={`text-xs font-bold w-12 text-right ${diff > 0 ? "text-emerald-400" : diff < 0 ? "text-red-400" : "text-muted-foreground"}`}>
                      {diff > 0 ? "+" : ""}{(diff * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><div className="w-3 h-1.5 rounded-full bg-purple-500/30" /> 初始值</span>
              <span className="flex items-center gap-1"><div className="w-3 h-1.5 rounded-full bg-purple-500" /> 当前值</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Achievements */}
      {tab === "achievements" && (
        <div className="space-y-6 animate-fade-up">
          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> 成就系统
              </h3>
              <span className="text-xs text-muted-foreground">{unlockedCount}/{achievements.length} 已解锁</span>
            </div>
            <div className="mb-4 h-2 bg-secondary/50 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-700" style={{ width: `${(unlockedCount / achievements.length) * 100}%` }} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {achievements.map((a, i) => (
                <AchievementBadge key={i} {...a} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Algorithm */}
      {tab === "algorithm" && (
        <div className="space-y-6 animate-fade-up">
          <AlgorithmInfoCard />
          
          <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl p-6 border border-purple-500/20">
            <h3 className="font-bold mb-4 flex-items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> 实时推荐流程
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">1</div>
                <div className="flex-1">
                  <span className="font-medium">用户行为采集</span>
                  <p className="text-xs text-muted-foreground">点赞、收藏、浏览、购买等行为实时上报</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center">2</div>
                <div className="flex-1">
                  <span className="font-medium">DIEN 兴趣演化</span>
                  <p className="text-xs text-muted-foreground">GRU + AUGRU 捕捉兴趣动态变化</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">3</div>
                <div className="flex-1">
                  <span className="font-medium">LightGCN 协同过滤</span>
                  <p className="text-xs text-muted-foreground">图神经网络挖掘相似用户兴趣</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">4</div>
                <div className="flex-1">
                  <span className="font-medium">MMoE 多目标排序</span>
                  <p className="text-xs text-muted-foreground">CTR/CVR/多样性联合优化</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">5</div>
                <div className="flex-1">
                  <span className="font-medium">SHAP 可解释推荐</span>
                  <p className="text-xs text-muted-foreground">生成推荐理由，决策透明化</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <EditProfileModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        user={user}
        onUpdate={handleUpdateProfile}
      />
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onChangePassword={handleChangePassword}
      />
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        user={user}
        onUpdate={handleUpdateProfile}
      />
      <AvatarUploadModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onUpload={handleUploadAvatar}
      />
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={{ login, register }}
      />
    </div>
  );
}