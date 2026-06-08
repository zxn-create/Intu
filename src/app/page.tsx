// app/page.tsx
'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, TrendingUp, Users, ShoppingBag, ArrowRight, Star, Flame, Crown,
  Brain, Zap, Target, Shield, Award, Clock, Eye, Heart, MessageCircle,
  ChevronLeft, ChevronRight, Play, Pause, Code, Rocket, Gem, Palette,
  Camera, Music, Coffee, Bike, Plane, Gamepad, Laptop, Activity, Network,
  X, User, Mail, Lock, Check, AlertCircle, CheckCircle2
} from 'lucide-react';

// 直接从本地数据导入，确保数据存在
import { FEED_DB, PRODUCTS_DB, CIRCLES_DB } from '@/lib/data';
import { useAppStore } from '@/lib/store';

// ===================== 轮播图数据（高质量图片）=====================
const CAROUSEL_ITEMS = [
  {
    id: 1,
    title: "AI 驱动的兴趣演化引擎",
    subtitle: "DIEN + AUGRU 实时捕捉你的兴趣变迁",
    description: "基于深度兴趣演化网络，精准预测你的下一个热爱",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&h=800&fit=crop",
    gradient: "from-purple-900/80 via-purple-800/70 to-indigo-900/80",
    icon: Brain,
    cta: "探索算法",
    ctaLink: "/insights",
    stats: [
      { label: "AUC提升", value: "+26%", color: "text-emerald-400" },
      { label: "兴趣预测准确率", value: "92%", color: "text-amber-400" }
    ]
  },
  {
    id: 2,
    title: "种草电商一体化",
    subtitle: "内容即种草 · 种草即交易",
    description: "边看边买，心动即行动，3秒内完成从种草到下单",
    image: "/shouye/dianshang.webp",
    gradient: "from-pink-900/80 via-rose-800/70 to-orange-900/80",
    icon: ShoppingBag,
    cta: "发现好物",
    ctaLink: "/shop",
    stats: [
      { label: "转化率提升", value: "+18%", color: "text-emerald-400" },
      { label: "种草深度", value: "2.3x", color: "text-amber-400" }
    ]
  },
  {
    id: 3,
    title: "兴趣圈层 · 同频社交",
    subtitle: "找到与你共振的灵魂",
    description: "14+ 垂直兴趣圈层，与百万同好一起分享热爱",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&h=800&fit=crop",
    gradient: "from-blue-900/80 via-cyan-800/70 to-teal-900/80",
    icon: Users,
    cta: "加入圈子",
    ctaLink: "/community",
    stats: [
      { label: "活跃圈层", value: "14+", color: "text-emerald-400" },
      { label: "日均互动", value: "10w+", color: "text-amber-400" }
    ]
  },
  {
    id: 4,
    title: "MAML + CLIP 冷启动",
    subtitle: "3次交互即可精准推荐",
    description: "元学习 + 多模态对齐，新用户也能获得个性化体验",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&h=800&fit=crop",
    gradient: "from-emerald-900/80 via-green-800/70 to-teal-900/80",
    icon: Zap,
    cta: "了解技术",
    ctaLink: "/insights",
    stats: [
      { label: "冷启动AUC", value: "0.72", color: "text-emerald-400" },
      { label: "交互效率", value: "+40%", color: "text-amber-400" }
    ]
  }
];

// ===================== 算法亮点数据 =====================
const ALGORITHM_HIGHLIGHTS = [
  {
    name: "DIEN 兴趣演化",
    description: "深度兴趣演化网络，捕捉用户兴趣的动态变迁",
    icon: Activity,
    color: "from-purple-500 to-pink-500",
    metric: "AUC +26%",
    detail: "GRU + AUGRU 注意力门控"
  },
  {
    name: "LightGCN 协同过滤",
    description: "图神经网络挖掘高阶用户-内容-商品关联",
    icon: Network,
    color: "from-blue-500 to-cyan-500",
    metric: "召回率 +32%",
    detail: "用户→内容→商品 元路径"
  },
  {
    name: "MMoE 多目标优化",
    description: "联合优化 CTR / CVR / GTR，缓解跷跷板效应",
    icon: Target,
    color: "from-amber-500 to-orange-500",
    metric: "CVR +18%",
    detail: "任务专属门控网络"
  },
  {
    name: "SHAP 可解释推荐",
    description: "透明化推荐决策，每条推荐都有理由",
    icon: Shield,
    color: "from-emerald-500 to-teal-500",
    metric: "用户信任度 +45%",
    detail: "特征归因 + 对比解释"
  },
  {
    name: "MAML 元学习冷启动",
    description: "3~5次交互即可精准建模新用户",
    icon: Rocket,
    color: "from-red-500 to-rose-500",
    metric: "冷启动 AUC 0.72",
    detail: "快速适应 + 先验注入"
  },
  {
    name: "CLIP 多模态对齐",
    description: "图文联合语义空间，零样本内容-商品匹配",
    icon: Camera,
    color: "from-indigo-500 to-purple-500",
    metric: "零样本 AUC 0.70",
    detail: "视觉 + 文本联合编码"
  }
];

