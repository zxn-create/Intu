// app/shop/page.tsx - 完整版，集成所有算法和功能（已整合 store）

"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import type { Product } from "@/lib/data";
import { useAppStore } from "@/lib/store";  // 添加统一 store
import {
  ShoppingBag, Star, X, ShoppingCart, Sparkles,
  TrendingUp, Package, MessageCircle, Check, Send,
  Heart, Clock, Truck, Shield, Award, Trash2,
  MapPin, CreditCard, Smartphone, CircleCheck, Loader2,
  ThumbsUp, MessageSquare, Share2, ChevronRight,
  Zap, Brain, BarChart3, Target, Globe, Crown,
  Medal, Trophy, Gift, Flame, Gem, Rocket,
  PieChart, TrendingDown, Activity, Bell, User,
  Settings, LogOut, Camera, Video, FileText,
  Users, BookOpen, Coffee, Sun, Moon, Laptop,
  Wifi, Bluetooth, Battery, Volume2, Home, Search
} from "lucide-react";

// ==================== API 配置 ====================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const IMAGE_BASE_URL = "/shop/images/";

// ==================== 本地图片资源 ====================
const LOCAL_IMAGES = {
  "air.jpg": "air.jpg",
  "iphone15.jpg": "iphone15.jpg",
  "索尼.jpg": "索尼.jpg",
  "白色纯白T恤.jpg": "白色纯白T恤.jpg",
  "牛仔直筒裤.jpg": "牛仔直筒裤.jpg",
  "运动休闲鞋.jpg": "运动休闲鞋.jpg",
  "羊毛针织衫.jpg": "羊毛针织衫.jpg",
  "百褶裙.jpg": "百褶裙.jpg",
  "手冲咖啡套装.jpg": "手冲咖啡套装.jpg",
  "空气炸锅.jpg": "空气炸锅.jpg",
  "网红雪平锅.jpg": "网红雪平锅.jpg",
  "落地灯.jpg": "落地灯.jpg",
  "四件套.jpg": "四件套.jpg",
  "香薰加湿器.jpg": "香薰加湿器.jpg",
  "懒人沙发.jpg": "懒人沙发.jpg",
  "户外帐篷.jpg": "户外帐篷.jpg",
  "登山背包.jpg": "登山背包.jpg",
  "冲锋衣.jpg": "冲锋衣.jpg",
  "折叠椅.jpg": "折叠椅.jpg",
};

const getLocalImagePath = (imageName: string): string => {
  const fileName = imageName.split('/').pop() || imageName;
  if (LOCAL_IMAGES[fileName as keyof typeof LOCAL_IMAGES]) {
    return `${IMAGE_BASE_URL}${fileName}`;
  }
  return `${IMAGE_BASE_URL}air.jpg`;
};

const FALLBACK_IMAGE = `${IMAGE_BASE_URL}air.jpg`;

// ==================== 类型定义 ====================
interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  rating: number;
  date: string;
  likes: number;
}

interface GrassNote {
  id: string;
  productId: string;
  title: string;
  author: string;
  avatar: string;
  content: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
}

interface Order {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
  status: "pending" | "paid" | "shipped" | "completed";
  orderTime: string;
}

