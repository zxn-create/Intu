// app/feed/page.tsx - 完整版（支持想买清单、关注圈层、评论显示）
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import type { FeedItem, Product, Circle } from "@/lib/data";
import {
  Heart, Bookmark, ShoppingBag, Share2, MessageCircle, X, Send,
  TrendingUp, Sparkles, ChevronDown, Eye, Search, Info, SlidersHorizontal,
  Plus, Camera, Loader2, BarChart3, Play, Sparkle, User, Settings, LogOut
} from "lucide-react";
import { toast } from "sonner";

// ==================== 常量定义 ====================

const CONTENT_FILTERS = [
  { id: "all", label: "全部内容" },
  { id: "saved", label: "已收藏" },
  { id: "wanted", label: "想买清单" },
  { id: "joined", label: "关注圈层" },
] as const;

type ContentFilter = (typeof CONTENT_FILTERS)[number]["id"];

// 完整标签列表
const ALL_TAGS = [
  "科技", "数码", "美妆", "护肤", "穿搭", "鞋包", "配饰", "香水",
  "美食", "探店", "烹饪", "烘焙", "咖啡", "甜品", "旅行", "酒店", 
  "攻略", "摄影", "户外", "家居", "装修", "收纳", "绿植", "健身", 
  "瑜伽", "跑步", "减脂", "宠物", "猫咪", "狗狗", "母婴", "育儿", 
  "好物推荐", "真实测评", "种草分享", "购物心得", "人工智能", "编程"
];

// 兴趣图标映射
const INTEREST_ICONS: Record<string, string> = {
  "科技": "💻", "数码": "📱", "人工智能": "🤖", "编程": "💻",
  "美妆": "💄", "护肤": "🧴", "穿搭": "👗", "鞋包": "👠", "配饰": "💍",
  "美食": "🍜", "探店": "🏪", "烹饪": "🍳", "咖啡": "☕", "甜品": "🍰",
  "旅行": "✈️", "摄影": "📸", "户外": "🏕️",
  "家居": "🏠", "收纳": "📦", "绿植": "🌿",
  "母婴": "👶", "宠物": "🐱", "健身": "💪",
  "好物推荐": "✨", "真实测评": "📝", "种草分享": "🌱", "购物心得": "🛍️"
};

// ==================== 高质量专业图片集合 ====================

const TECH_IMAGES = [
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1592899677977-9a3a6c1be6c9?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop",
];

const BEAUTY_IMAGES = [
  "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1523294587489-baa6dc9bdc5e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1531753911865-3127d0f6d6b9?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1591369822096-ffc914c83de3?w=800&h=600&fit=crop",
];

const FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1506354666786-959d6d497f1a?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=600&fit=crop",
];

const TRAVEL_IMAGES = [
  "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop",
];

const HOME_IMAGES = [
  "https://images.unsplash.com/photo-1533090167223-75d4e1d8c8e8?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1523217582562-09d0c9939611?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1540518614846-7eded211c3fe?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1560185009-0b2c5c0ef2d0?w=800&h=600&fit=crop",
];

const FITNESS_IMAGES = [
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=600&fit=crop",
];

const PET_IMAGES = [
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1534361960057-19889db9621e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&h=600&fit=crop",
];

const FASHION_IMAGES = [
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1434389670769-047f3d85d03f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&h=600&fit=crop",
];

const ACCESSORY_IMAGES = [
  "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1589128779226-835b1eb9f9be?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1601042879364-f3947d3f4c16?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&h=600&fit=crop",
];

const HIGH_QUALITY_IMAGES = [
  ...TECH_IMAGES, ...BEAUTY_IMAGES, ...FOOD_IMAGES, ...TRAVEL_IMAGES,
  ...HOME_IMAGES, ...FITNESS_IMAGES, ...PET_IMAGES, ...FASHION_IMAGES, ...ACCESSORY_IMAGES
];

const AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=tech_guru&backgroundColor=8b5cf6",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=beauty_queen&backgroundColor=ec4899",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=travel_lover&backgroundColor=06b6d4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=food_critic&backgroundColor=10b981",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=fashion_icon&backgroundColor=8b5cf6",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=digital_expert&backgroundColor=3b82f6",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=home_decorator&backgroundColor=a855f7",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=fitness_coach&backgroundColor=22c55e",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=pet_lover&backgroundColor=f59e0b",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=parenting_expert&backgroundColor=ec4899",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=coffee_lover&backgroundColor=8b5cf6",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=outdoor_expert&backgroundColor=10b981",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=accessory_expert&backgroundColor=8b5cf6",
];

// ==================== 辅助函数 ====================
const getFullUrl = (url: string | undefined): string => {
  if (!url) return 'https://picsum.photos/800/600';
  if (url.startsWith('http')) return url;
  if (url.startsWith('blob:')) return url;
  if (url.startsWith('/uploads')) return `http://localhost:8000${url}`;
  return url;
};