// ===================== 兴趣标签数据 =====================
const INTEREST_TAGS = [
  { name: "数码科技", icon: Laptop, color: "from-blue-500 to-cyan-500", count: "12.3k" },
  { name: "美妆护肤", icon: Palette, color: "from-pink-500 to-rose-500", count: "8.9k" },
  { name: "穿搭时尚", icon: Heart, color: "from-purple-500 to-fuchsia-500", count: "10.2k" },
  { name: "美食探店", icon: Coffee, color: "from-amber-500 to-orange-500", count: "7.5k" },
  { name: "旅行摄影", icon: Camera, color: "from-emerald-500 to-teal-500", count: "6.8k" },
  { name: "运动健身", icon: Bike, color: "from-green-500 to-emerald-500", count: "5.4k" },
  { name: "音乐艺术", icon: Music, color: "from-indigo-500 to-purple-500", count: "4.9k" },
  { name: "游戏电竞", icon: Gamepad, color: "from-red-500 to-orange-500", count: "6.2k" }
];

// ===================== LoginModal 组件 =====================
function LoginModal({ isOpen, onClose, onLogin }: { 
  isOpen: boolean; 
  onClose: () => void; 
  onLogin: { login: (username: string, password: string) => Promise<void>; register: (email: string, username: string, password: string, confirmPassword: string) => Promise<void>; };
}) {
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

// ===================== 轮播图组件 =====================
function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [direction, setDirection] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % CAROUSEL_ITEMS.length);
  }, []);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + CAROUSEL_ITEMS.length) % CAROUSEL_ITEMS.length);
  }, []);

  useEffect(() => {
    if (isAutoPlaying) {
      intervalRef.current = setInterval(nextSlide, 6000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAutoPlaying, nextSlide]);

  const currentItem = CAROUSEL_ITEMS[currentIndex];
  const IconComponent = currentItem.icon;

  return (
    <div className="relative overflow-hidden rounded-3xl mx-4 md:mx-8 mb-8 h-[500px] md:h-[600px] shadow-2xl">
      <div className="absolute inset-0">
        <img 
          src={currentItem.image} 
          alt={currentItem.title}
          className="w-full h-full object-cover"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${currentItem.gradient}`} />
      </div>
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          initial={{ opacity: 0, x: direction * 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -100 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="relative h-full flex items-center justify-center px-8 text-center text-white"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm mb-6">
              <IconComponent className="w-4 h-4" />
              <span className="text-sm font-medium">AI 驱动 · 精准推荐</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4">
              {currentItem.title}
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-3">
              {currentItem.subtitle}
            </p>
            <p className="text-white/70 max-w-2xl mx-auto mb-8">
              {currentItem.description}
            </p>
            
            <div className="flex justify-center gap-8 mb-8">
              {currentItem.stats.map((stat, idx) => (
                <div key={idx} className="text-center">
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-xs text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
            
            <Link
              href={currentItem.ctaLink}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white text-purple-600 font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              {currentItem.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all backdrop-blur-sm"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all backdrop-blur-sm"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
        <div className="flex gap-2">
          {CAROUSEL_ITEMS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => { setDirection(idx > currentIndex ? 1 : -1); setCurrentIndex(idx); }}
              className={`h-2 rounded-full transition-all ${idx === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/50'}`}
            />
          ))}
        </div>
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-all"
        >
          {isAutoPlaying ? <Pause className="w-3 h-3 text-white" /> : <Play className="w-3 h-3 text-white" />}
        </button>
      </div>
    </div>
  );
}