interface Address {
  id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

interface InterestData {
  interest_weights: Record<string, number>;
  attention_weights: number[];
  recommendations: Array<{
    item_id: string;
    title: string;
    tags: string[];
    reason: string;
    recommendation_score: number;
  }>;
}

interface EvolutionData {
  history: Array<{
    date: string;
    weights: Record<string, number>;
    dominant_interest: string;
    entropy: number;
  }>;
  trends: Record<string, number>;
  prediction: Record<string, number>;
  stability: number;
  dominant_trend: string;
}

interface UserInfo {
  id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  interests: string[];
  stats: {
    posts: number;
    likes: number;
    followers: number;
    following: number;
  };
  checkinStreak: number;
  totalCheckins: number;
  diversityScore: number;
  profile: Record<string, number>;
  joined_circles: string[];
}

interface Circle {
  id: string;
  name: string;
  description: string;
  cover: string;
  memberCount: number;
  joined: boolean;
  tags: string[];
  hot: number;
  level: number;
}

interface Post {
  id: string;
  title: string;
  content: string;
  images: string[];
  videoUrl?: string;
  videoCover?: string;
  tags: string[];
  category: string;
  contentType: string;
  likes: number;
  comments_count: number;
  views: number;
  created_at: string;
  user_name: string;
  user_avatar: string;
  grassScore?: number;
}

interface Topic {
  id: string;
  name: string;
  participants: number;
  icon: string;
  heat: number;
}

// ==================== 本地存储 Keys ====================
const CART_STORAGE_KEY = "intu_shop_cart";
const FAVORITES_STORAGE_KEY = "intu_shop_favorites";
const ORDERS_STORAGE_KEY = "intu_shop_orders";
const ADDRESS_STORAGE_KEY = "intu_shop_address";

// ==================== 统一 API 请求函数（使用 store 的 token）====================
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('intu-token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }
  
  return response.json();
}

// ==================== 商品数据 ====================
const getOriginalProducts = (): Product[] => {
  const digitalProducts: Product[] = [
    {
      id: "d1",
      name: "AirPods Pro 2",
      brand: "Apple",
      price: 1899,
      oldPrice: 1999,
      discount: 5,
      image: getLocalImagePath("air.jpg"),
      category: "数码",
      rating: 4.8,
      sales: 23000,
      grassCount: 1234,
      hot: 98,
      tags: ["无线耳机", "降噪", "苹果"],
      description: "主动降噪，通透模式，自适应音频，续航6小时",
      inCart: false,
      recommendationScore: 0.95,
      grassList: [],
      specs: "主动降噪，续航6小时"
    },
    {
      id: "d2",
      name: "iPhone 15 Pro",
      brand: "Apple",
      price: 7999,
      oldPrice: 8999,
      discount: 11,
      image: getLocalImagePath("iphone15.jpg"),
      category: "数码",
      rating: 4.9,
      sales: 56000,
      grassCount: 3456,
      hot: 99,
      tags: ["5G", "A17 Pro", "钛金属"],
      description: "A17 Pro芯片，钛金属设计，4800万像素主摄",
      inCart: false,
      recommendationScore: 0.98,
      grassList: [],
      specs: "A17 Pro芯片，钛金属，4800万像素"
    },
    {
      id: "d3",
      name: "索尼 WH-1000XM5",
      brand: "Sony",
      price: 2499,
      oldPrice: 2999,
      discount: 16,
      image: getLocalImagePath("索尼.jpg"),
      category: "数码",
      rating: 4.9,
      sales: 32000,
      grassCount: 4567,
      hot: 97,
      tags: ["头戴式", "降噪", "Hi-Res"],
      description: "行业顶级降噪，30小时续航，佩戴舒适",
      inCart: false,
      recommendationScore: 0.94,
      grassList: [],
      specs: "顶级降噪，30小时续航"
    }
  ];

  const fashionProducts: Product[] = [
    {
      id: "f1",
      name: "白色纯棉T恤",
      brand: "UNIQLO",
      price: 79,
      oldPrice: 99,
      discount: 20,
      image: getLocalImagePath("白色纯白T恤.jpg"),
      category: "穿搭",
      rating: 4.6,
      sales: 120000,
      grassCount: 5678,
      hot: 92,
      tags: ["基础款", "纯棉", "百搭"],
      description: "100%纯棉，舒适透气，多色可选",
      inCart: false,
      recommendationScore: 0.88,
      grassList: [],
      specs: "100%纯棉，舒适透气"
    },
    {
      id: "f2",
      name: "牛仔直筒裤",
      brand: "Levi's",
      price: 399,
      oldPrice: 599,
      discount: 33,
      image: getLocalImagePath("牛仔直筒裤.jpg"),
      category: "穿搭",
      rating: 4.7,
      sales: 35000,
      grassCount: 2345,
      hot: 89,
      tags: ["牛仔裤", "直筒", "经典"],
      description: "501经典版型，100%棉，复古水洗",
      inCart: false,
      recommendationScore: 0.85,
      grassList: [],
      specs: "501经典版型，100%棉"
    },
    {
      id: "f3",
      name: "运动休闲鞋",
      brand: "Nike",
      price: 699,
      oldPrice: 899,
      discount: 22,
      image: getLocalImagePath("运动休闲鞋.jpg"),
      category: "穿搭",
      rating: 4.8,
      sales: 42000,
      grassCount: 3456,
      hot: 94,
      tags: ["运动鞋", "Air Max", "复古"],
      description: "气垫缓震，网面透气，复古设计",
      inCart: false,
      recommendationScore: 0.91,
      grassList: [],
      specs: "气垫缓震，网面透气"
    },
    {
      id: "f4",
      name: "羊毛针织衫",
      brand: "ZARA",
      price: 299,
      oldPrice: 459,
      discount: 34,
      image: getLocalImagePath("羊毛针织衫.jpg"),
      category: "穿搭",
      rating: 4.5,
      sales: 21000,
      grassCount: 1234,
      hot: 85,
      tags: ["针织衫", "羊毛", "秋冬"],
      description: "柔软羊毛混纺，修身版型，温暖舒适",
      inCart: false,
      recommendationScore: 0.82,
      grassList: [],
      specs: "羊毛混纺，修身版型"
    },
    {
      id: "f5",
      name: "百褶半身裙",
      brand: "UR",
      price: 189,
      oldPrice: 299,
      discount: 36,
      image: getLocalImagePath("百褶裙.jpg"),
      category: "穿搭",
      rating: 4.6,
      sales: 18000,
      grassCount: 987,
      hot: 83,
      tags: ["半身裙", "百褶", "学院风"],
      description: "高腰设计，A字版型，显瘦遮肉",
      inCart: false,
      recommendationScore: 0.84,
      grassList: [],
      specs: "高腰设计，A字版型"
    }
  ];

  const foodProducts: Product[] = [
    {
      id: "m1",
      name: "手冲咖啡套装",
      brand: "HARIO",
      price: 199,
      oldPrice: 299,
      discount: 33,
      image: getLocalImagePath("手冲咖啡套装.jpg"),
      category: "美食",
      rating: 4.7,
      sales: 12000,
      grassCount: 3456,
      hot: 88,
      tags: ["咖啡", "手冲", "套装"],
      description: "V60滤杯+分享壶+滤纸，入门首选",
      inCart: false,
      recommendationScore: 0.89,
      grassList: [],
      specs: "V60滤杯套装"
    },
    {
      id: "m3",
      name: "空气炸锅",
      brand: "九阳",
      price: 399,
      oldPrice: 599,
      discount: 33,
      image: getLocalImagePath("空气炸锅.jpg"),
      category: "美食",
      rating: 4.8,
      sales: 63000,
      grassCount: 4567,
      hot: 95,
      tags: ["空气炸锅", "低脂", "厨房神器"],
      description: "5.5L大容量，无油煎炸，智能菜单",
      inCart: false,
      recommendationScore: 0.93,
      grassList: [],
      specs: "5.5L大容量，无油煎炸"
    },
    {
      id: "m4",
      name: "网红雪平锅",
      brand: "吉川",
      price: 129,
      oldPrice: 199,
      discount: 35,
      image: getLocalImagePath("网红雪平锅.jpg"),
      category: "美食",
      rating: 4.5,
      sales: 32000,
      grassCount: 2345,
      hot: 83,
      tags: ["雪平锅", "日式", "不锈钢"],
      description: "不锈钢材质，一锅多用，导热快",
      inCart: false,
      recommendationScore: 0.81,
      grassList: [],
      specs: "不锈钢材质，一锅多用"
    }
  ];

  const homeProducts: Product[] = [
    {
      id: "h1",
      name: "北欧落地灯",
      brand: "IKEA",
      price: 299,
      oldPrice: 399,
      discount: 25,
      image: getLocalImagePath("落地灯.jpg"),
      category: "家居",
      rating: 4.7,
      sales: 15000,
      grassCount: 2345,
      hot: 87,
      tags: ["落地灯", "北欧风", "氛围灯"],
      description: "简约设计，暖黄灯光，营造温馨氛围",
      inCart: false,
      recommendationScore: 0.86,
      grassList: [],
      specs: "简约设计，暖黄灯光"
    },
    {
      id: "h2",
      name: "四件套床品",
      brand: "水星家纺",
      price: 299,
      oldPrice: 499,
      discount: 40,
      image: getLocalImagePath("四件套.jpg"),
      category: "家居",
      rating: 4.8,
      sales: 42000,
      grassCount: 5678,
      hot: 92,
      tags: ["床品", "纯棉", "四件套"],
      description: "60支长绒棉，亲肤柔软，多色可选",
      inCart: false,
      recommendationScore: 0.9,
      grassList: [],
      specs: "60支长绒棉"
    },
    {
      id: "h3",
      name: "香薰加湿器",
      brand: "小米",
      price: 129,
      oldPrice: 199,
      discount: 35,
      image: getLocalImagePath("香薰加湿器.jpg"),
      category: "家居",
      rating: 4.6,
      sales: 51000,
      grassCount: 3456,
      hot: 89,
      tags: ["加湿器", "香薰", "智能"],
      description: "4L大容量，静音运行，APP控制",
      inCart: false,
      recommendationScore: 0.88,
      grassList: [],
      specs: "4L大容量，APP控制"
    },
    {
      id: "h4",
      name: "懒人沙发",
      brand: "MUJI",
      price: 899,
      oldPrice: 1299,
      discount: 30,
      image: getLocalImagePath("懒人沙发.jpg"),
      category: "家居",
      rating: 4.7,
      sales: 18000,
      grassCount: 2345,
      hot: 86,
      tags: ["懒人沙发", "豆袋", "休闲"],
      description: "微粒填充，贴合身形，舒适享受",
      inCart: false,
      recommendationScore: 0.84,
      grassList: [],
      specs: "微粒填充，贴合身形"
    }
  ];

  const outdoorProducts: Product[] = [
    {
      id: "o1",
      name: "户外帐篷",
      brand: "Naturehike",
      price: 599,
      oldPrice: 899,
      discount: 33,
      image: getLocalImagePath("户外帐篷.jpg"),
      category: "户外",
      rating: 4.7,
      sales: 8000,
      grassCount: 1234,
      hot: 84,
      tags: ["帐篷", "露营", "防水"],
      description: "自动速开，防风防雨，3-4人用",
      inCart: false,
      recommendationScore: 0.85,
      grassList: [],
      specs: "自动速开，3-4人用"
    },
    {
      id: "o2",
      name: "登山背包",
      brand: "Osprey",
      price: 1299,
      oldPrice: 1699,
      discount: 23,
      image: getLocalImagePath("登山背包.jpg"),
      category: "户外",
      rating: 4.9,
      sales: 5000,
      grassCount: 2345,
      hot: 88,
      tags: ["登山包", "户外背包", "轻量化"],
      description: "背负系统，40L容量，适合长途徒步",
      inCart: false,
      recommendationScore: 0.89,
      grassList: [],
      specs: "背负系统，40L容量"
    },
    {
      id: "o3",
      name: "户外冲锋衣",
      brand: "The North Face",
      price: 1899,
      oldPrice: 2599,
      discount: 26,
      image: getLocalImagePath("冲锋衣.jpg"),
      category: "户外",
      rating: 4.8,
      sales: 12000,
      grassCount: 3456,
      hot: 92,
      tags: ["冲锋衣", "防风", "防水"],
      description: "Gore-Tex面料，防风防水，透气保暖",
      inCart: false,
      recommendationScore: 0.91,
      grassList: [],
      specs: "Gore-Tex面料"
    },
    {
      id: "o4",
      name: "露营折叠椅",
      brand: "Mobi Garden",
      price: 159,
      oldPrice: 259,
      discount: 38,
      image: getLocalImagePath("折叠椅.jpg"),
      category: "户外",
      rating: 4.6,
      sales: 21000,
      grassCount: 4567,
      hot: 86,
      tags: ["折叠椅", "露营", "便携"],
      description: "铝合金框架，牛津布面，承重120kg",
      inCart: false,
      recommendationScore: 0.83,
      grassList: [],
      specs: "铝合金框架，承重120kg"
    }
  ];

  return [...digitalProducts, ...fashionProducts, ...foodProducts, ...homeProducts, ...outdoorProducts];
};

// 生成扩展商品
const getAdditionalProducts = (): Product[] => {
  const products: Product[] = [];
  const categories = ["数码", "穿搭", "美食", "家居", "户外"];
  const brands = {
    数码: ["Apple", "小米", "华为", "三星", "索尼", "联想", "戴尔", "惠普", "ROG", "一加"],
    穿搭: ["Nike", "Adidas", "UNIQLO", "ZARA", "Levi's", "UR", "GUCCI", "Prada", "Supreme", "Converse"],
    美食: ["三只松鼠", "良品铺子", "海底捞", "星巴克", "元气森林", "农夫山泉", "蒙牛", "伊利", "德芙", "奥利奥"],
    家居: ["IKEA", "MUJI", "水星家纺", "小米有品", "源氏木语", "全友", "顾家", "美的", "格力", "海尔"],
    户外: ["The North Face", "Columbia", "始祖鸟", "Osprey", "Naturehike", "骆驼", "探路者", "凯乐石", "迪卡侬", "Salomon"]
  };
  const nameTemplates = {
    数码: ["智能手机", "蓝牙耳机", "智能手表", "平板电脑", "游戏本", "显示器", "机械键盘", "无线鼠标", "移动电源", "数据线"],
    穿搭: ["圆领T恤", "牛仔裤", "运动鞋", "卫衣", "夹克", "连衣裙", "半身裙", "棒球帽", "双肩包", "围巾"],
    美食: ["坚果礼盒", "巧克力", "曲奇饼干", "方便面", "自热火锅", "酸奶", "果汁", "咖啡豆", "茶叶", "蜂蜜"],
    家居: ["布艺沙发", "双人床", "乳胶枕", "落地灯", "地毯", "窗帘", "收纳盒", "香薰", "餐具套装", "水杯"],
    户外: ["登山帐篷", "睡袋", "登山杖", "冲锋衣", "徒步鞋", "户外背包", "折叠椅", "露营灯", "水壶", "急救包"]
  };
  
  let idCounter = 100;
  for (const category of categories) {
    const categoryBrands = brands[category as keyof typeof brands];
    const categoryNames = nameTemplates[category as keyof typeof nameTemplates];
    for (let i = 0; i < 30; i++) {
      const brand = categoryBrands[i % categoryBrands.length];
      const name = categoryNames[i % categoryNames.length];
      const price = category === "数码" ? 500 + Math.random() * 8000 :
                    category === "穿搭" ? 50 + Math.random() * 1500 :
                    category === "美食" ? 20 + Math.random() * 500 :
                    category === "家居" ? 30 + Math.random() * 3000 :
                    50 + Math.random() * 2000;
      const oldPrice = price * (1 + Math.random() * 0.5);
      const discount = Math.floor((1 - price / oldPrice) * 100);
      
      products.push({
        id: `${category[0]}${idCounter++}`,
        name: `${brand} ${name}`,
        brand: brand,
        price: Math.floor(price),
        oldPrice: Math.floor(oldPrice),
        discount: discount > 0 ? discount : undefined,
        image: `https://picsum.photos/id/${Math.floor(Math.random() * 200) + 1}/400/400`,
        category: category,
        rating: 3.5 + Math.random() * 1.5,
        sales: Math.floor(Math.random() * 50000) + 100,
        grassCount: Math.floor(Math.random() * 5000) + 10,
        hot: Math.floor(Math.random() * 100),
        tags: ["热门", "推荐", "精选"].slice(0, Math.floor(Math.random() * 3) + 1),
        description: `这是一款${brand}出品的${name}，品质优良，值得购买。`,
        inCart: false,
        recommendationScore: 0.6 + Math.random() * 0.35,
        grassList: [],
        specs: "标准规格"
      });
    }
  }
  return products;
};

const getAllProducts = (): Product[] => {
  return [...getOriginalProducts(), ...getAdditionalProducts()];
};

// ==================== 种草笔记数据 ====================
const getGrassNotes = (): GrassNote[] => {
  return [
    { id: "g1", productId: "d1", title: "AirPods Pro 2 使用体验", author: "数码达人", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user1", content: "降噪效果太棒了！地铁上完全听不到噪音，音质也比上一代提升明显。", likes: 234, comments: 45, isLiked: false },
    { id: "g2", productId: "d1", title: "苹果生态无缝连接", author: "果粉日常", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user2", content: "配合iPhone使用简直是天作之合，切换设备超级流畅！", likes: 189, comments: 32, isLiked: false },
    { id: "g3", productId: "f1", title: "夏天必备的白T恤", author: "穿搭博主", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user3", content: "面料很舒服，版型也很好，已经回购三次了！", likes: 456, comments: 89, isLiked: false },
    { id: "g4", productId: "o1", title: "露营体验分享", author: "户外玩家", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user4", content: "帐篷搭建很方便，空间也够大，防水效果很好。", likes: 312, comments: 45, isLiked: false },
    { id: "g5", productId: "m1", title: "咖啡爱好者的首选", author: "咖啡控", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user5", content: "手冲咖啡套装质感很好，冲出来的咖啡香气四溢。", likes: 567, comments: 123, isLiked: false },
    { id: "g6", productId: "h1", title: "氛围感拉满的落地灯", author: "家居美学", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user6", content: "灯光很温馨，放在客厅瞬间提升了整个家的格调。", likes: 278, comments: 67, isLiked: false },
  ];
};

// ==================== 子组件 ====================

// 兴趣雷达图组件
function InterestRadarChart({ weights, onInterestClick }: { weights: Record<string, number>; onInterestClick?: (interest: string) => void }) {
  const interests = Object.keys(weights).slice(0, 6);
  const maxWeight = Math.max(...Object.values(weights), 0.5);
  
  return (
    <div className="relative w-full h-64">
      <svg viewBox="0 0 300 280" className="w-full h-full">
        {/* 背景网格 */}
        {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, i) => (
          <polygon
            key={i}
            points={interests.map((_, idx) => {
              const angle = (idx * 2 * Math.PI / interests.length) - Math.PI / 2;
              const r = 100 * level;
              const x = 150 + r * Math.cos(angle);
              const y = 140 + r * Math.sin(angle);
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke={`rgba(139, 92, 246, ${0.1 + level * 0.1})`}
            strokeWidth="1"
          />
        ))}
        
        {/* 轴线 */}
        {interests.map((_, idx) => {
          const angle = (idx * 2 * Math.PI / interests.length) - Math.PI / 2;
          const x = 150 + 100 * Math.cos(angle);
          const y = 140 + 100 * Math.sin(angle);
          return <line key={idx} x1="150" y1="140" x2={x} y2={y} stroke="#8b5cf620" strokeWidth="1" />;
        })}
        
        {/* 数据区域 */}
        <polygon
          points={interests.map((interest, idx) => {
            const angle = (idx * 2 * Math.PI / interests.length) - Math.PI / 2;
            const r = 100 * (weights[interest] / maxWeight);
            const x = 150 + r * Math.cos(angle);
            const y = 140 + r * Math.sin(angle);
            return `${x},${y}`;
          }).join(' ')}
          fill="url(#radarGradient)"
          fillOpacity="0.5"
          stroke="#8b5cf6"
          strokeWidth="2"
        />
        
        {/* 数据点 */}
        {interests.map((interest, idx) => {
          const angle = (idx * 2 * Math.PI / interests.length) - Math.PI / 2;
          const r = 100 * (weights[interest] / maxWeight);
          const x = 150 + r * Math.cos(angle);
          const y = 140 + r * Math.sin(angle);
          return (
            <g key={idx}>
              <circle cx={x} cy={y} r="4" fill="#8b5cf6" className="cursor-pointer hover:r-6 transition-all" onClick={() => onInterestClick?.(interest)} />
              <text x={150 + 115 * Math.cos(angle)} y={140 + 115 * Math.sin(angle)} textAnchor="middle" fontSize="10" fill="#a78bfa" className="cursor-pointer hover:fill-purple-400" onClick={() => onInterestClick?.(interest)}>
                {interest}
              </text>
            </g>
          );
        })}
        
        <defs>
          <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* 图例 */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 text-xs">
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span>兴趣强度</span></div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-pink-500"></div><span>推荐倾向</span></div>
      </div>
    </div>
  );
}

// 兴趣演化曲线图
function InterestEvolutionChart({ history, onPointClick }: { history: EvolutionData['history']; onPointClick?: (date: string) => void }) {
  if (!history.length) return <div className="text-center text-gray-400 py-8">暂无演化数据，开始浏览商品吧~</div>;
  
  const dominantInterests = history.map(h => h.dominant_interest);
  const uniqueInterests = [...new Set(dominantInterests)];
  const colors = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
  
  const height = 150;
  const width = 500;
  const padding = { top: 20, bottom: 30, left: 40, right: 20 };
  const graphHeight = height - padding.top - padding.bottom;
  
  const points = history.map((h, idx) => ({
    x: padding.left + (idx / (history.length - 1)) * (width - padding.left - padding.right),
    y: padding.top + graphHeight * (1 - h.entropy),
    date: h.date,
    interest: h.dominant_interest,
    entropy: h.entropy
  }));
  
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  
  return (
    <div className="relative w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: 400 }}>
        {/* 网格线 */}
        {[0, 0.25, 0.5, 0.75, 1].map((level) => (
          <line key={level} x1={padding.left} y1={padding.top + graphHeight * (1 - level)} x2={width - padding.right} y2={padding.top + graphHeight * (1 - level)} stroke="#374151" strokeWidth="0.5" strokeDasharray="4" />
        ))}
        
        {/* Y轴标签 */}
        <text x={padding.left - 5} y={padding.top} textAnchor="end" fontSize="8" fill="#6b7280">高</text>
        <text x={padding.left - 5} y={padding.top + graphHeight} textAnchor="end" fontSize="8" fill="#6b7280">低</text>
        
        {/* 曲线 */}
        <path d={pathD} fill="none" stroke="url(#evolutionGradient)" strokeWidth="2" />
        
        {/* 数据点 */}
        {points.map((p, i) => (
          <g key={i} className="cursor-pointer" onClick={() => onPointClick?.(p.date)}>
            <circle cx={p.x} cy={p.y} r="3" fill={colors[uniqueInterests.indexOf(p.interest) % colors.length]} />
            <title>{`${p.date}: ${p.interest} (熵值: ${p.entropy.toFixed(2)})`}</title>
          </g>
        ))}
        
        {/* X轴标签 */}
        {history.map((h, i) => {
          if (i % Math.ceil(history.length / 5) === 0) {
            return <text key={i} x={padding.left + (i / (history.length - 1)) * (width - padding.left - padding.right)} y={height - 5} textAnchor="middle" fontSize="8" fill="#6b7280">{h.date.slice(5)}</text>;
          }
          return null;
        })}
        
        <defs>
          <linearGradient id="evolutionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// 用户成长等级组件
function UserLevelCard({ user, onCheckin }: { user: UserInfo | null; onCheckin: () => Promise<void> }) {
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [lastCheckin, setLastCheckin] = useState<string | null>(null);
  
  if (!user) return null;
  
  const level = Math.min(10, Math.floor(user.totalCheckins / 7) + 1);
  const nextLevelExp = level * 7;
  const currentExp = user.totalCheckins % 7;
  const expPercent = (currentExp / nextLevelExp) * 100;
  
  const levelNames: Record<number, { name: string; icon: string; color: string }> = {
    1: { name: "种草新手", icon: "🌱", color: "#10b981" },
    2: { name: "种草达人", icon: "🌿", color: "#34d399" },
    3: { name: "种草能手", icon: "✨", color: "#60a5fa" },
    4: { name: "种草专家", icon: "⭐", color: "#f59e0b" },
    5: { name: "种草大师", icon: "🏆", color: "#f97316" },
    6: { name: "种草王者", icon: "👑", color: "#ef4444" },
    7: { name: "种草传奇", icon: "💎", color: "#ec4899" },
    8: { name: "种草之神", icon: "🌟", color: "#8b5cf6" },
    9: { name: "种草霸主", icon: "⚡", color: "#d946ef" },
    10: { name: "种草至尊", icon: "🔥", color: "#f43f5e" },
  };
  
  const levelInfo = levelNames[Math.min(level, 10)] || levelNames[1];
  
  const handleCheckin = async () => {
    if (checkinLoading || lastCheckin === new Date().toDateString()) return;
    setCheckinLoading(true);
    await onCheckin();
    setLastCheckin(new Date().toDateString());
    setCheckinLoading(false);
  };
  
  return (
    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
          {levelInfo.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">{user.username}</span>
            <span className="text-xs text-purple-300">Lv.{level}</span>
          </div>
          <div className="text-xs text-purple-300">{levelInfo.name}</div>
          <div className="mt-1 h-1.5 bg-purple-500/30 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full" style={{ width: `${expPercent}%` }} />
          </div>
          <div className="text-[10px] text-purple-300 mt-0.5">{currentExp}/{nextLevelExp} 经验值</div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div><div className="text-purple-300">签到天数</div><div className="text-white font-bold">{user.totalCheckins}</div></div>
        <div><div className="text-purple-300">连续签到</div><div className="text-white font-bold">{user.checkinStreak}天</div></div>
        <div><div className="text-purple-300">兴趣广度</div><div className="text-white font-bold">{(user.diversityScore * 100).toFixed(0)}%</div></div>
      </div>
      
      <button
        onClick={handleCheckin}
        disabled={checkinLoading || lastCheckin === new Date().toDateString()}
        className={`w-full mt-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1 ${
          lastCheckin === new Date().toDateString()
            ? "bg-purple-500/30 text-purple-300 cursor-default"
            : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
        }`}
      >
        {checkinLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Gift className="w-3 h-3" />}
        {lastCheckin === new Date().toDateString() ? "今日已签到" : "每日签到"}
      </button>
    </div>
  );
}

// 推荐内容卡片
function RecommendationCard({ post, onLike, onSave }: { post: Post; onLike?: (id: string) => void; onSave?: (id: string) => void }) {
  const [liked, setLiked] = useState(false);
  
  return (
    <div className="bg-gray-800/50 rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer">
      <div className="aspect-video bg-cover bg-center" style={{ backgroundImage: `url(${post.images?.[0] || 'https://picsum.photos/id/100/400/300'})` }} />
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${post.user_avatar})` }} />
          <span className="text-xs text-gray-400">{post.user_name}</span>
          {post.grassScore && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500/30 text-purple-300">{post.grassScore}分</span>}
        </div>
        <h3 className="text-sm font-semibold line-clamp-2 mb-1">{post.title}</h3>
        <div className="flex flex-wrap gap-1 mb-2">
          {post.tags.slice(0, 2).map(tag => <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">#{tag}</span>)}
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1 hover:text-purple-400 transition-colors" onClick={(e) => { e.stopPropagation(); setLiked(!liked); onLike?.(post.id); }}>
              <ThumbsUp className={`w-3 h-3 ${liked ? "fill-purple-500 text-purple-500" : ""}`} />
              {post.likes + (liked ? 1 : 0)}
            </button>
            <button className="flex items-center gap-1 hover:text-purple-400 transition-colors" onClick={(e) => { e.stopPropagation(); onSave?.(post.id); }}>
              <BookOpen className="w-3 h-3" />
              {post.comments_count}
            </button>
          </div>
          <span>{post.views}浏览</span>
        </div>
      </div>
    </div>
  );
}

// 圈子卡片
function CircleCard({ circle, onJoin, onLeave }: { circle: Circle; onJoin: (id: string) => void; onLeave: (id: string) => void }) {
  const levelColors: Record<number, string> = { 1: "#10b981", 2: "#34d399", 3: "#60a5fa", 4: "#f59e0b", 5: "#ef4444" };
  
  // 构建完整的图片 URL
  const getImageUrl = (url: string) => {
    if (!url) return 'https://picsum.photos/id/0/600/300';
    if (url.startsWith('http')) return url;
    // 如果是相对路径，加上后端地址
    return `${API_BASE_URL}${url}`;
  };
  
  return (
    <div className="bg-gray-800/30 rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300">
      <div className="h-24 bg-cover bg-center relative" style={{ backgroundImage: `url(${getImageUrl(circle.cover)})` }}>
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
        <div className="absolute bottom-1 left-2 text-xs text-white/80">{circle.memberCount}人</div>
        {circle.level && <div className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center text-xs" style={{ color: levelColors[circle.level] }}>Lv.{circle.level}</div>}
      </div>
      <div className="p-2">
        <h3 className="text-sm font-semibold">{circle.name}</h3>
        <p className="text-xs text-gray-400 line-clamp-2">{circle.description}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {circle.tags.slice(0, 2).map(tag => <span key={tag} className="text-[10px] px-1 py-0.5 rounded bg-purple-500/20 text-purple-300">#{tag}</span>)}
        </div>
        <button
          onClick={() => circle.joined ? onLeave(circle.id) : onJoin(circle.id)}
          className={`w-full mt-2 py-1 rounded-lg text-xs font-medium transition-all ${
            circle.joined ? "bg-purple-500/20 text-purple-300" : "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
          }`}
        >
          {circle.joined ? "已加入" : "+ 加入圈子"}
        </button>
      </div>
    </div>
  );
}
// 热门话题卡片
function TopicCard({ topic, onClick }: { topic: Topic; onClick?: (name: string) => void }) {
  const heatColor = topic.heat > 90 ? "#ef4444" : topic.heat > 80 ? "#f59e0b" : "#8b5cf6";
  
  return (
    <div className="bg-gray-800/30 rounded-xl p-2.5 flex items-center gap-2 cursor-pointer hover:bg-gray-800/50 transition-colors" onClick={() => onClick?.(topic.name)}>
      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-lg">{topic.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{topic.name}</div>
        <div className="text-[10px] text-gray-400">{topic.participants}人参与</div>
      </div>
      <div className="text-right">
        <div className="text-xs" style={{ color: heatColor }}>🔥 {topic.heat}</div>
      </div>
    </div>
  );
}

// 种草笔记组件
function GrassNoteList({ notes, onLike, onComment }: { notes: GrassNote[]; onLike: (noteId: string) => void; onComment: (noteId: string) => void }) {
  const [showCommentInput, setShowCommentInput] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  
  if (notes.length === 0) {
    return <div className="text-center py-8 text-gray-400"><Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" /><p className="text-sm">暂无种草笔记</p></div>;
  }
  
  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <div key={note.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${note.avatar})` }} />
            <div><div className="font-medium text-sm">{note.author}</div><div className="text-xs text-purple-500">{note.title}</div></div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{note.content}</p>
          <div className="flex items-center gap-4 text-xs">
            <button onClick={() => onLike(note.id)} className={`flex items-center gap-1 transition-all ${note.isLiked ? "text-purple-500" : "text-gray-400 hover:text-purple-500"}`}>
              <ThumbsUp className={`w-3.5 h-3.5 ${note.isLiked ? "fill-purple-500" : ""}`} />{note.likes + (note.isLiked ? 1 : 0)}
            </button>
            <button onClick={() => setShowCommentInput(showCommentInput === note.id ? null : note.id)} className="flex items-center gap-1 text-gray-400 hover:text-purple-500 transition-all">
              <MessageSquare className="w-3.5 h-3.5" />{note.comments}
            </button>
            <button className="flex items-center gap-1 text-gray-400 hover:text-purple-500 transition-all"><Share2 className="w-3.5 h-3.5" />分享</button>
          </div>
          {showCommentInput === note.id && (
            <div className="mt-3 flex gap-2">
              <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="写下你的评论..." className="flex-1 p-2 rounded-lg bg-white dark:bg-gray-700 text-sm" onKeyPress={(e) => e.key === "Enter" && onComment(note.id)} />
              <button onClick={() => onComment(note.id)} className="px-3 py-2 rounded-lg bg-purple-500 text-white text-sm">发送</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// 订单成功模态框
function OrderSuccessModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl p-6 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"><CircleCheck className="w-8 h-8 text-green-500" /></div>
        <h2 className="text-xl font-bold mb-2">下单成功！</h2>
        <p className="text-gray-500 text-sm mb-4">订单号：{order.id}</p>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4 text-left">
          <p className="text-sm">商品：{order.productName}</p><p className="text-sm">数量：{order.quantity}</p>
          <p className="text-sm font-bold text-amber-400">金额：¥{order.total}</p><p className="text-xs text-gray-400 mt-2">下单时间：{order.orderTime}</p>
        </div>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-purple-500 text-white font-semibold text-sm">返回商城</button>
      </div>
    </div>
  );
}

// 下单模态框
function CheckoutModal({ product, onClose, onSuccess, cartItems, onClearFromCart }: { product?: Product; onClose: () => void; onSuccess: (order: Order) => void; cartItems?: string[]; onClearFromCart?: (productId: string) => void }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({});
  
  useEffect(() => {
    const saved = localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (saved) {
      const addrList = JSON.parse(saved);
      setAddresses(addrList);
      setSelectedAddress(addrList.find(a => a.isDefault) || addrList[0] || null);
    } else {
      const defaultAddr: Address = { id: "addr1", name: "张三", phone: "13800138000", province: "广东省", city: "深圳市", district: "南山区", detail: "科技园科技路1号", isDefault: true };
      setAddresses([defaultAddr]);
      setSelectedAddress(defaultAddr);
    }
  }, []);
  
  const total = (product?.price || 0) * quantity;
  
  const handleSubmit = () => {
    if (!selectedAddress) { alert("请选择收货地址"); return; }
    if (!product) { alert("商品信息错误"); return; }
    setIsSubmitting(true);
    setTimeout(() => {
      const order: Order = { id: `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`, productId: product.id, productName: product.name, productImage: product.image, price: product.price, quantity: quantity, total: total, status: "pending", orderTime: new Date().toLocaleString() };
      onSuccess(order);
      if (onClearFromCart) onClearFromCart(product.id);
      setIsSubmitting(false);
    }, 1500);
  };
  
  if (!product) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800"><h2 className="text-lg font-semibold">确认订单</h2><button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"><X className="w-4 h-4" /></button></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3"><h3 className="font-medium text-sm flex items-center gap-1"><MapPin className="w-4 h-4" /> 收货地址</h3><button onClick={() => setShowAddressForm(!showAddressForm)} className="text-xs text-purple-500">+ 新增地址</button></div>
            {showAddressForm && (<div className="mb-3 p-3 bg-white dark:bg-gray-700 rounded-lg space-y-2"><input type="text" placeholder="收货人" className="w-full p-2 rounded-lg border" onChange={(e) => setNewAddress({...newAddress, name: e.target.value})} /><input type="text" placeholder="手机号" className="w-full p-2 rounded-lg border" onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})} /><input type="text" placeholder="详细地址" className="w-full p-2 rounded-lg border" onChange={(e) => setNewAddress({...newAddress, detail: e.target.value})} /><button onClick={() => { const addr: Address = { id: `addr${Date.now()}`, name: newAddress.name || "", phone: newAddress.phone || "", province: "广东省", city: "深圳市", district: "南山区", detail: newAddress.detail || "", isDefault: addresses.length === 0 }; const newAddresses = [...addresses, addr]; setAddresses(newAddresses); setSelectedAddress(addr); localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(newAddresses)); setShowAddressForm(false); setNewAddress({}); }} className="w-full py-2 rounded-lg bg-purple-500 text-white text-sm">保存地址</button></div>)}
            <div className="space-y-2 max-h-48 overflow-y-auto">{addresses.map(addr => (<div key={addr.id} className={`p-3 rounded-lg cursor-pointer transition-all ${selectedAddress?.id === addr.id ? "bg-purple-500/10 border border-purple-500" : "bg-white dark:bg-gray-700 border border-gray-200"}`} onClick={() => setSelectedAddress(addr)}><div className="flex items-center justify-between"><div><span className="font-medium text-sm">{addr.name}</span> <span className="text-xs text-gray-500">{addr.phone}</span></div>{addr.isDefault && <span className="text-xs text-purple-500">默认</span>}</div><p className="text-xs text-gray-500 mt-1">{addr.province}{addr.city}{addr.district}{addr.detail}</p></div>))}</div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4"><h3 className="font-medium text-sm mb-3 flex items-center gap-1"><Package className="w-4 h-4" /> 商品信息</h3><div className="flex gap-3"><div className="w-20 h-20 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${product.image})` }} /><div className="flex-1"><div className="font-medium text-sm">{product.name}</div><div className="text-xs text-gray-500">{product.brand}</div><div className="flex items-center justify-between mt-2"><span className="text-sm font-bold text-amber-400">¥{product.price}</span><div className="flex items-center gap-2"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">-</button><span className="text-sm">{quantity}</span><button onClick={() => setQuantity(quantity + 1)} className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">+</button></div></div></div></div></div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4"><div className="flex justify-between text-sm mb-2"><span className="text-gray-500">商品金额</span><span>¥{product.price} × {quantity}</span></div><div className="flex justify-between text-sm mb-2"><span className="text-gray-500">运费</span><span>¥0</span></div><div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200"><span>实付金额</span><span className="text-amber-400">¥{total}</span></div></div>
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-gray-800"><button onClick={handleSubmit} disabled={isSubmitting} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50">{isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}{isSubmitting ? "下单中..." : `确认支付 ¥${total}`}</button></div>
      </div>
    </div>
  );
}

// 登录模态框
function LoginModal({ onClose, onLoginSuccess }: { onClose: () => void; onLoginSuccess: (user: UserInfo) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      let result;
      if (isLogin) {
        result = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
      } else {
        result = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, username, password, confirm_password: password }),
        });
      }
      if (result.access_token) {
        localStorage.setItem('intu-token', result.access_token);
        const user = await apiRequest('/api/auth/current');
        if (user) onLoginSuccess(user);
        onClose();
      } else {
        setError(result.detail || "操作失败");
      }
    } catch (err: any) {
      setError(err.message || "网络错误");
    }
    setLoading(false);
  };
  
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 w-full max-w-md rounded-2xl p-6 border border-purple-500/30" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{isLogin ? "登录" : "注册"}</h2><button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button></div>
        <div className="space-y-4">
          <input type="text" placeholder="用户名" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700 focus:border-purple-500 outline-none" />
          {!isLogin && <input type="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700 focus:border-purple-500 outline-none" />}
          <input type="password" placeholder="密码" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700 focus:border-purple-500 outline-none" onKeyPress={(e) => e.key === "Enter" && handleSubmit()} />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button onClick={handleSubmit} disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold flex items-center justify-center gap-2">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{isLogin ? "登录" : "注册"}</button>
          <p className="text-center text-sm text-gray-400">{isLogin ? "还没有账号？" : "已有账号？"}<button onClick={() => { setIsLogin(!isLogin); setError(""); }} className="text-purple-400 ml-1">{isLogin ? "立即注册" : "去登录"}</button></p>
        </div>
      </div>
    </div>
  );
}

// 用户中心模态框
function UserCenterModal({ user, onClose, onUpdate, onLogout }: { user: UserInfo | null; onClose: () => void; onUpdate: () => void; onLogout: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || "");
  const [interests, setInterests] = useState<string[]>(user?.interests || []);
  
  const interestOptions = ["科技", "数码", "美妆", "穿搭", "美食", "旅行", "健身", "宠物", "家居", "音乐", "摄影", "读书"];
  
  const handleSave = async () => {
    await apiRequest('/api/user/profile', {
      method: 'POST',
      body: JSON.stringify({ bio, interests }),
    });
    onUpdate();
    setIsEditing(false);
  };
  
  if (!user) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 w-full max-w-md rounded-2xl p-6 border border-purple-500/30" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold">个人中心</h2><button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button></div>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-cover bg-center border-2 border-purple-500" style={{ backgroundImage: `url(${user.avatar})` }} />
          <div><div className="font-bold text-lg">{user.username}</div><div className="text-sm text-gray-400">{user.email}</div></div>
        </div>
        {isEditing ? (
          <div className="space-y-4">
            <textarea placeholder="个人简介" value={bio} onChange={(e) => setBio(e.target.value)} className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700" rows={3} />
            <div><div className="text-sm text-gray-400 mb-2">兴趣爱好</div><div className="flex flex-wrap gap-2">{interestOptions.map(opt => (<button key={opt} onClick={() => setInterests(prev => prev.includes(opt) ? prev.filter(i => i !== opt) : [...prev, opt])} className={`px-3 py-1 rounded-full text-sm transition-all ${interests.includes(opt) ? "bg-purple-500 text-white" : "bg-gray-800 text-gray-400"}`}>{opt}</button>))}</div></div>
            <div className="flex gap-2"><button onClick={handleSave} className="flex-1 py-2 rounded-xl bg-purple-500 text-white">保存</button><button onClick={() => setIsEditing(false)} className="flex-1 py-2 rounded-xl bg-gray-800 text-gray-400">取消</button></div>
          </div>
        ) : (
          <div className="space-y-4">
            <div><div className="text-sm text-gray-400">个人简介</div><p className="text-sm">{user.bio || "这个用户很懒，还没有写简介~"}</p></div>
            <div><div className="text-sm text-gray-400">兴趣爱好</div><div className="flex flex-wrap gap-2 mt-1">{user.interests.length ? user.interests.map(i => <span key={i} className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs">{i}</span>) : <span className="text-sm text-gray-500">暂无</span>}</div></div>
            <div className="grid grid-cols-3 gap-3 text-center pt-2 border-t border-gray-800">
              <div><div className="text-purple-400 font-bold">{user.stats.posts}</div><div className="text-xs text-gray-500">笔记</div></div>
              <div><div className="text-purple-400 font-bold">{user.stats.likes}</div><div className="text-xs text-gray-500">获赞</div></div>
              <div><div className="text-purple-400 font-bold">{user.stats.followers}</div><div className="text-xs text-gray-500">粉丝</div></div>
            </div>
            <div className="flex gap-2 pt-2"><button onClick={() => setIsEditing(true)} className="flex-1 py-2 rounded-xl bg-gray-800 text-gray-400">编辑资料</button><button onClick={onLogout} className="flex-1 py-2 rounded-xl bg-red-500/20 text-red-400">退出登录</button></div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== 主页面组件 ====================
export default function ShopPage() {
  // 从 store 获取用户信息和认证方法
  const storeUser = useAppStore((state) => state.user);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const storeLogin = useAppStore((state) => state.login);
  const storeRegister = useAppStore((state) => state.register);
  const storeLogout = useAppStore((state) => state.logout);
  const fetchUserData = useAppStore((state) => state.fetchUserData);
  const storeRecordInteraction = useAppStore((state) => state.recordInteraction);
  
  // 本地状态
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [grassNotesState, setGrassNotesState] = useState<GrassNote[]>([]);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [category, setCategory] = useState("全部");
  const [sortBy, setSortBy] = useState<SortMode>("recommend");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [showFavoritesList, setShowFavoritesList] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  
  // 算法相关状态
  const [interestWeights, setInterestWeights] = useState<Record<string, number>>({});
  const [evolutionData, setEvolutionData] = useState<EvolutionData | null>(null);
  const [recommendations, setRecommendations] = useState<Post[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [showInterestPanel, setShowInterestPanel] = useState(false);
  const [showUserCenter, setShowUserCenter] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  
  // 交互历史记录（用于算法训练）
  const interactionHistoryRef = useRef<Array<{ tag: string; action: string; timestamp: string }>>([]);
  
  // 同步 store 中的 user 到本地 state
  useEffect(() => {
    if (storeUser) {
      setUser(storeUser as UserInfo);
    }
  }, [storeUser]);
  
  // 加载本地数据
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) setCartItems(JSON.parse(savedCart));
    const savedFav = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (savedFav) setFavorites(JSON.parse(savedFav));
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);
  
  // 加载商品
  useEffect(() => {
    const allProducts = getAllProducts();
    const productsWithState = allProducts.map(p => ({ ...p, inCart: cartItems.includes(p.id) }));
    setProducts(productsWithState);
    const allGrassNotes = getGrassNotes();
    setGrassNotesState(allGrassNotes);
  }, [cartItems]);
  
  // 加载兴趣数据和推荐
  const loadInterestData = useCallback(async () => {
    if (user) {
      try {
        const interestData = await apiRequest('/api/interest/predict', {
          method: 'POST',
          body: JSON.stringify({ user_id: user.id, behavior_seq: interactionHistoryRef.current }),
        });
        if (interestData.interest_weights) setInterestWeights(interestData.interest_weights);
        
        const evolution = await apiRequest(`/api/interest/evolution/${user.id}?days=30`);
        if (evolution.history) setEvolutionData(evolution);
      } catch (error) {
        console.error('Failed to load interest data:', error);
        setInterestWeights({ "数码": 0.35, "美妆": 0.25, "家居": 0.15, "穿搭": 0.12, "美食": 0.08, "旅行": 0.05 });
      }
    } else {
      setInterestWeights({ "数码": 0.35, "美妆": 0.25, "家居": 0.15, "穿搭": 0.12, "美食": 0.08, "旅行": 0.05 });
    }
    
    setIsLoadingRecommendations(true);
    try {
      const recs = await apiRequest('/api/recommend/personalized', { method: 'POST' });
      setRecommendations(recs.recommendations || []);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    }
    setIsLoadingRecommendations(false);
    
    try {
      const circlesData = await apiRequest('/api/circles');
      setCircles(circlesData.circles || []);
      
      const topicsData = await apiRequest('/api/topics/hot');
      setTopics(topicsData.topics || []);
    } catch (error) {
      console.error('Failed to load circles/topics:', error);
    }
  }, [user]);
  
  useEffect(() => {
    loadInterestData();
  }, [loadInterestData]);
  
  // 在组件挂载时尝试恢复登录状态
  useEffect(() => {
    const initAuth = async () => {
      if (!isAuthenticated && !storeUser) {
        const token = localStorage.getItem('intu-token');
        if (token) {
          await fetchUserData();
        }
      }
    };
    initAuth();
  }, [isAuthenticated, storeUser, fetchUserData]);
  
  // 记录交互
  const recordInteraction = useCallback(async (tag: string, action: string) => {
    const delta = action === "purchase" ? 0.1 : action === "like" ? 0.08 : action === "view" ? 0.03 : 0.02;
    interactionHistoryRef.current.push({ tag, action, timestamp: new Date().toISOString() });
    if (interactionHistoryRef.current.length > 200) interactionHistoryRef.current.shift();
    await apiRequest('/api/interaction', {
      method: 'POST',
      body: JSON.stringify({ tag, action, delta }),
    }).catch(() => {});
  }, []);
  
  // 处理点击兴趣标签
  const handleInterestClick = (interest: string) => {
    setCategory(interest);
    recordInteraction(interest, "click");
    showToast(`探索 ${interest} 相关内容`);
  };
  
  // 购物车操作
  const updateCart = (id: string, inCart: boolean) => {
    let newCartItems: string[];
    if (inCart) newCartItems = [...cartItems, id];
    else newCartItems = cartItems.filter(item => item !== id);
    setCartItems(newCartItems);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCartItems));
    setProducts(prev => prev.map(p => p.id === id ? { ...p, inCart: inCart } : p));
  };
  
  const addToCart = (id: string) => {
    const product = products.find(p => p.id === id);
    const isInCart = cartItems.includes(id);
    updateCart(id, !isInCart);
    showToast(isInCart ? `已从购物车移除 ${product?.name}` : `✓ ${product?.name} 已加入购物车！`);
    if (product) recordInteraction(product.category, isInCart ? "remove" : "add_to_cart");
  };
  
  const toggleFavorite = (id: string) => {
    let newFavItems: string[];
    const product = products.find(p => p.id === id);
    if (favorites.includes(id)) {
      newFavItems = favorites.filter(item => item !== id);
      showToast("已取消收藏");
    } else {
      newFavItems = [...favorites, id];
      showToast(`☆ 已收藏 ${product?.name}`);
      if (product) recordInteraction(product.category, "like");
    }
    setFavorites(newFavItems);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavItems));
  };
  
  const handleGrassLike = (noteId: string) => {
    setGrassNotesState(prev => prev.map(note => note.id === noteId ? { ...note, isLiked: !note.isLiked, likes: note.isLiked ? note.likes - 1 : note.likes + 1 } : note));
    showToast("点赞成功！");
  };
  
  const handleGrassComment = (noteId: string) => {
    setGrassNotesState(prev => prev.map(note => note.id === noteId ? { ...note, comments: note.comments + 1 } : note));
    showToast("评论发布成功！");
  };
  
  const handleBuyNow = (product: Product) => {
    if (!user) { setShowLoginModal(true); showToast("请先登录"); return; }
    setCheckoutProduct(product);
  };
  
  const handleCheckoutFromCart = () => {
    const cartProduct = products.find(p => p.inCart);
    if (cartProduct) { setCheckoutProduct(cartProduct); setCartOpen(false); }
    else showToast("购物车是空的，先去逛逛吧~");
  };
  
  const handleOrderSuccess = (order: Order) => {
    const newOrders = [order, ...orders];
    setOrders(newOrders);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    setSuccessOrder(order);
    setCheckoutProduct(null);
    if (cartItems.includes(order.productId)) updateCart(order.productId, false);
    const product = products.find(p => p.id === order.productId);
    if (product) recordInteraction(product.category, "purchase");
  };
  
  const handleRecommendationLike = async (postId: string) => {
    await apiRequest('/api/recommend/feedback', {
      method: 'POST',
      body: JSON.stringify({ item_id: postId, action: "like" }),
    }).catch(() => {});
    showToast("感谢反馈，我们会推荐更多类似内容");
  };
  
  const handleRecommendationSave = async (postId: string) => {
    await apiRequest('/api/recommend/feedback', {
      method: 'POST',
      body: JSON.stringify({ item_id: postId, action: "save" }),
    }).catch(() => {});
    showToast("已收藏，可在个人中心查看");
  };
  
  const handleJoinCircle = async (circleId: string) => {
    if (!user) { setShowLoginModal(true); return; }
    await apiRequest('/api/circles/join', {
      method: 'POST',
      body: JSON.stringify({ circle_id: circleId }),
    }).catch(() => {});
    setCircles(prev => prev.map(c => c.id === circleId ? { ...c, joined: true, memberCount: c.memberCount + 1 } : c));
    showToast("加入成功！");
  };
  
  const handleLeaveCircle = async (circleId: string) => {
    await apiRequest('/api/circles/leave', {
      method: 'POST',
      body: JSON.stringify({ circle_id: circleId }),
    }).catch(() => {});
    setCircles(prev => prev.map(c => c.id === circleId ? { ...c, joined: false, memberCount: Math.max(0, c.memberCount - 1) } : c));
    showToast("已退出圈子");
  };
  
  const handleDailyCheckin = async () => {
    try {
      const result = await apiRequest('/api/checkin', { method: 'POST' });
      if (result) {
        showToast(`签到成功！连续签到 ${result.streak} 天`);
        if (user) {
          const updatedUser = await apiRequest('/api/auth/current');
          if (updatedUser) {
            setUser(updatedUser);
            // 同时更新 store 中的用户信息
            fetchUserData();
          }
        }
      }
    } catch (error) {
      console.error('签到失败:', error);
    }
  };
  
  const handleLoginSuccess = (loggedInUser: UserInfo) => {
    setUser(loggedInUser);
    showToast(`欢迎回来，${loggedInUser.username}`);
    loadInterestData();
  };
  
  const handleLogout = () => {
    storeLogout();
    setUser(null);
    setShowUserCenter(false);
    showToast("已退出登录");
    // 重置兴趣数据
    setInterestWeights({ "数码": 0.35, "美妆": 0.25, "家居": 0.15, "穿搭": 0.12, "美食": 0.08, "旅行": 0.05 });
    setEvolutionData(null);
  };
  
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };
  
  const formatSales = (sales: number): string => {
    if (sales >= 10000) return (sales / 10000).toFixed(1) + 'w';
    return sales.toString();
  };
  
  const favoriteProducts = useMemo(() => products.filter(p => favorites.includes(p.id)), [products, favorites]);
  
  const filtered = useMemo(() => {
    let items = category === "全部" ? products : products.filter((p) => p.category === category);
    switch (sortBy) {
      case "price-asc": items = [...items].sort((a, b) => a.price - b.price); break;
      case "price-desc": items = [...items].sort((a, b) => b.price - a.price); break;
      case "hot": items = [...items].sort((a, b) => b.hot - a.hot); break;
      case "rating": items = [...items].sort((a, b) => b.rating - a.rating); break;
      default: break;
    }
    return items;
  }, [products, category, sortBy]);
  
  const handleImageError = (e: React.SyntheticEvent<HTMLDivElement>) => {
    e.currentTarget.style.backgroundImage = `url('${FALLBACK_IMAGE}')`;
  };
  
  const displayProducts = showFavoritesList ? favoriteProducts : filtered;
  const cartCount = cartItems.length;
  const favoritesCount = favorites.length;
  
  const allCategories = ["全部", "数码", "穿搭", "美食", "家居", "户外"];
  
  if (products.length === 0) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-purple-900"><div className="text-purple-400 animate-pulse">加载中...</div></div>;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {/* 头部 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center"><ShoppingBag className="w-5 h-5 text-white" /></div>
            <div><h1 className="text-2xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">灵感商城</h1><p className="text-xs text-purple-300">算法优选好物 | AI智能推荐</p></div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => { setShowUserCenter(!showUserCenter); setShowLoginModal(false); }} className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-purple-500/30 text-sm flex items-center gap-2 hover:bg-purple-500/20 transition-all"><User className="w-4 h-4 text-purple-400" />{user ? user.username : "未登录"}</button>
            <button onClick={() => { setShowInterestPanel(!showInterestPanel); }} className={`px-3 py-1.5 rounded-full border text-sm flex items-center gap-2 transition-all ${showInterestPanel ? "bg-purple-500 text-white" : "bg-gray-800/50 border-purple-500/30 text-purple-300 hover:bg-purple-500/20"}`}><Brain className="w-4 h-4" />兴趣雷达</button>
            <button onClick={() => { setShowOrders(!showOrders); setShowFavoritesList(false); }} className={`px-3 py-1.5 rounded-full border text-sm flex items-center gap-2 transition-all ${showOrders ? "bg-amber-500 text-white" : "bg-gray-800/50 border-purple-500/30 text-purple-300 hover:bg-purple-500/20"}`}><Package className="w-4 h-4" />订单</button>
            <button onClick={() => { setShowFavoritesList(!showFavoritesList); setShowOrders(false); setCategory("全部"); }} className={`px-3 py-1.5 rounded-full border text-sm flex items-center gap-2 transition-all ${showFavoritesList ? "bg-pink-500 text-white" : "bg-gray-800/50 border-purple-500/30 text-purple-300 hover:bg-purple-500/20"}`}><Heart className="w-4 h-4" />收藏{favoritesCount > 0 && `(${favoritesCount})`}</button>
            <button onClick={() => { setCartOpen(!cartOpen); setShowFavoritesList(false); setShowOrders(false); }} className="relative px-3 py-1.5 rounded-full bg-gray-800/50 border border-purple-500/30 text-sm flex items-center gap-2 hover:bg-purple-500/20 transition-all"><ShoppingCart className="w-4 h-4 text-purple-400" />购物车{cartCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">{cartCount}</span>}</button>
          </div>
        </div>
        
        {/* 兴趣雷达面板 */}
        {showInterestPanel && (
          <div className="mb-6 bg-gray-800/30 backdrop-blur rounded-2xl p-5 border border-purple-500/30">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold flex items-center gap-2"><Brain className="w-5 h-5 text-purple-400" />兴趣雷达</h2><p className="text-xs text-gray-400">基于DIEN深度兴趣网络的实时分析</p></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div><InterestRadarChart weights={interestWeights} onInterestClick={handleInterestClick} /></div>
              <div><div className="mb-3"><div className="flex items-center justify-between mb-2"><span className="text-sm text-purple-300">兴趣演化趋势</span><span className="text-xs text-gray-400">主导: {evolutionData?.dominant_trend || "未知"}</span></div><InterestEvolutionChart history={evolutionData?.history || []} onPointClick={(date) => console.log(date)} /></div><div className="grid grid-cols-2 gap-3 mt-3"><div className="bg-purple-500/10 rounded-lg p-2 text-center"><div className="text-2xl font-bold text-purple-400">{(evolutionData?.stability || 0.5) * 100}%</div><div className="text-xs text-gray-400">兴趣稳定度</div></div><div className="bg-pink-500/10 rounded-lg p-2 text-center"><div className="text-2xl font-bold text-pink-400">{Object.keys(interestWeights).length}</div><div className="text-xs text-gray-400">兴趣维度</div></div></div></div>
            </div>
          </div>
        )}
        
        {/* 推荐内容区 */}
        {!showFavoritesList && !showOrders && recommendations.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3"><h2 className="text-lg font-semibold flex items-center gap-2"><Rocket className="w-5 h-5 text-purple-400" />为你推荐</h2><span className="text-xs text-gray-400">基于协同过滤+多臂老虎机算法</span></div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recommendations.slice(0, 4).map(post => (<RecommendationCard key={post.id} post={post} onLike={handleRecommendationLike} onSave={handleRecommendationSave} />))}
            </div>
          </div>
        )}
        
        {/* 圈子推荐 */}
        {!showFavoritesList && !showOrders && circles.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3"><h2 className="text-lg font-semibold flex items-center gap-2"><Users className="w-5 h-5 text-purple-400" />热门圈子</h2><span className="text-xs text-gray-400">找到同好，一起交流</span></div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {circles.slice(0, 4).map(circle => (<CircleCard key={circle.id} circle={circle} onJoin={handleJoinCircle} onLeave={handleLeaveCircle} />))}
            </div>
          </div>
        )}
        
        {/* 热门话题 */}
        {!showFavoritesList && !showOrders && topics.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3"><h2 className="text-lg font-semibold flex items-center gap-2"><Flame className="w-5 h-5 text-orange-400" />热门话题</h2><span className="text-xs text-gray-400">正在热议中</span></div>
            <div className="flex flex-wrap gap-2">
              {topics.slice(0, 6).map(topic => (<TopicCard key={topic.id} topic={topic} onClick={handleInterestClick} />))}
            </div>
          </div>
        )}
        
        {/* 订单列表 */}
        {showOrders && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold flex items-center gap-2"><Package className="w-5 h-5" />我的订单</h2><button onClick={() => setShowOrders(false)} className="text-sm text-purple-400">← 返回商城</button></div>
            {orders.length === 0 ? (<div className="text-center py-12 bg-gray-800/30 rounded-xl"><Package className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="text-gray-400">暂无订单</p><button onClick={() => setShowOrders(false)} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button></div>) : (<div className="space-y-3">{orders.map(order => (<div key={order.id} className="bg-gray-800/30 rounded-xl p-4"><div className="flex gap-3"><div className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${order.productImage})` }} onError={handleImageError} /><div className="flex-1"><div className="font-medium">{order.productName}</div><div className="text-sm text-amber-400">¥{order.total}</div><div className="text-xs text-gray-400">数量：{order.quantity} | 订单号：{order.id.slice(-8)}</div><div className="text-xs text-gray-400">{order.orderTime}</div></div><div className="text-right"><span className="inline-block px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">已完成</span></div></div></div>))}</div>)}
          </div>
        )}
        
        {/* 收藏列表 */}
        {showFavoritesList && (
          <div className="mb-6"><h2 className="text-lg font-semibold flex items-center gap-2 mb-4"><Heart className="w-5 h-5 text-pink-400 fill-pink-400" />我的收藏 ({favoritesCount}件)</h2><button onClick={() => setShowFavoritesList(false)} className="text-sm text-purple-400">← 返回商城</button></div>
        )}
        
        {/* 分类筛选 */}
        {!showFavoritesList && !showOrders && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
              {allCategories.map((cat) => (<button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${category === cat ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg" : "bg-gray-800/50 text-gray-400 hover:text-purple-300"}`}>{cat}</button>))}
            </div>
            <div className="flex gap-1">
              {([{ key: "recommend", label: "推荐" }, { key: "hot", label: "热度" }, { key: "price-asc", label: "价格↑" }, { key: "price-desc", label: "价格↓" }, { key: "rating", label: "评分" }] as const).map((s) => (<button key={s.key} onClick={() => setSortBy(s.key)} className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${sortBy === s.key ? "bg-purple-500/30 text-purple-300" : "text-gray-500 hover:text-gray-300"}`}>{s.label}</button>))}
            </div>
          </div>
        )}
        
        {!showFavoritesList && !showOrders && <div className="mb-3 text-xs text-gray-500">共 {filtered.length} 件商品</div>}
        
        {/* 商品网格 */}
        {displayProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500"><Package className="w-16 h-16 mx-auto mb-4 opacity-30" /><p>{showFavoritesList ? "暂无收藏商品" : showOrders ? "暂无订单" : "暂无商品"}</p>{(showFavoritesList || showOrders) && <button onClick={() => { setShowFavoritesList(false); setShowOrders(false); }} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button>}</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {displayProducts.map((product) => (
              <div key={product.id} className="bg-gray-800/50 backdrop-blur rounded-xl overflow-hidden hover:-translate-y-1 hover:border-purple-500/40 transition-all duration-300 cursor-pointer group border border-purple-500/20" onClick={() => setSelectedProduct(product)}>
                <div className="aspect-square bg-cover bg-center relative" style={{ backgroundImage: `url(${product.image})` }} onError={handleImageError}>
                  {product.discount && <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-red-500/90 text-white text-[10px] font-bold">-{product.discount}%</div>}
                  <div className="absolute top-2 right-2"><span className="px-1.5 py-0.5 rounded-full bg-purple-500/80 backdrop-blur text-white text-[9px] font-bold">{(product.recommendationScore * 100).toFixed(0)}%</span></div>
                  {product.inCart && <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-full bg-green-500/90 text-white text-[9px] font-bold flex items-center gap-1"><Check className="w-2.5 h-2.5" />已购</div>}
                  <div className="absolute bottom-2 right-2"><button onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }} className="w-6 h-6 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform"><Heart className={`w-3 h-3 ${favorites.includes(product.id) ? "fill-red-500 text-red-500" : "text-white"}`} /></button></div>
                </div>
                <div className="p-2.5">
                  <div className="text-[10px] text-gray-400 mb-0.5">{product.brand}</div>
                  <h3 className="text-xs font-semibold line-clamp-1 mb-1 group-hover:text-purple-400 transition-colors">{product.name}</h3>
                  <div className="flex items-center justify-between mb-1"><span className="text-sm font-extrabold text-amber-400">¥{product.price}</span>{product.discount && <span className="text-[9px] text-gray-500 line-through">¥{product.oldPrice}</span>}</div>
                  <div className="flex items-center justify-between text-[9px] text-gray-500 mb-1.5"><span>🔥 {product.hot}</span><span>📦 {formatSales(product.sales)}</span></div>
                  <button onClick={(e) => { e.stopPropagation(); addToCart(product.id); }} className={`w-full py-1 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1 transition-all ${product.inCart ? "bg-green-500 text-white" : "bg-gradient-to-r from-purple-500 to-pink-500 text-white"}`}>{product.inCart ? <Check className="w-2.5 h-2.5" /> : <ShoppingCart className="w-2.5 h-2.5" />}{product.inCart ? "已加入" : "加入购物车"}</button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* 商品详情模态框 */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setSelectedProduct(null)}>
            <div className="bg-gray-900 w-full max-w-4xl rounded-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="flex border-b border-gray-800"><button className="flex-1 py-3 text-sm font-medium text-purple-400 border-b-2 border-purple-400">商品详情</button><button className="flex-1 py-3 text-sm font-medium text-gray-500">评价</button></div>
              <div className="flex-1 overflow-y-auto">
                <div className="h-72 bg-cover bg-center relative" style={{ backgroundImage: `url(${selectedProduct.image})` }} onError={handleImageError}>
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
                  <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white"><X className="w-4 h-4" /></button>
                  {selectedProduct.discount && <div className="absolute top-4 left-4 px-2 py-1 rounded-full bg-red-500/90 text-white text-xs font-bold">-{selectedProduct.discount}%</div>}
                  <button onClick={() => toggleFavorite(selectedProduct.id)} className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white hover:scale-110 transition-transform"><Heart className={`w-4 h-4 ${favorites.includes(selectedProduct.id) ? "fill-red-500 text-red-500" : ""}`} /></button>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3"><div><h2 className="text-xl font-bold">{selectedProduct.name}</h2><p className="text-sm text-gray-400">{selectedProduct.brand}</p></div><div className="text-right"><div className="text-2xl font-extrabold text-amber-400">¥{selectedProduct.price}</div>{selectedProduct.discount && <div className="text-sm text-gray-500 line-through">¥{selectedProduct.oldPrice}</div>}</div></div>
                  <div className="flex gap-4 mb-4 p-3 bg-gray-800/50 rounded-xl"><div className="flex items-center gap-1 text-xs text-gray-400"><Truck className="w-3 h-3" />极速发货</div><div className="flex items-center gap-1 text-xs text-gray-400"><Shield className="w-3 h-3" />正品保障</div><div className="flex items-center gap-1 text-xs text-gray-400"><Clock className="w-3 h-3" />7天无理由</div><div className="flex items-center gap-1 text-xs text-gray-400"><Award className="w-3 h-3" />假一赔十</div></div>
                  <div className="flex flex-wrap gap-1.5 mb-4">{selectedProduct.tags.map((tag) => (<span key={tag} className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs">#{tag}</span>))}</div>
                  <div className="grid grid-cols-4 gap-3 mb-5"><div className="text-center bg-gray-800/50 rounded-xl p-2"><Star className="w-4 h-4 text-amber-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.rating}</div></div><div className="text-center bg-gray-800/50 rounded-xl p-2"><Package className="w-4 h-4 text-purple-400 mx-auto mb-1" /><div className="text-sm font-bold">{formatSales(selectedProduct.sales)}</div></div><div className="text-center bg-gray-800/50 rounded-xl p-2"><Sparkles className="w-4 h-4 text-pink-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.grassCount}</div></div><div className="text-center bg-gray-800/50 rounded-xl p-2"><TrendingUp className="w-4 h-4 text-emerald-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.hot}</div></div></div>
                  {selectedProduct.specs && (<div className="mb-4 p-3 bg-gray-800/50 rounded-xl"><h4 className="font-semibold text-sm mb-1">规格参数</h4><p className="text-sm text-gray-300">{selectedProduct.specs}</p></div>)}
                  <p className="text-sm text-gray-300 mb-5">{selectedProduct.description}</p>
                  {grassNotesState.filter(n => n.productId === selectedProduct.id).length > 0 && (<div className="mb-4"><h4 className="font-semibold text-sm mb-3 flex items-center gap-1"><Sparkles className="w-4 h-4 text-purple-400" />相关种草笔记</h4><GrassNoteList notes={grassNotesState.filter(n => n.productId === selectedProduct.id)} onLike={handleGrassLike} onComment={handleGrassComment} /></div>)}
                </div>
              </div>
              <div className="p-4 border-t border-gray-800 flex gap-3"><button onClick={() => addToCart(selectedProduct.id)} className={`flex-1 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${cartItems.includes(selectedProduct.id) ? "bg-green-500 text-white" : "bg-gradient-to-r from-amber-500 to-orange-600 text-white"}`}><ShoppingCart className="w-4 h-4" />{cartItems.includes(selectedProduct.id) ? "已在购物车" : "加入购物车"}</button><button onClick={() => { setSelectedProduct(null); handleBuyNow(selectedProduct); }} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-sm flex items-center justify-center gap-2"><ShoppingBag className="w-4 h-4" />立即购买</button></div>
            </div>
          </div>
        )}
        
        {/* 模态框 */}
        {checkoutProduct && <CheckoutModal product={checkoutProduct} onClose={() => setCheckoutProduct(null)} onSuccess={handleOrderSuccess} cartItems={cartItems} onClearFromCart={(id) => updateCart(id, false)} />}
        {successOrder && <OrderSuccessModal order={successOrder} onClose={() => setSuccessOrder(null)} />}
        {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} onLoginSuccess={handleLoginSuccess} />}
        {showUserCenter && <UserCenterModal user={user} onClose={() => setShowUserCenter(false)} onUpdate={async () => { const updated = await apiRequest('/api/auth/current'); if (updated) { setUser(updated); fetchUserData(); } }} onLogout={handleLogout} />}
        
        {/* 购物车侧边栏 */}
        {cartOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setCartOpen(false)}>
            <div className="bg-gray-900 w-full sm:max-w-md sm:rounded-2xl max-h-[70vh] flex flex-col border border-purple-500/30" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-gray-800"><span className="font-semibold">购物车 ({cartCount})</span><button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-full hover:bg-gray-800 flex items-center justify-center"><X className="w-4 h-4" /></button></div>
              <div className="flex-1 overflow-y-auto p-4">{cartCount === 0 ? (<div className="text-center py-12 text-gray-500"><ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="text-sm">购物车是空的</p><button onClick={() => setCartOpen(false)} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button></div>) : (<div className="space-y-3">{products.filter(p => p.inCart).map((p) => (<div key={p.id} className="flex gap-3 pb-3 border-b border-gray-800"><div className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${p.image})` }} onError={handleImageError} /><div className="flex-1 min-w-0"><div className="flex items-start justify-between"><div><div className="text-sm font-medium truncate">{p.name}</div><div className="text-xs text-gray-500">{p.brand}</div></div><button onClick={() => addToCart(p.id)} className="text-xs text-gray-500 hover:text-red-500"><Trash2 className="w-4 h-4" /></button></div><div className="text-sm font-bold text-amber-400 mt-1">¥{p.price}</div></div></div>))}</div>)}</div>
              {cartCount > 0 && (<div className="p-4 border-t border-gray-800"><div className="flex justify-between mb-3"><span className="text-sm text-gray-500">合计</span><span className="text-lg font-extrabold text-amber-400">¥{products.filter(p => p.inCart).reduce((s, p) => s + p.price, 0).toFixed(0)}</span></div><div className="flex gap-3"><button onClick={() => setCartOpen(false)} className="flex-1 py-2.5 rounded-xl border border-purple-500 text-purple-400 font-semibold text-sm">继续逛逛</button><button onClick={handleCheckoutFromCart} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm">去结算 ({cartCount})</button></div></div>)}
            </div>
          </div>
        )}
        
        {/* Toast 通知 */}
        {toastMessage && (<div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-green-500 text-white text-sm shadow-lg flex items-center gap-2 animate-bounce"><Check className="w-4 h-4" />{toastMessage}</div>)}
      </div>
    </div>
  );
}

type SortMode = "recommend" | "price-asc" | "price-desc" | "hot" | "rating";