const sharePost = async (postId: string, title: string) => {
  const shareUrl = `${window.location.origin}/feed?post=${postId}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    toast.success('链接已复制，快去分享吧！');
  } catch (err) {
    toast.error('复制失败，请手动复制');
  }
};

// 生成初始评论
const generateInitialComments = (postId: string) => {
  const commentTemplates = [
    { author: "种草小能手", content: "太棒了！已经收藏了✨", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=grass1" },
    { author: "时尚达人", content: "这个真的太好看了吧！我也想要链接🔗", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=fashion2" },
    { author: "科技发烧友", content: "我也入手了，确实不错！性价比超高👍", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=tech3" },
    { author: "护肤小仙女", content: "种草了！马上去下单💄", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=beauty4" },
    { author: "旅行爱好者", content: "好想去！求攻略📝", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=travel5" },
    { author: "家居控", content: "这个改造太棒了🏠我也要试试", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=home6" },
    { author: "健身达人", content: "坚持就是胜利！💪一起加油", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=fitness7" },
    { author: "铲屎官", content: "太可爱了！🐱我家主子也喜欢", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=pet8" },
    { author: "配饰控", content: "太好看了！求链接🔗", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=accessory9" },
    { author: "美食家", content: "看着就很好吃的样子😋马上去打卡", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=food10" },
  ];
  
  const randomComments = [];
  const count = Math.floor(Math.random() * 5) + 2;
  const shuffled = [...commentTemplates].sort(() => 0.5 - Math.random());
  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const template = shuffled[i];
    randomComments.push({
      id: `${postId}_comment_${i}_${Date.now()}`,
      author: template.author,
      avatar: template.avatar,
      content: template.content,
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 3600000).toISOString(),
      likes: Math.floor(Math.random() * 50),
      replies: []
    });
  }
  return randomComments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// ==================== 帖子数据 ====================

const VIDEO_POSTS: FeedItem[] = [
  {
    id: "video_1",
    title: "🎬 沉浸式开箱｜iPad Pro 2024 深度体验",
    body: "M4芯片性能炸裂，OLED屏幕太惊艳了！视频展示了开箱全过程和使用体验，看完你就知道值不值得入手。",
    cover: TECH_IMAGES[2],
    tags: ["数码", "开箱", "视频", "好物推荐"],
    author: "数码评测家",
    avatar: AVATARS[5],
    createdAt: new Date(Date.now() - 1 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 345, views: 34567 },
    comments: generateInitialComments("video_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "热门视频内容，根据你的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.95, engagement: 0.9, freshness: 0.98, collaborative: 0.88 },
    circle: { name: "数码圈", id: "digital" },
    products: [],
    images: [TECH_IMAGES[2]],
    videoUrl: "https://vjs.zencdn.net/v/oceans.mp4",
    videoCover: TECH_IMAGES[2],
    contentType: "video"
  },
  {
    id: "video_2",
    title: "📦 开箱｜双十一囤货开箱分享",
    body: "一口气拆了15个快递！护肤品、彩妆、家居好物、零食...来看看我都买了什么好东西～",
    cover: BEAUTY_IMAGES[8],
    tags: ["开箱", "好物推荐", "美妆", "购物心得"],
    author: "购物狂小C",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 6789, saves: 2345, comments: 456, views: 56789 },
    comments: generateInitialComments("video_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.97,
    recommendReason: "热门内容，推荐给你",
    scoreBreakdown: { interestMatch: 0.93, engagement: 0.95, freshness: 0.92, collaborative: 0.9 },
    circle: { name: "种草圈", id: "grass" },
    products: [],
    images: [BEAUTY_IMAGES[8]],
    videoUrl: "https://vjs.zencdn.net/v/oceans.mp4",
    videoCover: BEAUTY_IMAGES[8],
    contentType: "video"
  },
];

// 配饰类帖子
const ACCESSORY_POSTS: FeedItem[] = [
  {
    id: "accessory_1",
    title: "宝藏配饰｜提升气质的10款项链推荐",
    body: "日常穿搭点睛之笔！分享我收藏的10款宝藏项链：Tiffany微笑项链（简约百搭）、APM流星项链（超闪）、潘多拉初心项链（寓意美好）、施华洛世奇天鹅（经典款）。价格从几百到几千都有，总有一款适合你！",
    cover: ACCESSORY_IMAGES[0],
    tags: ["配饰", "时尚", "好物推荐", "穿搭"],
    author: "配饰控小A",
    avatar: AVATARS[12],
    createdAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 890, comments: 234, views: 23456 },
    comments: generateInitialComments("accessory_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你对时尚穿搭的兴趣，为你推荐配饰好物",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.88, freshness: 0.9, collaborative: 0.86 },
    circle: { name: "时尚圈", id: "fashion" },
    products: [],
    images: [ACCESSORY_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "accessory_2",
    title: "耳饰合集｜平价高级感耳环分享",
    body: "耳环是提升气质的关键！分享我的平价宝藏耳环：珍珠耳钉（温柔气质）、金属几何耳环（酷飒风）、流苏耳环（派对必备）、小雏菊耳钉（清新可爱）。均价50元以内，质感完全不输大牌！",
    cover: ACCESSORY_IMAGES[1],
    tags: ["配饰", "时尚", "平价好物", "穿搭"],
    author: "耳饰收集者",
    avatar: AVATARS[12],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 345, views: 34567 },
    comments: generateInitialComments("accessory_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "根据你收藏的穿搭内容，推荐平价耳饰",
    scoreBreakdown: { interestMatch: 0.94, engagement: 0.91, freshness: 0.92, collaborative: 0.88 },
    circle: { name: "时尚圈", id: "fashion" },
    products: [],
    images: [ACCESSORY_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "accessory_3",
    title: "手表推荐｜千元以内的高颜值手表",
    body: "手表是腕间最美的风景！千元以内推荐：DW（简约北欧风）、卡西欧（复古学院风）、Lola Rose（小绿表超好看）、Olivia Burton（蜜蜂系列太美）。附上实拍图，每一款都超百搭！",
    cover: ACCESSORY_IMAGES[2],
    tags: ["配饰", "时尚", "好物推荐", "腕表"],
    author: "腕表爱好者",
    avatar: AVATARS[12],
    createdAt: new Date(Date.now() - 4 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1678, comments: 456, views: 45678 },
    comments: generateInitialComments("accessory_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.97,
    recommendReason: "根据你对好物推荐的兴趣，为你推荐高颜值手表",
    scoreBreakdown: { interestMatch: 0.95, engagement: 0.93, freshness: 0.94, collaborative: 0.91 },
    circle: { name: "时尚圈", id: "fashion" },
    products: [],
    images: [ACCESSORY_IMAGES[2]],
    contentType: "article"
  },
];

// 科技数码类帖子
const TECH_POSTS: FeedItem[] = [
  {
    id: "tech_1",
    title: "iPhone 15 Pro Max 深度测评：值不值得买？",
    body: "用了两周，来说说真实感受。A17 Pro芯片性能确实强，但发热控制一般。拍照方面，5倍长焦是亮点，夜景提升明显。续航中等偏上，一天一充没问题。最让我惊喜的是钛金属边框，轻了很多！推荐给追求极致性能的朋友。",
    cover: TECH_IMAGES[0],
    tags: ["科技", "数码", "手机测评", "好物推荐"],
    author: "科技数码君",
    avatar: AVATARS[0],
    createdAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    stats: { likes: 2345, saves: 567, comments: 89, views: 12345 },
    comments: generateInitialComments("tech_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.95,
    recommendReason: "你经常浏览数码类内容，为你推荐最新数码测评",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.85, freshness: 0.95, collaborative: 0.85 },
    circle: { name: "科技圈", id: "tech" },
    products: [],
    images: [TECH_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "tech_2",
    title: "索尼 WH-1000XM5 降噪耳机：通勤神器！",
    body: "降噪效果真的绝了，地铁上开启降噪世界都安静了。音质比上一代有提升，人声更清晰。佩戴舒适度很好，戴一整天不累。电池续航30小时，一周一充。强烈推荐给每天通勤的朋友！",
    cover: TECH_IMAGES[1],
    tags: ["数码", "好物推荐", "耳机", "音乐"],
    author: "耳机发烧友",
    avatar: AVATARS[10],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    stats: { likes: 1890, saves: 432, comments: 67, views: 9876 },
    comments: generateInitialComments("tech_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.92,
    recommendReason: "根据你对数码好物的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.88, engagement: 0.82, freshness: 0.9, collaborative: 0.8 },
    circle: { name: "数码圈", id: "digital" },
    products: [],
    images: [TECH_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "tech_3",
    title: "iPad Pro 2024 开箱｜M4芯片太强了！",
    body: "等了半年终于入手了新iPad Pro！M4芯片性能炸裂，OLED屏幕显示效果惊艳，用来画画和剪视频体验一流。轻薄便携，续航给力，生产力工具实至名归。",
    cover: TECH_IMAGES[2],
    tags: ["数码", "开箱", "iPad", "好物推荐"],
    author: "数码评测家",
    avatar: AVATARS[5],
    createdAt: new Date(Date.now() - 1 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 345, views: 34567 },
    comments: generateInitialComments("tech_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "热门数码内容，推荐给你",
    scoreBreakdown: { interestMatch: 0.95, engagement: 0.9, freshness: 0.98, collaborative: 0.88 },
    circle: { name: "数码圈", id: "digital" },
    products: [],
    images: [TECH_IMAGES[2]],
    contentType: "article"
  },
  {
    id: "tech_4",
    title: "Apple Watch Ultra 2 深度体验｜户外运动神器",
    body: "作为户外运动爱好者，Apple Watch Ultra 2简直是神器！GPS精准，续航长达3天，屏幕亮度超高，登山潜水都不怕。健康监测功能全面，值得入手！",
    cover: TECH_IMAGES[3],
    tags: ["数码", "智能手表", "户外", "好物推荐"],
    author: "户外科技控",
    avatar: AVATARS[11],
    createdAt: new Date(Date.now() - 4 * 24 * 3600000).toISOString(),
    stats: { likes: 2100, saves: 456, comments: 78, views: 10876 },
    comments: generateInitialComments("tech_4"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.9,
    recommendReason: "根据你对数码和户外的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.88, engagement: 0.85, freshness: 0.86, collaborative: 0.82 },
    circle: { name: "科技圈", id: "tech" },
    products: [],
    images: [TECH_IMAGES[3]],
    contentType: "article"
  },
  {
    id: "tech_5",
    title: "小米14 Ultra 拍照体验｜一英寸大底真香",
    body: "徕卡加持的一英寸大底，拍照效果惊艳！夜景纯净，人像自然，长焦表现优秀。视频录制也有提升，防抖效果不错。性价比很高，推荐给摄影爱好者。",
    cover: TECH_IMAGES[4],
    tags: ["数码", "手机测评", "摄影", "好物推荐"],
    author: "摄影爱好者",
    avatar: AVATARS[5],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 789, comments: 123, views: 23456 },
    comments: generateInitialComments("tech_5"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.93,
    recommendReason: "根据你对摄影和数码的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.91, engagement: 0.87, freshness: 0.88, collaborative: 0.85 },
    circle: { name: "数码圈", id: "digital" },
    products: [],
    images: [TECH_IMAGES[4]],
    contentType: "article"
  },
  {
    id: "tech_6",
    title: "MacBook Pro M3 使用体验｜程序员首选",
    body: "M3 Pro芯片性能强劲，编译速度快了不止一倍。屏幕素质顶级，续航一天没问题。16GB内存起步，建议上32GB。价格虽贵但值得，生产力工具没得说。",
    cover: TECH_IMAGES[5],
    tags: ["科技", "数码", "编程", "好物推荐"],
    author: "程序员老张",
    avatar: AVATARS[0],
    createdAt: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1234, comments: 456, views: 45678 },
    comments: generateInitialComments("tech_6"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你对编程和科技的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.89, freshness: 0.9, collaborative: 0.86 },
    circle: { name: "科技圈", id: "tech" },
    products: [],
    images: [TECH_IMAGES[5]],
    contentType: "article"
  },
];

// 美妆护肤类帖子
const BEAUTY_POSTS: FeedItem[] = [
  {
    id: "beauty_1",
    title: "SK-II 神仙水真实测评｜用了半年皮肤变化",
    body: "混油皮，用了半年最大的感受是皮肤变稳定了，T区出油减少，毛孔细腻了。但干皮姐妹慎入，可能会觉得干。价格虽然贵，但一瓶能用4-5个月，算下来还能接受。",
    cover: BEAUTY_IMAGES[0],
    tags: ["美妆", "护肤", "真实测评", "好物推荐"],
    author: "美妆小仙女",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 4 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 892, comments: 156, views: 23456 },
    comments: generateInitialComments("beauty_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.93,
    recommendReason: "根据你近期浏览的美妆护肤内容推荐",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.88, freshness: 0.85, collaborative: 0.82 },
    circle: { name: "美妆圈", id: "beauty" },
    products: [],
    images: [BEAUTY_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "beauty_2",
    title: "年度爱用彩妆合集｜平价贵价都有",
    body: "粉底液：雅诗兰黛DW（油皮亲妈）；眼影：CT pillow talk（温柔日常）；口红：YSL 416（烂番茄色绝美）；腮红：NARS orgasm（带细闪超好看）。附上妆效实拍图！",
    cover: BEAUTY_IMAGES[1],
    tags: ["美妆", "彩妆", "好物推荐", "购物心得"],
    author: "彩妆控小A",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 2789, saves: 678, comments: 123, views: 18765 },
    comments: generateInitialComments("beauty_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.89,
    recommendReason: "根据你收藏的美妆内容推荐",
    scoreBreakdown: { interestMatch: 0.85, engagement: 0.8, freshness: 0.82, collaborative: 0.78 },
    circle: { name: "美妆圈", id: "beauty" },
    products: [],
    images: [BEAUTY_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "beauty_3",
    title: "La Mer 经典面霜｜贵妇面霜到底值不值？",
    body: "干敏皮救星！用了La Mer经典面霜一个月，皮肤屏障明显修复，泛红减少，保湿力超强。虽然价格贵，但修复效果确实对得起价格。",
    cover: BEAUTY_IMAGES[2],
    tags: ["美妆", "护肤", "贵妇面霜", "真实测评"],
    author: "护肤小达人",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
    stats: { likes: 1987, saves: 456, comments: 89, views: 12345 },
    comments: generateInitialComments("beauty_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.88,
    recommendReason: "根据你对高端护肤的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.86, engagement: 0.82, freshness: 0.84, collaborative: 0.8 },
    circle: { name: "美妆圈", id: "beauty" },
    products: [],
    images: [BEAUTY_IMAGES[2]],
    contentType: "article"
  },
  {
    id: "beauty_4",
    title: "夏日持妆秘籍｜8小时不脱妆",
    body: "夏天化妆最怕脱妆！分享我的持妆秘籍：妆前保湿要做好，控油妆前乳打底，粉底液选持妆型，定妆散粉不能少，最后定妆喷雾锁住。实测8小时不脱妆！",
    cover: BEAUTY_IMAGES[3],
    tags: ["美妆", "彩妆", "夏日", "教程"],
    author: "美妆博主小C",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 234, views: 34567 },
    comments: generateInitialComments("beauty_4"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你对彩妆的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.89, freshness: 0.91, collaborative: 0.87 },
    circle: { name: "美妆圈", id: "beauty" },
    products: [],
    images: [BEAUTY_IMAGES[3]],
    contentType: "article"
  },
  {
    id: "beauty_5",
    title: "香水测评｜斩男香TOP5",
    body: "女生必入的5款香水：Jo Malone蓝风铃（清新）、Diptyque玫瑰（浪漫）、Tom Ford失落樱桃（甜美）、Byredo无人区玫瑰（高级）、Le Labo檀香33（中性）。每一款都让人上头！",
    cover: BEAUTY_IMAGES[4],
    tags: ["美妆", "香水", "好物推荐", "测评"],
    author: "香水控",
    avatar: AVATARS[1],
    createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1567, comments: 345, views: 45678 },
    comments: generateInitialComments("beauty_5"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.95,
    recommendReason: "根据你对香水的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.93, engagement: 0.9, freshness: 0.92, collaborative: 0.88 },
    circle: { name: "美妆圈", id: "beauty" },
    products: [],
    images: [BEAUTY_IMAGES[4]],
    contentType: "article"
  },
];

// 美食类帖子
const FOOD_POSTS: FeedItem[] = [
  {
    id: "food_1",
    title: "魔都必吃｜隐藏在老洋房里的法式甜品",
    body: "藏在法租界的一家宝藏甜品店，招牌提拉米苏入口即化，咖啡味浓郁。环境超适合拍照，复古法式风格。人均80+，性价比很高！",
    cover: FOOD_IMAGES[0],
    tags: ["美食", "探店", "甜品", "咖啡"],
    author: "美食探险家",
    avatar: AVATARS[3],
    createdAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
    stats: { likes: 1890, saves: 345, comments: 78, views: 9876 },
    comments: generateInitialComments("food_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.88,
    recommendReason: "根据你近期的美食搜索记录推荐",
    scoreBreakdown: { interestMatch: 0.85, engagement: 0.75, freshness: 0.88, collaborative: 0.7 },
    circle: { name: "美食圈", id: "food" },
    products: [],
    images: [FOOD_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "food_2",
    title: "北京胡同里的日式烧鸟｜深夜食堂",
    body: "藏在南锣鼓巷附近的日式烧鸟店，鸡肉串烤得恰到好处，酱汁是秘制的。推荐提灯、鸡皮、鸡翅。清酒选择也多，氛围超好，适合约会。",
    cover: FOOD_IMAGES[1],
    tags: ["美食", "探店", "日料", "深夜食堂"],
    author: "美食探索者",
    avatar: AVATARS[3],
    createdAt: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
    stats: { likes: 1567, saves: 289, comments: 56, views: 8765 },
    comments: generateInitialComments("food_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.86,
    recommendReason: "基于你浏览的美食探店内容推荐",
    scoreBreakdown: { interestMatch: 0.82, engagement: 0.78, freshness: 0.8, collaborative: 0.75 },
    circle: { name: "美食圈", id: "food" },
    products: [],
    images: [FOOD_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "food_3",
    title: "成都美食｜本地人推荐的苍蝇馆子",
    body: "来成都一定要吃这些！冒烤鸭、甜水面、蛋烘糕、钵钵鸡...跟着本地人吃准没错。这家藏在居民楼里的冒菜，我连吃了三天！",
    cover: FOOD_IMAGES[2],
    tags: ["美食", "探店", "成都", "小吃"],
    author: "美食旅行家",
    avatar: AVATARS[3],
    createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString(),
    stats: { likes: 2345, saves: 567, comments: 123, views: 15678 },
    comments: generateInitialComments("food_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.91,
    recommendReason: "根据你对美食的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.89, engagement: 0.85, freshness: 0.86, collaborative: 0.82 },
    circle: { name: "美食圈", id: "food" },
    products: [],
    images: [FOOD_IMAGES[2]],
    contentType: "article"
  },
  {
    id: "food_4",
    title: "手冲咖啡入门｜新手必看的咖啡指南",
    body: "手冲咖啡其实很简单！需要的工具：手冲壶、滤杯、滤纸、磨豆机。咖啡豆推荐埃塞俄比亚耶加雪菲，风味明亮，果酸明显。水温92度，1:15粉水比，新手也能冲出好咖啡。",
    cover: FOOD_IMAGES[3],
    tags: ["美食", "咖啡", "教程", "好物推荐"],
    author: "咖啡爱好者",
    avatar: AVATARS[10],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 890, comments: 156, views: 23456 },
    comments: generateInitialComments("food_4"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.92,
    recommendReason: "根据你对咖啡的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.86, freshness: 0.88, collaborative: 0.84 },
    circle: { name: "美食圈", id: "food" },
    products: [],
    images: [FOOD_IMAGES[3]],
    contentType: "article"
  },
  {
    id: "food_5",
    title: "家庭版烤鱼｜比外面餐厅还好吃",
    body: "在家也能做出餐厅级别的烤鱼！鱼选草鱼或清江鱼，先煎后烤。配菜可以加土豆、藕片、豆皮、金针菇。调料用豆瓣酱、火锅底料、花椒辣椒。做法简单，味道绝了！",
    cover: FOOD_IMAGES[4],
    tags: ["美食", "烹饪", "家常菜", "教程"],
    author: "美食厨房",
    avatar: AVATARS[3],
    createdAt: new Date(Date.now() - 8 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 234, views: 34567 },
    comments: generateInitialComments("food_5"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你对烹饪的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.89, freshness: 0.9, collaborative: 0.86 },
    circle: { name: "美食圈", id: "food" },
    products: [],
    images: [FOOD_IMAGES[4]],
    contentType: "article"
  },
];

// 旅行类帖子
const TRAVEL_POSTS: FeedItem[] = [
  {
    id: "travel_1",
    title: "稻城亚丁｜蓝色星球上的最后一片净土",
    body: "徒步十小时，只为看一眼牛奶海和五色海。海拔4700米，每一步都是挑战，但风景绝对值得。建议10月去，秋色最美。记得带氧气瓶和防晒！",
    cover: TRAVEL_IMAGES[0],
    tags: ["旅行", "摄影", "户外", "攻略"],
    author: "旅行摄影师",
    avatar: AVATARS[2],
    createdAt: new Date(Date.now() - 7 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 789, comments: 145, views: 23456 },
    comments: generateInitialComments("travel_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.91,
    recommendReason: "根据你对旅行摄影的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.88, engagement: 0.85, freshness: 0.82, collaborative: 0.8 },
    circle: { name: "旅行圈", id: "travel" },
    products: [],
    images: [TRAVEL_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "travel_2",
    title: "大理洱海｜环湖骑行攻略，美到窒息",
    body: "环洱海骑行130公里，两天一夜。沿途风景太治愈了！推荐从大理古城出发，经过喜洲、双廊，最后到挖色。一定要在喜洲吃破酥粑粑！",
    cover: TRAVEL_IMAGES[1],
    tags: ["旅行", "云南", "骑行", "攻略"],
    author: "骑行爱好者",
    avatar: AVATARS[2],
    createdAt: new Date(Date.now() - 8 * 24 * 3600000).toISOString(),
    stats: { likes: 2987, saves: 654, comments: 98, views: 18765 },
    comments: generateInitialComments("travel_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.92,
    recommendReason: "根据你对旅行和骑行的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.86, freshness: 0.88, collaborative: 0.84 },
    circle: { name: "旅行圈", id: "travel" },
    products: [],
    images: [TRAVEL_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "travel_3",
    title: "新疆伊犁｜夏天的童话世界",
    body: "6-8月的新疆伊犁，美得像童话世界！那拉提草原、喀拉峻草原、赛里木湖、独库公路...每一处都让人惊叹。建议自驾，边走边玩，感受大美新疆。",
    cover: TRAVEL_IMAGES[2],
    tags: ["旅行", "新疆", "草原", "攻略"],
    author: "旅行达人",
    avatar: AVATARS[2],
    createdAt: new Date(Date.now() - 9 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1456, comments: 234, views: 45678 },
    comments: generateInitialComments("travel_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "根据你对旅行的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.94, engagement: 0.91, freshness: 0.92, collaborative: 0.89 },
    circle: { name: "旅行圈", id: "travel" },
    products: [],
    images: [TRAVEL_IMAGES[2]],
    contentType: "article"
  },
  {
    id: "travel_4",
    title: "日本旅行｜东京大阪京都9日游攻略",
    body: "第一次去日本必看！东京推荐浅草寺、涩谷、迪士尼；大阪推荐环球影城、道顿堀；京都推荐清水寺、伏见稻荷大社。交通买JR Pass更划算，美食推荐一兰拉面、蟹道乐。",
    cover: TRAVEL_IMAGES[3],
    tags: ["旅行", "日本", "攻略", "美食"],
    author: "旅行博主",
    avatar: AVATARS[2],
    createdAt: new Date(Date.now() - 10 * 24 * 3600000).toISOString(),
    stats: { likes: 6789, saves: 2345, comments: 456, views: 67890 },
    comments: generateInitialComments("travel_4"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.97,
    recommendReason: "根据你对出境游的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.95, engagement: 0.93, freshness: 0.94, collaborative: 0.91 },
    circle: { name: "旅行圈", id: "travel" },
    products: [],
    images: [TRAVEL_IMAGES[3]],
    contentType: "article"
  },
  {
    id: "travel_5",
    title: "露营装备清单｜新手入门指南",
    body: "露营新手必看！必备装备：帐篷、睡袋、防潮垫、露营灯、户外电源。推荐品牌：牧高笛帐篷、黑冰睡袋、挪客户外。建议先从营地露营开始，安全第一！",
    cover: TRAVEL_IMAGES[4],
    tags: ["旅行", "户外", "露营", "好物推荐"],
    author: "户外达人",
    avatar: AVATARS[11],
    createdAt: new Date(Date.now() - 11 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 234, views: 34567 },
    comments: generateInitialComments("travel_5"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你对户外运动的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.89, freshness: 0.9, collaborative: 0.86 },
    circle: { name: "旅行圈", id: "travel" },
    products: [],
    images: [TRAVEL_IMAGES[4]],
    contentType: "article"
  },
];

// 家居类帖子
const HOME_POSTS: FeedItem[] = [
  {
    id: "home_1",
    title: "宜家改造｜200元改造出租屋书桌",
    body: "用宜家的洞洞板、显示器支架、理线器，把乱糟糟的书桌变得整洁又好看。分享我的布置思路和好物清单，租房党快抄作业！",
    cover: HOME_IMAGES[0],
    tags: ["家居", "装修", "收纳", "好物推荐"],
    author: "家居改造师",
    avatar: AVATARS[6],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    stats: { likes: 2345, saves: 678, comments: 89, views: 15678 },
    comments: generateInitialComments("home_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.87,
    recommendReason: "根据你浏览的家居内容推荐",
    scoreBreakdown: { interestMatch: 0.85, engagement: 0.75, freshness: 0.86, collaborative: 0.72 },
    circle: { name: "家居圈", id: "home" },
    products: [],
    images: [HOME_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "home_2",
    title: "北欧风客厅布置｜软装搭配心得分享",
    body: "装修半年，终于把客厅布置成理想中的样子。浅灰色沙发配原木色茶几，绿植点缀，地毯选的是羊毛材质，温馨又舒适。附上购物清单！",
    cover: HOME_IMAGES[1],
    tags: ["家居", "软装", "北欧风", "装修"],
    author: "家居美学",
    avatar: AVATARS[6],
    createdAt: new Date(Date.now() - 9 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 890, comments: 145, views: 23456 },
    comments: generateInitialComments("home_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.93,
    recommendReason: "根据你对家居美学的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.88, freshness: 0.85, collaborative: 0.82 },
    circle: { name: "家居圈", id: "home" },
    products: [],
    images: [HOME_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "home_3",
    title: "厨房收纳｜空间利用最大化",
    body: "小厨房也能井井有条！推荐这几个收纳神器：抽屉分隔板、壁挂调料架、转角拉篮、保鲜盒收纳架。收纳后空间利用率提升50%！",
    cover: HOME_IMAGES[2],
    tags: ["家居", "收纳", "厨房", "好物推荐"],
    author: "收纳达人",
    avatar: AVATARS[6],
    createdAt: new Date(Date.now() - 4 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1678, comments: 234, views: 45678 },
    comments: generateInitialComments("home_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.95,
    recommendReason: "根据你对收纳的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.93, engagement: 0.9, freshness: 0.91, collaborative: 0.88 },
    circle: { name: "家居圈", id: "home" },
    products: [],
    images: [HOME_IMAGES[2]],
    contentType: "article"
  },
  {
    id: "home_4",
    title: "绿植推荐｜好养又好看的室内植物",
    body: "新手也能养活的室内植物：龟背竹、琴叶榕、橡皮树、绿萝、虎皮兰。这些植物耐阴好养，还能净化空气。分享养护技巧，让你的家充满生机！",
    cover: HOME_IMAGES[3],
    tags: ["家居", "绿植", "好物推荐", "教程"],
    author: "绿植爱好者",
    avatar: AVATARS[6],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 189, views: 34567 },
    comments: generateInitialComments("home_4"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.92,
    recommendReason: "根据你对绿植的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.9, engagement: 0.87, freshness: 0.88, collaborative: 0.84 },
    circle: { name: "家居圈", id: "home" },
    products: [],
    images: [HOME_IMAGES[3]],
    contentType: "article"
  },
];

// 健身类帖子
const FITNESS_POSTS: FeedItem[] = [
  {
    id: "fitness_1",
    title: "跟着帕梅拉练30天｜体态变化有多大",
    body: "每天30分钟，坚持30天。腰围从68cm减到63cm，马甲线也出来了。分享我的训练计划和饮食搭配，想瘦的姐妹看过来！",
    cover: FITNESS_IMAGES[0],
    tags: ["健身", "减脂", "瑜伽", "健康"],
    author: "健身小姐姐",
    avatar: AVATARS[7],
    createdAt: new Date(Date.now() - 8 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1234, comments: 234, views: 45678 },
    comments: generateInitialComments("fitness_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.94,
    recommendReason: "根据你近期的健身相关内容推荐",
    scoreBreakdown: { interestMatch: 0.92, engagement: 0.88, freshness: 0.85, collaborative: 0.82 },
    circle: { name: "健身圈", id: "fitness" },
    products: [],
    images: [FITNESS_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "fitness_2",
    title: "减脂餐食谱｜一周不重样",
    body: "减脂期也能吃得开心！周一：鸡胸肉沙拉；周二：三文鱼牛油果碗；周三：虾仁藜麦饭；周四：牛肉西兰花；周五：豆腐鸡胸肉丸；周末：放纵餐。附详细做法！",
    cover: FITNESS_IMAGES[1],
    tags: ["健身", "减脂", "健康饮食", "食谱"],
    author: "健康饮食家",
    avatar: AVATARS[7],
    createdAt: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
    stats: { likes: 6789, saves: 2345, comments: 456, views: 56789 },
    comments: generateInitialComments("fitness_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "根据你对健康饮食的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.94, engagement: 0.91, freshness: 0.92, collaborative: 0.89 },
    circle: { name: "健身圈", id: "fitness" },
    products: [],
    images: [FITNESS_IMAGES[1]],
    contentType: "article"
  },
  {
    id: "fitness_3",
    title: "瑜伽入门｜10个基础体式",
    body: "瑜伽新手必学的10个体式：山式、下犬式、猫牛式、战士一式、战士二式、三角式、桥式、鱼式、婴儿式、摊尸式。每天练习15分钟，改善体态缓解压力。",
    cover: FITNESS_IMAGES[2],
    tags: ["健身", "瑜伽", "教程", "健康"],
    author: "瑜伽老师",
    avatar: AVATARS[7],
    createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1345, comments: 234, views: 34567 },
    comments: generateInitialComments("fitness_3"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.93,
    recommendReason: "根据你对瑜伽的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.91, engagement: 0.88, freshness: 0.89, collaborative: 0.85 },
    circle: { name: "健身圈", id: "fitness" },
    products: [],
    images: [FITNESS_IMAGES[2]],
    contentType: "article"
  },
];

// 宠物类帖子
const PET_POSTS: FeedItem[] = [
  {
    id: "pet_1",
    title: "养猫必备｜新手铲屎官避坑指南",
    body: "接猫三个月，总结的实用好物和避坑经验。猫粮推荐渴望、爱肯拿，猫砂推荐豆腐砂，还有猫爬架、逗猫棒等。新手必看！",
    cover: PET_IMAGES[0],
    tags: ["宠物", "猫咪", "好物推荐", "种草分享"],
    author: "铲屎官日记",
    avatar: AVATARS[8],
    createdAt: new Date(Date.now() - 4 * 24 * 3600000).toISOString(),
    stats: { likes: 3456, saves: 890, comments: 167, views: 23456 },
    comments: generateInitialComments("pet_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.9,
    recommendReason: "根据你浏览的宠物内容推荐",
    scoreBreakdown: { interestMatch: 0.88, engagement: 0.8, freshness: 0.84, collaborative: 0.78 },
    circle: { name: "宠物圈", id: "pet" },
    products: [],
    images: [PET_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "pet_2",
    title: "狗狗训练｜一招教会狗狗坐下",
    body: "训练狗狗坐下其实很简单！准备零食，说\"坐下\"同时用手轻轻按狗狗屁股，坐下后立刻给奖励。每天训练5-10分钟，一周就能学会。",
    cover: PET_IMAGES[1],
    tags: ["宠物", "狗狗", "训练", "教程"],
    author: "训犬师",
    avatar: AVATARS[8],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    stats: { likes: 2789, saves: 678, comments: 123, views: 19876 },
    comments: generateInitialComments("pet_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.91,
    recommendReason: "根据你对养狗的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.89, engagement: 0.85, freshness: 0.87, collaborative: 0.83 },
    circle: { name: "宠物圈", id: "pet" },
    products: [],
    images: [PET_IMAGES[1]],
    contentType: "article"
  },
];

// 时尚穿搭类帖子
const FASHION_POSTS: FeedItem[] = [
  {
    id: "fashion_1",
    title: "夏日穿搭｜5套显高显瘦穿搭公式",
    body: "158小个子穿搭分享！高腰裤+A字裙+短上衣，拉长比例。附上5套不同风格的搭配，上班、约会、旅行都能穿。",
    cover: FASHION_IMAGES[0],
    tags: ["穿搭", "时尚", "小个子穿搭", "好物推荐"],
    author: "时尚博主",
    avatar: AVATARS[4],
    createdAt: new Date(Date.now() - 10 * 24 * 3600000).toISOString(),
    stats: { likes: 4567, saves: 1234, comments: 234, views: 34567 },
    comments: generateInitialComments("fashion_1"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.95,
    recommendReason: "根据你对时尚穿搭的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.93, engagement: 0.9, freshness: 0.88, collaborative: 0.86 },
    circle: { name: "时尚圈", id: "fashion" },
    products: [],
    images: [FASHION_IMAGES[0]],
    contentType: "article"
  },
  {
    id: "fashion_2",
    title: "包包合集｜平价大牌都有",
    body: "分享我的包包收藏！日常通勤：Longchamp饺子包；约会必备：Coach tabby；旅行实用：LV neverfull；平价好物：小ck、Pedro。附购买渠道和价格！",
    cover: FASHION_IMAGES[1],
    tags: ["穿搭", "时尚", "鞋包", "好物推荐"],
    author: "包包控",
    avatar: AVATARS[4],
    createdAt: new Date(Date.now() - 8 * 24 * 3600000).toISOString(),
    stats: { likes: 5678, saves: 1678, comments: 345, views: 45678 },
    comments: generateInitialComments("fashion_2"),
    viewer: { liked: false, saved: false, wanted: false },
    recommendationScore: 0.96,
    recommendReason: "根据你对时尚单品的兴趣推荐",
    scoreBreakdown: { interestMatch: 0.94, engagement: 0.91, freshness: 0.92, collaborative: 0.88 },
    circle: { name: "时尚圈", id: "fashion" },
    products: [],
    images: [FASHION_IMAGES[1]],
    contentType: "article"
  },
];

// 合并所有帖子
const ENHANCED_FEED: FeedItem[] = [
  ...ACCESSORY_POSTS, ...TECH_POSTS, ...BEAUTY_POSTS, ...FOOD_POSTS, ...TRAVEL_POSTS,
  ...HOME_POSTS, ...FITNESS_POSTS, ...PET_POSTS, ...FASHION_POSTS, ...VIDEO_POSTS
];

// 商品数据
const ENHANCED_PRODUCTS: Product[] = [
  { id: "p1", name: "iPhone 15 Pro Max", brand: "Apple", price: 9999, image: TECH_IMAGES[0], category: "数码", discount: true, oldPrice: 10999 },
  { id: "p2", name: "索尼 WH-1000XM5", brand: "Sony", price: 1999, image: TECH_IMAGES[1], category: "数码", discount: false },
  { id: "p3", name: "SK-II 神仙水 230ml", brand: "SK-II", price: 1540, image: BEAUTY_IMAGES[0], category: "美妆", discount: true, oldPrice: 1790 },
  { id: "p4", name: "YSL 口红 #416", brand: "YSL", price: 320, image: BEAUTY_IMAGES[1], category: "美妆", discount: false },
  { id: "p5", name: "Lululemon 瑜伽裤", brand: "Lululemon", price: 850, image: FITNESS_IMAGES[0], category: "穿搭", discount: true, oldPrice: 950 },
  { id: "p6", name: "戴森 V15 吸尘器", brand: "Dyson", price: 4999, image: HOME_IMAGES[1], category: "家居", discount: false },
  { id: "p7", name: "iPad Pro 2024", brand: "Apple", price: 8999, image: TECH_IMAGES[2], category: "数码", discount: true, oldPrice: 9499 },
  { id: "p8", name: "Marshall 音箱", brand: "Marshall", price: 1999, image: TECH_IMAGES[5], category: "数码", discount: false },
  { id: "p9", name: "Nespresso 咖啡机", brand: "Nespresso", price: 2999, image: FOOD_IMAGES[3], category: "家居", discount: false },
  { id: "p10", name: "Apple Watch Series 9", brand: "Apple", price: 2999, image: TECH_IMAGES[3], category: "数码", discount: true, oldPrice: 3199 },
  { id: "p11", name: "La Mer 经典面霜", brand: "La Mer", price: 2680, image: BEAUTY_IMAGES[2], category: "美妆", discount: false },
  { id: "p12", name: "Nike Air Max", brand: "Nike", price: 899, image: FASHION_IMAGES[2], category: "穿搭", discount: true, oldPrice: 1099 },
  { id: "p13", name: "APM 流星项链", brand: "APM Monaco", price: 1280, image: ACCESSORY_IMAGES[0], category: "配饰", discount: false },
  { id: "p14", name: "DW 经典手表", brand: "Daniel Wellington", price: 899, image: ACCESSORY_IMAGES[2], category: "配饰", discount: true, oldPrice: 1290 },
];

// 圈层数据
const ENHANCED_CIRCLES: Circle[] = [
  { id: "circ_1", name: "数码好物圈", cover: TECH_IMAGES[4], memberCount: 15678, joined: true, description: "分享数码好物", tags: ["数码", "好物"] },
  { id: "circ_2", name: "美妆种草圈", cover: BEAUTY_IMAGES[6], memberCount: 12345, joined: true, description: "种草美妆好物", tags: ["美妆", "护肤"] },
  { id: "circ_3", name: "美食探店圈", cover: FOOD_IMAGES[1], memberCount: 9876, joined: false, description: "分享美食探店", tags: ["美食", "探店"] },
  { id: "circ_4", name: "旅行摄影圈", cover: TRAVEL_IMAGES[0], memberCount: 8765, joined: true, description: "分享旅行美景", tags: ["旅行", "摄影"] },
  { id: "circ_5", name: "健身打卡圈", cover: FITNESS_IMAGES[2], memberCount: 7654, joined: false, description: "打卡健身", tags: ["健身", "健康"] },
  { id: "circ_6", name: "家居改造圈", cover: HOME_IMAGES[2], memberCount: 6543, joined: false, description: "分享家居改造", tags: ["家居", "装修"] },
  { id: "circ_7", name: "宠物日常圈", cover: PET_IMAGES[0], memberCount: 5432, joined: false, description: "晒宠物", tags: ["宠物", "猫咪"] },
  { id: "circ_8", name: "时尚穿搭圈", cover: FASHION_IMAGES[0], memberCount: 11234, joined: false, description: "分享穿搭技巧", tags: ["穿搭", "时尚"] },
  { id: "circ_9", name: "咖啡爱好者圈", cover: FOOD_IMAGES[3], memberCount: 4321, joined: false, description: "分享咖啡知识", tags: ["咖啡", "美食"] },
  { id: "circ_10", name: "户外运动圈", cover: TRAVEL_IMAGES[4], memberCount: 3210, joined: false, description: "分享户外体验", tags: ["户外", "运动"] },
  { id: "circ_11", name: "配饰美学圈", cover: ACCESSORY_IMAGES[1], memberCount: 2345, joined: false, description: "分享配饰搭配", tags: ["配饰", "时尚"] },
];

// ==================== 辅助组件 ====================

function ScoreBreakdown({ item }: { item: FeedItem }) {
  const segments = [
    { label: "种草匹配", value: item.scoreBreakdown?.interestMatch * 50 || 25, color: "#a78bfa" },
    { label: "互动热度", value: item.scoreBreakdown?.engagement * 25 || 15, color: "#fbbf24" },
    { label: "新鲜度", value: item.scoreBreakdown?.freshness * 15 || 10, color: "#34d399" },
    { label: "相似推荐", value: item.scoreBreakdown?.collaborative * 10 || 5, color: "#60a5fa" },
  ];
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const displayTotal = Math.round((item.recommendationScore || 0.75) * 100);

  return (
    <div className="mt-2 px-1">
      <div className="flex items-center gap-1 text-[10px] text-muted-foreground flex-wrap">
        {segments.map((segment, idx) => (
          <span key={segment.label} className="inline-flex items-center">
            <span style={{ color: segment.color }}>{segment.label}{segment.value.toFixed(0)}</span>
            {idx < segments.length - 1 && <span className="mx-0.5">+</span>}
          </span>
        ))}
        <span className="ml-1 font-bold text-purple-400">= {displayTotal}分</span>
      </div>
      <div className="flex gap-0.5 mt-1 h-1 rounded-full overflow-hidden">
        {segments.map((segment, idx) => (
          <div
            key={segment.label}
            style={{ width: total > 0 ? (segment.value / total) * 100 : 25, background: segment.color }}
            className={idx === 0 ? "rounded-l-full" : idx === segments.length - 1 ? "rounded-r-full" : ""}
          />
        ))}
      </div>
    </div>
  );
}

function FeedDetailModal({ item, onClose, onComment, onWant }: any) {
  const coverUrl = getFullUrl(item.cover);
  const isVideo = (item.contentType === 'video' || item.videoUrl) && item.videoUrl;
  const videoSrc = isVideo ? getFullUrl(item.videoUrl) : null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-card w-full sm:max-w-3xl sm:rounded-2xl max-h-[88vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-semibold">种草详情</span>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto">
          {isVideo && videoSrc ? (
            <video 
              src={videoSrc} 
              poster={item.videoCover ? getFullUrl(item.videoCover) : coverUrl}
              className="w-full h-64 md:h-80 object-cover" 
              controls 
              autoPlay={false}
              controlsList="nodownload"
              onError={(e) => console.warn('视频加载失败，使用封面图:', videoSrc)}
            />
          ) : (
            <div className="h-64 md:h-80 bg-cover bg-center relative" style={{ backgroundImage: `url(${coverUrl})` }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex gap-1.5 flex-wrap mb-2">
                  {(item.tags || []).slice(0, 5).map((tag: string) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-black/45 backdrop-blur text-white/90 text-[10px]">#{tag}</span>
                  ))}
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white drop-shadow-lg">{item.title}</h2>
              </div>
            </div>
          )}
          <div className="p-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-purple-500/30" style={{ backgroundImage: `url(${getFullUrl(item.avatar)})` }} />
              <div className="min-w-0">
                <div className="text-sm font-medium">{item.author}</div>
                <div className="text-xs text-muted-foreground">{item.circle?.name || "种草社区"}</div>
              </div>
              <span className="ml-auto px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 text-xs font-bold">
                {Math.round((item.recommendationScore || 0.75) * 100)}% 匹配
              </span>
            </div>
            <p className="text-sm leading-7 text-foreground/85 whitespace-pre-wrap">{item.body}</p>
            <div className="rounded-2xl bg-secondary/30 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold mb-2">
                <Info className="w-4 h-4 text-purple-400" /> 为什么推荐给你
              </div>
              <p className="text-xs text-muted-foreground mb-3">{item.recommendReason || "基于你的种草兴趣和互动行为推荐"}</p>
              <ScoreBreakdown item={item} />
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-border flex gap-2">
          <button onClick={onComment} className="flex-1 h-10 rounded-full bg-secondary/60 text-sm font-medium hover:bg-secondary transition-colors">查看评论</button>
          <button onClick={onWant} className={`flex-1 h-10 rounded-full text-sm font-medium transition-colors ${item.viewer?.wanted ? "bg-amber-500/15 text-amber-400" : "bg-gradient-to-r from-amber-500 to-orange-600 text-white"}`}>
            {item.viewer?.wanted ? "已加入想买" : "加入想买"}
          </button>
        </div>
      </div>
    </div>
  );
}

// 评论组件 - 支持显示和添加评论
function CommentSection({ item, onClose, onAddComment, currentUser }: any) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [comments, setComments] = useState(item.comments || []);

  // 加载本地保存的评论
  useEffect(() => {
    const savedComments = localStorage.getItem(`comments_${item.id}`);
    if (savedComments) {
      try {
        const parsed = JSON.parse(savedComments);
        setComments(parsed);
      } catch (e) {}
    } else if (item.comments && item.comments.length > 0) {
      setComments(item.comments);
    }
  }, [item.id, item.comments]);

  const handleSubmit = async () => {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    
    const newComment = {
      id: `comment_${Date.now()}_${Math.random()}`,
      author: currentUser?.username || "灵感探索者",
      avatar: currentUser?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=current_user",
      content: text.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: []
    };
    
    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    localStorage.setItem(`comments_${item.id}`, JSON.stringify(updatedComments));
    
    if (onAddComment) {
      await onAddComment(item.id, text.trim(), newComment);
    }
    setText("");
    setSubmitting(false);
    toast.success('评论发布成功');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-card w-full sm:max-w-lg sm:rounded-2xl max-h-[70vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-semibold">评论 ({comments.length})</span>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">暂无评论，快来抢沙发</div>
          ) : (
            comments.map((c: any) => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.author}`})` }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{c.author}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {c.createdAt ? new Date(c.createdAt).toLocaleString() : "刚刚"}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/80 mt-0.5">{c.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="p-4 border-t border-border">
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !submitting && handleSubmit()}
              placeholder="写下你的评论..."
              className="flex-1 bg-secondary/50 rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-500/30"
            />
            <button onClick={handleSubmit} disabled={submitting} className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-white hover:opacity-90 transition-opacity disabled:opacity-50">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden animate-pulse">
      <div className="h-40 bg-secondary/50" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 bg-secondary/50 rounded" />
        <div className="h-3 w-1/2 bg-secondary/50 rounded" />
        <div className="flex gap-2">
          <div className="h-6 w-12 bg-secondary/50 rounded-full" />
          <div className="h-6 w-12 bg-secondary/50 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// ==================== 主组件 ====================

export default function FeedPage() {
  const store = useAppStore();
  const { 
    toggleLike, toggleSave, toggleWant, addToCart, addComment,
    user: storeUser, feed: storeFeed, products: storeProducts, circles: storeCircles
  } = store;
  
  const [activeTag, setActiveTag] = useState("全部");
  const [query, setQuery] = useState("");
  const [contentFilter, setContentFilter] = useState<ContentFilter>("all");
  const [interestOpen, setInterestOpen] = useState(false);
  const [expandedReasonId, setExpandedReasonId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<FeedItem | null>(null);
  const [commentItem, setCommentItem] = useState<FeedItem | null>(null);
  const [sortBy, setSortBy] = useState<"recommend" | "hot" | "new">("recommend");
  const [loading, setLoading] = useState(true);
  
  // 用户想买记录（用于推荐算法）
  const [userWantedItems, setUserWantedItems] = useState<string[]>([]);
  // 基于想买的推荐结果
  const [wantedBasedRecommendations, setWantedBasedRecommendations] = useState<FeedItem[]>([]);
  
  const currentUser = {
    id: "local_user",
    username: "灵感探索者",
    email: "user@intu.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=intu_user&backgroundColor=8b5cf6",
    bio: "热爱分享生活中的美好✨",
    checkinStreak: 7,
    diversityScore: 0.72,
    interests: ["数码", "美妆", "美食", "旅行", "摄影", "健身", "家居", "宠物", "穿搭", "配饰"],
    profile: { 
      "数码": 0.88, "美妆": 0.82, "美食": 0.78, "旅行": 0.75, 
      "摄影": 0.72, "健身": 0.68, "家居": 0.65, "宠物": 0.62,
      "穿搭": 0.60, "护肤": 0.55, "时尚": 0.58, "咖啡": 0.52, "配饰": 0.65
    }
  };

  const safeFeed = useMemo(() => {
    const feedSource = storeFeed && Array.isArray(storeFeed) && storeFeed.length > 0 
      ? [...ENHANCED_FEED, ...storeFeed] 
      : ENHANCED_FEED;
    return feedSource.map(item => ({
      ...item,
      viewer: { liked: false, saved: false, wanted: false },
      comments: item.comments || []
    }));
  }, [storeFeed]);
  
  const safeProducts = useMemo(() => ENHANCED_PRODUCTS, []);
  const safeCircles = useMemo(() => ENHANCED_CIRCLES, []);

  const [userPosts, setUserPosts] = useState<FeedItem[]>([]);
  
  // 加载用户发布的内容
  useEffect(() => {
    const loadUserPosts = () => {
      const savedPosts = localStorage.getItem('user_posts');
      if (savedPosts) {
        try {
          const posts = JSON.parse(savedPosts);
          const converted = posts.map((post: any, idx: number) => {
            const hasVideo = !!post.videoUrl;
            const finalContentType = hasVideo ? 'video' : (post.contentType || "article");
            return {
              id: post.id || `user_post_${idx}`,
              title: post.title || "无标题",
              body: post.content || "",
              cover: post.images?.[0] || post.videoCover || HIGH_QUALITY_IMAGES[idx % HIGH_QUALITY_IMAGES.length],
              tags: post.tags || [],
              author: post.user_name || "种草达人",
              avatar: post.user_avatar || AVATARS[idx % AVATARS.length],
              createdAt: post.created_at || new Date().toISOString(),
              stats: { likes: post.likes || 0, saves: 0, comments: 0, views: 0 },
              comments: [],
              viewer: { liked: false, saved: false, wanted: false },
              recommendationScore: 0.75,
              recommendReason: "你刚刚发布的种草笔记",
              scoreBreakdown: { interestMatch: 0.7, engagement: 0.2, freshness: 0.1, collaborative: 0.05 },
              circle: { name: post.category || "种草圈", id: post.category || "general" },
              products: [],
              videoUrl: post.videoUrl || null,
              videoCover: post.videoCover || null,
              contentType: finalContentType,
              images: post.images || []
            };
          });
          setUserPosts(converted);
        } catch (e) { console.error('加载本地帖子失败:', e); }
      }
    };
    loadUserPosts();
    const handleStorageChange = (e: StorageEvent) => { if (e.key === 'user_posts') loadUserPosts(); };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 加载用户想买记录
  useEffect(() => {
    const savedWanted = localStorage.getItem('user_wanted_items');
    if (savedWanted) {
      try {
        setUserWantedItems(JSON.parse(savedWanted));
      } catch (e) {}
    }
  }, []);

  // 基于用户想买的内容进行推荐算法
  useEffect(() => {
    if (userWantedItems.length === 0) {
      setWantedBasedRecommendations([]);
      return;
    }
    
    const wantedTags: string[] = [];
    userWantedItems.forEach(itemId => {
      const post = [...ENHANCED_FEED, ...userPosts].find(p => p.id === itemId);
      if (post && post.tags) {
        wantedTags.push(...post.tags);
      }
    });
    
    const tagFrequency = new Map<string, number>();
    wantedTags.forEach(tag => tagFrequency.set(tag, (tagFrequency.get(tag) || 0) + 1));
    
    const allPosts = [...ENHANCED_FEED, ...userPosts];
    const recommendations = allPosts.filter(post => {
      if (userWantedItems.includes(post.id)) return false;
      const matchScore = post.tags?.filter(tag => tagFrequency.has(tag)).length || 0;
      return matchScore > 0;
    }).sort((a, b) => {
      const scoreA = a.tags?.filter(tag => tagFrequency.has(tag)).length || 0;
      const scoreB = b.tags?.filter(tag => tagFrequency.has(tag)).length || 0;
      return scoreB - scoreA;
    }).slice(0, 3);
    
    setWantedBasedRecommendations(recommendations);
  }, [userWantedItems, userPosts]);

  const allFeed = useMemo(() => {
    const combined = [...safeFeed, ...userPosts];
    const uniqueMap = new Map();
    combined.forEach(item => { if (item && item.id && !uniqueMap.has(item.id)) uniqueMap.set(item.id, item); });
    const recommendedIds = new Set(wantedBasedRecommendations.map(r => r.id));
    const normalItems = Array.from(uniqueMap.values()).filter(item => !recommendedIds.has(item.id));
    return [...wantedBasedRecommendations, ...normalItems];
  }, [safeFeed, userPosts, wantedBasedRecommendations]);
  
  const tags = useMemo(() => {
    const tagCounts = new Map<string, number>();
    allFeed.forEach((item) => { (item.tags || []).forEach((tag) => tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)); });
    const rankedTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
    const uniqueTags = [...new Set([...ALL_TAGS, ...rankedTags])];
    return ["全部", ...uniqueTags.slice(0, 19)];
  }, [allFeed]);
  
  const joinedCircleIds = useMemo(() => new Set(safeCircles.filter((c: Circle) => c.joined).map((c: Circle) => c.id)), [safeCircles]);
  
  const filteredFeed = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let items = [...allFeed];
    if (activeTag !== "全部") items = items.filter((f) => (f.tags || []).includes(activeTag));
    if (contentFilter === "saved") items = items.filter((item) => item.viewer?.saved);
    if (contentFilter === "wanted") items = items.filter((item) => item.viewer?.wanted);
    if (contentFilter === "joined") items = items.filter((item) => joinedCircleIds.has(item.circle?.id || ""));
    if (normalizedQuery) {
      items = items.filter((item) => [item.title, item.body, item.author, item.circle?.name, ...(item.tags || [])]
        .some((value) => value?.toLowerCase().includes(normalizedQuery)));
    }
    if (sortBy === "hot") items = [...items].sort((a, b) => (b.stats?.likes || 0) - (a.stats?.likes || 0));
    else if (sortBy === "new") items = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else items = [...items].sort((a, b) => (b.recommendationScore || 0) - (b.recommendationScore || 0));
    return items;
  }, [allFeed, activeTag, contentFilter, joinedCircleIds, query, sortBy]);
  
  const interestEntries = useMemo(() => Object.entries(currentUser.profile), []);
  const sortedInterestEntries = useMemo(() => [...interestEntries].sort((a, b) => b[1] - a[1]), [interestEntries]);
  const topInterest = sortedInterestEntries[0];
  const hotCircles = useMemo(() => safeCircles.filter((c: Circle) => c.joined).slice(0, 4), [safeCircles]);
  
  const formatTime = useCallback((iso: string) => {
    if (!iso) return "刚刚";
    const diff = Date.now() - new Date(iso).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return "刚刚";
    if (hours < 24) return `${hours}小时前`;
    if (hours < 48) return "昨天";
    return `${Math.floor(hours / 24)}天前`;
  }, []);
  
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {};
    allFeed.forEach(item => {
      const category = item.circle?.name?.replace('圈', '') || item.tags?.[0] || "其他";
      stats[category] = (stats[category] || 0) + 1;
    });
    return stats;
  }, [allFeed]);

  const renderMediaContent = (item: FeedItem) => {
    const isVideo = (item.contentType === 'video' || (item.videoUrl && item.videoUrl.length > 0)) && item.videoUrl;
    
    if (isVideo) {
      const videoSrc = getFullUrl(item.videoUrl);
      const posterSrc = item.videoCover ? getFullUrl(item.videoCover) : getFullUrl(item.cover);
      return (
        <div className="relative w-full h-52 md:h-64 bg-black">
          <video 
            src={videoSrc} 
            poster={posterSrc} 
            className="w-full h-full object-cover" 
            controls 
            preload="metadata"
            playsInline
            onError={(e) => console.warn('视频加载失败，使用封面图:', videoSrc)}
            onLoadedData={() => console.log('视频加载成功:', videoSrc)}
          />
          <div className="absolute bottom-2 right-2 bg-black/60 rounded-full px-2 py-1 text-white text-xs flex items-center gap-1">
            <Play className="w-3 h-3" />
            视频
          </div>
        </div>
      );
    }
    
    if (item.images && item.images.length > 0) {
      const imgSrc = getFullUrl(item.images[0]);
      return <img src={imgSrc} alt={item.title} className="w-full h-52 md:h-64 object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/800/600'; }} />;
    }
    if (item.cover && !item.contentType?.startsWith('video')) {
      const coverSrc = getFullUrl(item.cover);
      return <img src={coverSrc} alt={item.title} className="w-full h-52 md:h-64 object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/800/600'; }} />;
    }
    return <div className="w-full h-52 md:h-64 bg-gradient-to-r from-purple-500/30 to-indigo-500/30 flex items-center justify-center"><Camera className="w-12 h-12 text-purple-400" /></div>;
  };

  // 处理点赞
  const handleLike = (itemId: string, tags: string[]) => {
    if (toggleLike) toggleLike(itemId);
    toast.success('已点赞');
  };
  
  // 处理收藏
  const handleSave = (itemId: string) => {
    if (toggleSave) toggleSave(itemId);
    toast.success('已添加到收藏');
  };
  
  // 处理想买 - 更新本地存储和推荐算法
  const handleWant = (itemId: string, tags: string[]) => {
    if (toggleWant) toggleWant(itemId);
    
    const newWanted = userWantedItems.includes(itemId) 
      ? userWantedItems.filter(id => id !== itemId)
      : [...userWantedItems, itemId];
    setUserWantedItems(newWanted);
    localStorage.setItem('user_wanted_items', JSON.stringify(newWanted));
    
    toast.success(userWantedItems.includes(itemId) ? '已取消想买' : '已加入想买清单');
  };
  
  // 处理购买
  const handleBuy = (productId: string, category: string) => {
    if (addToCart) addToCart(productId);
    toast.success('已添加到购物车');
  };
  
  // 处理评论
  const handleAddComment = (itemId: string, content: string, newComment: any) => {
    if (addComment) addComment(itemId, currentUser.username, content);
    // 保存到 localStorage
    const savedComments = localStorage.getItem(`comments_${itemId}`);
    let comments = savedComments ? JSON.parse(savedComments) : [];
    comments = [newComment, ...comments];
    localStorage.setItem(`comments_${itemId}`, JSON.stringify(comments));
  };
  
  // 处理分享
  const handleShare = (postId: string, title: string) => {
    sharePost(postId, title);
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen pb-10">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 左侧：兴趣画像 */}
          <div className="lg:col-span-3 order-2 lg:order-1">
            <div className="sticky top-20 space-y-4">
              {/* 用户信息卡片 */}
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-cover bg-center border-2 border-purple-500" style={{ backgroundImage: `url(${currentUser.avatar})` }} />
                  <div className="flex-1">
                    <div className="font-bold">{currentUser.username}</div>
                    <div className="text-xs text-muted-foreground">{currentUser.email}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-purple-400">🔥 连签 {currentUser.checkinStreak}天</span>
                      <span className="text-xs text-emerald-400">📊 {Math.round(currentUser.diversityScore * 100)}%</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.location.href = '/profile'} className="flex-1 py-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm">个人主页</button>
                  <button onClick={() => window.location.href = '/fabu'} className="flex-1 py-2 rounded-full bg-secondary/50 text-sm">发布笔记</button>
                </div>
              </div>

              {/* 兴趣画像卡片 */}
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400" /> 种草兴趣画像</h3>
                  <button onClick={() => setInterestOpen(!interestOpen)} className="text-xs text-purple-400">
                    {interestOpen ? "收起" : "展开"} <ChevronDown className={`w-3 h-3 inline transition-transform ${interestOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>
                <div className="text-center mb-4">
                  <div className="text-3xl mb-1">{topInterest ? INTEREST_ICONS[topInterest[0]] || "🌟" : "🌟"}</div>
                  <div className="text-xs text-muted-foreground">最感兴趣: <span className="text-purple-400 font-bold">{topInterest?.[0] || "探索中"}</span></div>
                </div>
                <div className="space-y-2.5">
                  {sortedInterestEntries.slice(0, 6).map(([tag, weight]) => (
                    <div key={tag}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="flex items-center gap-1"><span>{INTEREST_ICONS[tag] || "🏷️"}</span><span>{tag}</span></span>
                        <span className="text-purple-400 font-bold">{(weight * 100).toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${weight * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 模块统计 */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" /> 种草品类统计</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(categoryStats).slice(0, 8).map(([cat, count]) => (
                    <div key={cat} className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-secondary/30">
                      <span className="flex items-center gap-1"><span>{INTEREST_ICONS[cat] || "📄"}</span><span>{cat}</span></span>
                      <span className="text-purple-400 font-medium">{count}篇</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 信息茧房检测 */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Eye className="w-4 h-4 text-emerald-400" /> 信息茧房检测</h3>
                <div className="text-center">
                  <div className={`text-3xl font-extrabold ${currentUser.diversityScore > 0.7 ? "text-emerald-400" : "text-amber-400"}`}>
                    {Math.round(currentUser.diversityScore * 100)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {currentUser.diversityScore > 0.7 ? "兴趣多元，探索良好" : "兴趣适中，可以更开放"}
                  </div>
                  <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${currentUser.diversityScore > 0.7 ? "bg-emerald-500" : "bg-amber-500"}`}
                      style={{ width: `${currentUser.diversityScore * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* 基于想买的推荐 */}
              {wantedBasedRecommendations.length > 0 && (
                <div className="glass-panel rounded-2xl p-5 bg-gradient-to-r from-amber-500/10 to-orange-500/10">
                  <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                    <Sparkle className="w-4 h-4 text-amber-400" /> 根据你的「想买」推荐
                  </h3>
                  <div className="space-y-2">
                    {wantedBasedRecommendations.slice(0, 3).map(rec => (
                      <button
                        key={rec.id}
                        onClick={() => setDetailItem(rec)}
                        className="w-full text-left p-2 rounded-lg bg-white/50 dark:bg-slate-800/50 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors"
                      >
                        <div className="text-xs font-medium line-clamp-1">{rec.title}</div>
                        <div className="text-[10px] text-purple-400 mt-1">基于你的想买清单推荐</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {interestOpen && (
                <div className="glass-panel rounded-2xl p-5 animate-fade-up">
                  <h3 className="font-bold text-sm mb-3">🎯 种草推荐因子权重</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span>🧬 种草兴趣匹配</span><span className="text-purple-400 font-bold">50%</span></div>
                    <div className="flex justify-between"><span>🔥 互动热度</span><span className="text-amber-400 font-bold">25%</span></div>
                    <div className="flex justify-between"><span>⏰ 内容新鲜度</span><span className="text-emerald-400 font-bold">15%</span></div>
                    <div className="flex justify-between"><span>👥 协同过滤</span><span className="text-blue-400 font-bold">10%</span></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 中间：内容流 */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            {/* 发布入口 */}
            <div className="glass-panel rounded-2xl p-4 mb-4 flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = '/fabu'}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-white"><Plus className="w-5 h-5" /></div>
              <div className="flex-1 bg-secondary/30 rounded-full px-4 py-2.5 text-sm text-muted-foreground">分享你的种草笔记...</div>
              <button className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm font-medium">发布</button>
            </div>

            {/* 搜索框 */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索种草笔记、好物、作者或圈层..." className="w-full h-11 rounded-2xl bg-secondary/40 border border-border/60 pl-10 pr-10 text-sm outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/15 transition-all" />
              {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-secondary"><X className="w-3.5 h-3.5 text-muted-foreground" /></button>}
            </div>

            {/* 标签栏 */}
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-4 mb-2">
              {tags.slice(0, 15).map((tag) => (
                <button key={tag} onClick={() => setActiveTag(tag)} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTag === tag ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20" : "bg-secondary/50 text-muted-foreground hover:bg-purple-500/15 hover:text-purple-400"}`}>
                  {INTEREST_ICONS[tag] && <span className="mr-1">{INTEREST_ICONS[tag]}</span>}{tag}
                </button>
              ))}
            </div>

            {/* 排序和过滤 */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex gap-1">
                {(["recommend", "hot", "new"] as const).map((s) => (
                  <button key={s} onClick={() => setSortBy(s)} className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${sortBy === s ? "bg-purple-500/20 text-purple-400" : "text-muted-foreground hover:text-foreground"}`}>
                    {s === "recommend" ? "推荐" : s === "hot" ? "最热" : "最新"}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                {CONTENT_FILTERS.map((filter) => (
                  <button key={filter.id} onClick={() => setContentFilter(filter.id)} className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${contentFilter === filter.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                    {filter.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">{filteredFeed.length} 篇种草</span>
            </div>

            {/* 内容列表 */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
              </div>
            ) : filteredFeed.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <div className="text-6xl mb-4">🌱</div>
                <h3 className="text-lg font-semibold mb-2">暂无种草内容</h3>
                <p className="text-muted-foreground mb-4">{query ? "换个关键词试试" : "成为第一个分享种草笔记的人吧！"}</p>
                {!query && (
                  <button onClick={() => window.location.href = '/fabu'} className="px-6 py-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white">立即种草</button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFeed.slice(0, 20).map((item) => (
                  <div key={item.id} className="glass-panel rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all">
                    {/* 封面 */}
                    <button type="button" onClick={() => setDetailItem(item)} className="block w-full text-left">
                      {renderMediaContent(item)}
                    </button>
                    {/* 内容区域 */}
                    <div className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-cover bg-center border-2 border-purple-500/30" style={{ backgroundImage: `url(${getFullUrl(item.avatar)})` }} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium">{item.author}</div>
                          <div className="text-[10px] text-muted-foreground flex items-center gap-2 flex-wrap">
                            <span className="flex items-center gap-0.5">
                              {item.circle?.name && INTEREST_ICONS[item.circle.name.replace('圈', '')] && <span>{INTEREST_ICONS[item.circle.name.replace('圈', '')]}</span>}
                              <span>{item.circle?.name || "种草社区"}</span>
                            </span>
                            <span>·</span>
                            <span>{formatTime(item.createdAt)}</span>
                            <span>·</span>
                            <span>👁️ {item.stats?.views || 0} 阅读</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.body}</p>
                      <ScoreBreakdown item={item} />
                      <button onClick={() => setExpandedReasonId(expandedReasonId === item.id ? null : item.id)} className="mt-2 inline-flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300">
                        <Info className="w-3 h-3" />
                        {expandedReasonId === item.id ? "收起推荐理由" : "为什么推荐这篇种草"}
                      </button>
                      {expandedReasonId === item.id && (
                        <div className="mt-2 rounded-xl bg-purple-500/10 px-3 py-2 text-xs text-muted-foreground">
                          {item.recommendReason || "基于你的种草兴趣和浏览行为推荐"}
                        </div>
                      )}
                      {/* 关联商品 */}
                      {safeProducts.length > 0 && (
                        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
                          {safeProducts.slice(0, 2).map((p: Product) => (
                            <button key={p.id} onClick={() => handleBuy(p.id, p.category)} className="min-w-0 flex items-center gap-2 rounded-xl bg-secondary/35 px-2.5 py-2 hover:bg-amber-500/10 transition-colors">
                              <div className="w-8 h-8 rounded-lg bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${getFullUrl(p.image)})` }} />
                              <span className="text-xs truncate max-w-28">{p.name}</span>
                              <span className="text-xs font-bold text-amber-400">¥{p.price}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {/* 互动按钮 */}
                      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/50">
                        <button onClick={() => handleLike(item.id, item.tags || [])} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${item.viewer?.liked ? "bg-pink-500/15 text-pink-400" : "hover:bg-secondary/50 text-muted-foreground"}`}>
                          <Heart className={`w-4 h-4 ${item.viewer?.liked ? "fill-current" : ""}`} />
                          {item.stats?.likes || 0}
                        </button>
                        <button onClick={() => handleSave(item.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${item.viewer?.saved ? "bg-purple-500/15 text-purple-400" : "hover:bg-secondary/50 text-muted-foreground"}`}>
                          <Bookmark className={`w-4 h-4 ${item.viewer?.saved ? "fill-current" : ""}`} />
                          {item.stats?.saves || 0}
                        </button>
                        <button onClick={() => setCommentItem(item)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-secondary/50 text-muted-foreground transition-all">
                          <MessageCircle className="w-4 h-4" />
                          {(() => {
                            const savedComments = localStorage.getItem(`comments_${item.id}`);
                            if (savedComments) {
                              try {
                                return JSON.parse(savedComments).length;
                              } catch(e) {}
                            }
                            return item.comments?.length || 0;
                          })()}
                        </button>
                        <button onClick={() => handleWant(item.id, item.tags || [])} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${item.viewer?.wanted ? "bg-amber-500/15 text-amber-400" : "hover:bg-secondary/50 text-muted-foreground"}`}>
                          <ShoppingBag className={`w-4 h-4 ${item.viewer?.wanted ? "fill-current" : ""}`} />
                          想买
                        </button>
                        <button onClick={() => handleShare(item.id, item.title)} className="flex items-center gap-1 px-2 py-1.5 rounded-full text-xs hover:bg-secondary/50 text-muted-foreground transition-all">
                          <Share2 className="w-3.5 h-3.5" />
                          分享
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 右侧：商品和圈层 */}
          <div className="lg:col-span-3 order-3">
            <div className="sticky top-20 space-y-4">
              {/* 猜你想买 */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-amber-400" /> 猜你想买</h3>
                <div className="space-y-3">
                  {safeProducts.slice(0, 5).map((p: Product) => (
                    <button key={p.id} onClick={() => handleBuy(p.id, p.category)} className="w-full flex gap-3 group cursor-pointer text-left">
                      <div className="w-14 h-14 rounded-xl bg-cover bg-center flex-shrink-0 border border-purple-500/10" style={{ backgroundImage: `url(${getFullUrl(p.image)})` }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate group-hover:text-purple-400 transition-colors">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.brand}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-bold text-amber-400">¥{p.price}</span>
                          {p.discount && <span className="text-[10px] text-muted-foreground line-through">¥{p.oldPrice}</span>}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 热门圈层 */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-400" /> 热门种草圈</h3>
                <div className="space-y-3">
                  {hotCircles.map((c: Circle) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url(${getFullUrl(c.cover)})` }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate flex items-center gap-1">
                          <span>{INTEREST_ICONS[c.name.replace('圈', '')] || "🏷️"}</span>
                          <span>{c.name}</span>
                          {c.joined && <span className="text-[10px] text-purple-400 ml-1">✓ 已加入</span>}
                        </div>
                        <div className="text-[10px] text-muted-foreground">{c.memberCount.toLocaleString()} 成员</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 热门种草标签 */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400" /> 热门种草标签</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.filter(t => t !== "全部").slice(0, 12).map((tag) => (
                    <button key={tag} onClick={() => setActiveTag(tag)} className="px-2.5 py-1 rounded-full bg-secondary/40 text-xs hover:bg-purple-500/20 hover:text-purple-400 transition-colors">
                      {INTEREST_ICONS[tag] && <span className="mr-0.5">{INTEREST_ICONS[tag]}</span>}{tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI 推荐说明 */}
              <div className="glass-panel rounded-2xl p-5 bg-gradient-to-r from-purple-500/10 to-indigo-500/10">
                <h3 className="font-bold text-sm mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400" /> AI 智能推荐</h3>
                <p className="text-[10px] text-muted-foreground">
                  基于 DIEN 深度兴趣网络 + 协同过滤 + 多臂老虎机算法，实时分析你的种草偏好，推荐最匹配的好物内容。
                </p>
                <p className="text-[10px] text-purple-400 mt-2">✨ 已为你推荐 {filteredFeed.length} 篇优质种草内容</p>
                {userWantedItems.length > 0 && (
                  <p className="text-[10px] text-amber-400 mt-2">🎯 基于你的 {userWantedItems.length} 件想买商品推荐</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 评论弹窗 */}
      {commentItem && (
        <CommentSection 
          item={commentItem} 
          onClose={() => setCommentItem(null)} 
          onAddComment={handleAddComment}
          currentUser={currentUser}
        />
      )}
      
      {/* 详情弹窗 */}
      {detailItem && (
        <FeedDetailModal
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onComment={() => { setCommentItem(detailItem); setDetailItem(null); }}
          onWant={() => handleWant(detailItem.id, detailItem.tags || [])}
        />
      )}
    </div>
  );
}