// ===================== 算法卡片组件 =====================
function AlgorithmCard({ algo, index }: { algo: typeof ALGORITHM_HIGHLIGHTS[0]; index: number }) {
  const IconComponent = algo.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-2xl p-5 border border-purple-500/20 hover:border-purple-500/40 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300"
    >
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${algo.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <IconComponent className="w-6 h-6 text-white" />
      </div>
      <h3 className="font-bold text-lg text-white mb-1">{algo.name}</h3>
      <p className="text-sm text-muted-foreground mb-3">{algo.description}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">{algo.metric}</span>
        <span className="text-xs text-muted-foreground">{algo.detail}</span>
      </div>
    </motion.div>
  );
}

// ===================== 兴趣标签组件 =====================
function InterestTag({ tag, index }: { tag: typeof INTEREST_TAGS[0]; index: number }) {
  const IconComponent = tag.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      viewport={{ once: true }}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-4 text-center border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer hover:scale-105"
    >
      <div className={`w-12 h-12 mx-auto rounded-full bg-gradient-to-r ${tag.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
        <IconComponent className="w-6 h-6 text-white" />
      </div>
      <h3 className="font-semibold text-white">{tag.name}</h3>
      <p className="text-xs text-muted-foreground mt-1">{tag.count} 篇内容</p>
      <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/0 via-purple-500/20 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </motion.div>
  );
}

// ===================== 统计计数器组件 =====================
function CountUp({ target, label, suffix = "", color = "purple" }: { target: number; label: string; suffix?: string; color?: string }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start = 0;
          const duration = 2000;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
          return () => clearInterval(timer);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, hasAnimated]);

  const colorMap = {
    purple: "text-purple-400",
    pink: "text-pink-400",
    amber: "text-amber-400",
    emerald: "text-emerald-400",
    blue: "text-blue-400"
  };

  return (
    <div ref={ref} className="text-center">
      <div className={`text-3xl md:text-4xl font-bold ${colorMap[color as keyof typeof colorMap]}`}>
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

// ===================== 主页面组件 =====================
export default function HomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showLoginSuccessTip, setShowLoginSuccessTip] = useState(false);
  
  // 从 store 获取登录方法
  const login = useAppStore((state) => state.login);
  const register = useAppStore((state) => state.register);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const user = useAppStore((state) => state.user);

  useEffect(() => {
    setMounted(true);
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 检查是否刚刚登录成功，显示提示
  useEffect(() => {
    if (isAuthenticated && user) {
      // 检查 sessionStorage 是否已经显示过提示
      const hasShownTip = sessionStorage.getItem('login_success_tip_shown');
      if (!hasShownTip) {
        setShowLoginSuccessTip(true);
        sessionStorage.setItem('login_success_tip_shown', 'true');
        // 3秒后自动隐藏提示
        const timer = setTimeout(() => {
          setShowLoginSuccessTip(false);
        }, 3000);
        return () => clearTimeout(timer);
      }
    } else if (!isAuthenticated) {
      // 用户登出时清除提示标记
      sessionStorage.removeItem('login_success_tip_shown');
    }
  }, [isAuthenticated, user]);

  // 处理注册/登录按钮点击
  const handleAuthClick = () => {
    if (isAuthenticated) {
      router.push('/profile');
    } else {
      setShowLoginModal(true);
    }
  };

  // 处理登录成功关闭弹窗
  const handleLoginModalClose = () => {
    setShowLoginModal(false);
    // 如果登录成功，显示提示
    if (isAuthenticated) {
      setShowLoginSuccessTip(true);
      sessionStorage.setItem('login_success_tip_shown', 'true');
      setTimeout(() => {
        setShowLoginSuccessTip(false);
      }, 3000);
    }
  };

  // 使用本地数据，确保不会是 undefined
  const feed = FEED_DB || [];
  const products = PRODUCTS_DB || [];
  const circles = CIRCLES_DB || [];

  const stats = useMemo(() => ({
    totalContent: feed.length,
    totalProducts: products.length,
    totalCircles: circles.length,
    totalMembers: circles.reduce((sum, c) => sum + (c.memberCount || 0), 0),
  }), [feed, products, circles]);

  // 获取热门内容（前6个）
  const hotFeed = useMemo(() => {
    return [...feed].sort((a, b) => b.stats.likes - a.stats.likes).slice(0, 6);
  }, [feed]);

  // 获取热门商品（前6个）
  const hotProducts = useMemo(() => {
    return [...products].sort((a, b) => b.hot - a.hot).slice(0, 6);
  }, [products]);

  // 获取热门圈层（前6个）
  const hotCircles = useMemo(() => {
    return [...circles].sort((a, b) => b.hot - a.hot).slice(0, 6);
  }, [circles]);

  // 处理圈子点击跳转
  const handleCircleClick = (circleId: string) => {
    router.push(`/community?circle=${circleId}`);
  };

  if (!mounted) {
    return null;
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 overflow-x-hidden">
        {/* 动态光标效果 */}
        <div 
          className="fixed pointer-events-none z-50 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl transition-transform duration-300"
          style={{ transform: `translate(${mousePosition.x - 192}px, ${mousePosition.y - 192}px)` }}
        />

        {/* 登录成功提示 */}
        <AnimatePresence>
          {showLoginSuccessTip && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
            >
              <div className="bg-gradient-to-r from-emerald-500/90 to-teal-500/90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg shadow-emerald-500/30 border border-emerald-400/50">
                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">欢迎回来，{user?.username || '用户'}！</span>
                  <span className="text-sm opacity-90">✨ 继续你的兴趣探索之旅</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 顶部导航栏 - 显示登录状态 */}
        <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-purple-500/20">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              IntU
            </Link>
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <Link 
                    href="/profile" 
                    className="text-sm text-muted-foreground hover:text-purple-400 transition-colors"
                  >
                    个人主页
                  </Link>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/30">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-xs text-white">
                      {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium text-white">{user?.username}</span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleAuthClick}
                  className="text-sm px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                >
                  登录 / 注册
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 轮播图区域 */}
        <section className="pt-6 pb-6">
          <HeroCarousel />
        </section>

        {/* 核心算法展示 - 国奖亮点 */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 mb-4">
                <Brain className="w-4 h-4 text-purple-400" />
                <span className="text-xs text-purple-400 font-medium">核心算法创新</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                技术驱动 · 算法创新
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                6 项核心算法突破，打造业界领先的种草电商推荐系统
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ALGORITHM_HIGHLIGHTS.map((algo, idx) => (
                <AlgorithmCard key={algo.name} algo={algo} index={idx} />
              ))}
            </div>
          </div>
        </section>

        {/* 统计数据看板 */}
        <section className="py-12 px-4 bg-gradient-to-r from-purple-500/10 via-transparent to-pink-500/10">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <CountUp target={stats.totalContent} label="种草内容" suffix="+" color="purple" />
              <CountUp target={stats.totalProducts} label="精选商品" suffix="+" color="pink" />
              <CountUp target={stats.totalCircles} label="兴趣圈层" suffix="+" color="amber" />
              <CountUp target={stats.totalMembers} label="活跃成员" suffix="+" color="emerald" />
            </div>
          </div>
        </section>

        {/* 兴趣标签云 */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-2">探索你的兴趣领域</h2>
              <p className="text-muted-foreground">从 8 大热门兴趣标签开始，发现与你同频的内容</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
              {INTEREST_TAGS.map((tag, idx) => (
                <InterestTag key={tag.name} tag={tag} index={idx} />
              ))}
            </div>
          </div>
        </section>

        {/* Hot Feed Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Flame className="w-6 h-6 text-orange-400" />
                  热门内容
                </h2>
                <p className="text-muted-foreground text-sm mt-1">社区最受欢迎的内容</p>
              </div>
              <Link href="/feed" className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm">
                查看更多 <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotFeed.map((item) => (
                <Link
                  key={item.id}
                  href="/feed"
                  className="group bg-card rounded-xl overflow-hidden border border-purple-500/20 hover:border-purple-500/40 transition-all hover:shadow-lg hover:shadow-purple-500/10"
                >
                  <div className="aspect-video overflow-hidden">
                    <img src={item.cover} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold line-clamp-1 group-hover:text-purple-400 transition-colors">{item.title}</h3>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <img src={item.avatar} alt={item.author} className="w-5 h-5 rounded-full" />
                      <span>{item.author}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span>❤️ {item.stats.likes}</span>
                      <span>💬 {item.stats.comments}</span>
                      <span>👁️ {item.stats.views}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Hot Products Section */}
        <section className="py-16 px-4 bg-purple-500/5">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-amber-400" />
                  热门好物
                </h2>
                <p className="text-muted-foreground text-sm mt-1">大家都在买的好东西</p>
              </div>
              <Link href="/shop" className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm">
                查看更多 <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {hotProducts.map((product) => (
                <Link
                  key={product.id}
                  href="/shop"
                  className="group bg-card rounded-xl overflow-hidden border border-purple-500/20 hover:border-purple-500/40 transition-all p-3 text-center"
                >
                  <div className="aspect-square rounded-lg overflow-hidden">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <h3 className="font-medium text-sm mt-2 line-clamp-1">{product.name}</h3>
                  <div className="text-purple-400 font-bold text-sm mt-1">¥{product.price}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Hot Circles Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Users className="w-6 h-6 text-blue-400" />
                  热门圈层
                </h2>
                <p className="text-muted-foreground text-sm mt-1">找到你的同频伙伴</p>
              </div>
              <Link href="/community" className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm">
                查看更多 <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {hotCircles.map((circle) => (
                <div
                  key={circle.id}
                  onClick={() => handleCircleClick(circle.id)}
                  className="group bg-card rounded-xl overflow-hidden border border-purple-500/20 hover:border-purple-500/40 transition-all p-4 text-center cursor-pointer hover:scale-105 transform duration-300"
                >
                  <div className="w-16 h-16 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center">
                    {circle.avatar ? (
                      <img src={circle.avatar} alt={circle.name} className="w-full h-full object-cover" />
                    ) : (
                      <Crown className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="font-semibold mt-2 group-hover:text-purple-400 transition-colors">{circle.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{circle.memberCount?.toLocaleString() || 0} 成员</p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <Star className="w-3 h-3 text-amber-400" />
                    <span className="text-xs">热度 {circle.hot?.toLocaleString() || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 推荐算法透明度说明 */}
        <section className="py-16 px-4 bg-purple-500/5">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-2xl p-6 border border-purple-500/20 text-center"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 mb-4">
                <Shield className="w-4 h-4 text-purple-400" />
                <span className="text-xs text-purple-400">推荐算法透明度</span>
              </div>
              <h3 className="text-xl font-bold mb-3">你的每一次推荐，我们都完全透明</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-2xl mx-auto">
                IntU 致力于推荐算法的可解释性。你的每一次推荐都基于以下四维因子加权计算：
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { name: "兴趣匹配度", weight: 50, color: "#a78bfa", desc: "余弦相似度计算" },
                  { name: "互动热度", weight: 25, color: "#fbbf24", desc: "点赞+收藏+评论加权" },
                  { name: "时间新鲜度", weight: 15, color: "#34d399", desc: "指数衰减函数" },
                  { name: "协同过滤", weight: 10, color: "#60a5fa", desc: "相似用户行为" },
                ].map((factor) => (
                  <div key={factor.name} className="bg-secondary/20 rounded-xl p-3">
                    <div className="text-lg font-bold" style={{ color: factor.color }}>{factor.weight}%</div>
                    <div className="text-sm font-medium mt-1">{factor.name}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">{factor.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA 行动号召 */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 rounded-3xl p-12 border border-purple-500/30"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/30 mb-6">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-purple-300">加入 IntU 社区</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isAuthenticated ? "继续你的兴趣探索之旅" : "开始你的兴趣探索之旅"}
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto mb-8">
                {isAuthenticated 
                  ? "你已经加入了我们，快去发现更多精彩内容吧！"
                  : `加入 ${stats.totalMembers.toLocaleString()}+ 兴趣同好，发现更多精彩内容，分享你的热爱`
                }
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                {isAuthenticated ? (
                  <Link
                    href="/profile"
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all hover:scale-105"
                  >
                    进入个人主页
                  </Link>
                ) : (
                  <button
                    onClick={handleAuthClick}
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all hover:scale-105"
                  >
                    立即注册 / 登录
                  </button>
                )}
                <Link
                  href="/feed"
                  className="px-8 py-3 rounded-full bg-secondary/50 border border-purple-500/30 font-semibold hover:bg-purple-500/20 transition-all"
                >
                  浏览内容
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 底部 */}
        <footer className="py-8 px-4 border-t border-purple-500/20 text-center">
          <p className="text-sm text-muted-foreground">
            IntU · 兴趣驱动的轻量内容社区与种草电商一体化平台
          </p>
          <p className="text-xs text-muted-foreground/60 mt-2">
            DIEN · AUGRU · LightGCN · MMoE · SHAP · MAML · CLIP
          </p>
        </footer>
      </div>

      {/* 登录模态框 */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={handleLoginModalClose}
        onLogin={{ login, register }}
      />
    </>
  );
}