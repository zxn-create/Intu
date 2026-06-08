"use client";

import { useState, useMemo, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { Product } from "@/lib/data";
import {
  ShoppingBag, Star, X, ShoppingCart, Sparkles,
  TrendingUp, Package, MessageCircle, Check, Send,
  Heart, Clock, Truck, Shield, Award, Trash2,
  MapPin, CreditCard, Smartphone, CircleCheck, Loader2,
  ThumbsUp, MessageSquare, Share2, ChevronRight
} from "lucide-react";

const CATEGORIES = ["全部", "数码", "穿搭", "美食", "家居", "户外"];

type SortMode = "recommend" | "price-asc" | "price-desc" | "hot" | "rating";

// API 基础地址
const API_BASE_URL = "http://localhost:8000";

// 本地图片基础路径（public/shop/images/）
const IMAGE_BASE_URL = "/shop/images/";

// 本地图片列表（从 public/shop/images/ 读取的图片）
const LOCAL_IMAGES = {
  // 数码
  "air.jpg": "air.jpg",
  "iphone15.jpg": "iphone15.jpg",
  "索尼.jpg": "索尼.jpg",
  // 穿搭
  "白色纯白T恤.jpg": "白色纯白T恤.jpg",
  "牛仔直筒裤.jpg": "牛仔直筒裤.jpg",
  "运动休闲鞋.jpg": "运动休闲鞋.jpg",
  "羊毛针织衫.jpg": "羊毛针织衫.jpg",
  "百褶裙.jpg": "百褶裙.jpg",
  // 美食
  "手冲咖啡套装.jpg": "手冲咖啡套装.jpg",
  "空气炸锅.jpg": "空气炸锅.jpg",
  "网红雪平锅.jpg": "网红雪平锅.jpg",
  // 家居
  "落地灯.jpg": "落地灯.jpg",
  "四件套.jpg": "四件套.jpg",
  "香薰加湿器.jpg": "香薰加湿器.jpg",
  "懒人沙发.jpg": "懒人沙发.jpg",
  // 户外
  "户外帐篷.jpg": "户外帐篷.jpg",
  "登山背包.jpg": "登山背包.jpg",
  "冲锋衣.jpg": "冲锋衣.jpg",
  "折叠椅.jpg": "折叠椅.jpg",
};

// 获取本地图片路径
const getLocalImagePath = (imageName: string): string => {
  const fileName = imageName.split('/').pop() || imageName;
  if (LOCAL_IMAGES[fileName as keyof typeof LOCAL_IMAGES]) {
    return `${IMAGE_BASE_URL}${fileName}`;
  }
  return `${IMAGE_BASE_URL}air.jpg`;
};

// 备用图片
const FALLBACK_IMAGE = `${IMAGE_BASE_URL}air.jpg`;

// 网络图片URL列表（每个类别使用不同的图片）
const NETWORK_IMAGES = {
  数码: [
    "https://cn.bing.com/images/search?view=detailV2&ccid=paQGZgll&id=875B20AA73DC9FE59F7B2B1164DDCB44029151F8&thid=OIP.paQGZgllMqqe_i0IPeGlVAHaHa&mediaurl=https%3A%2F%2Fimg14.360buyimg.com%2Fpop%2Fjfs%2Ft1%2F223850%2F31%2F14455%2F20834%2F63191800E303a21e8%2Ff99edecca19f7f3b.jpg&exph=800&expw=800&q=Apple+%E6%99%BA%E8%83%BD%E6%89%8B%E6%9C%BA&FORM=IRPRST&ck=ACBFA05E4058360CD7060C287B08742A&selectedIndex=1&itb=0&cw=1189&ch=599&ajaxhist=0&ajaxserp=0",
    "https://picsum.photos/id/1/400/400",
    "https://picsum.photos/id/2/400/400",
    "https://picsum.photos/id/3/400/400",
    "https://picsum.photos/id/4/400/400",
    "https://picsum.photos/id/5/400/400",
    "https://picsum.photos/id/6/400/400",
    "https://picsum.photos/id/7/400/400",
    "https://picsum.photos/id/8/400/400",
    "https://picsum.photos/id/9/400/400",
    "https://picsum.photos/id/10/400/400",
    "https://picsum.photos/id/11/400/400",
    "https://picsum.photos/id/12/400/400",
    "https://picsum.photos/id/13/400/400",
    "https://picsum.photos/id/14/400/400",
    "https://picsum.photos/id/15/400/400",
    "https://picsum.photos/id/16/400/400",
    "https://picsum.photos/id/17/400/400",
    "https://picsum.photos/id/18/400/400",
    "https://picsum.photos/id/19/400/400",
    "https://picsum.photos/id/20/400/400",
    "https://picsum.photos/id/21/400/400",
    "https://picsum.photos/id/22/400/400",
    "https://picsum.photos/id/23/400/400",
    "https://picsum.photos/id/24/400/400",
    "https://picsum.photos/id/25/400/400",
    "https://picsum.photos/id/26/400/400",
    "https://picsum.photos/id/27/400/400",
    "https://picsum.photos/id/28/400/400",
    "https://picsum.photos/id/29/400/400",
    "https://picsum.photos/id/30/400/400",
    "https://picsum.photos/id/31/400/400",
    "https://picsum.photos/id/32/400/400",
    "https://picsum.photos/id/33/400/400",
    "https://picsum.photos/id/34/400/400",
    "https://picsum.photos/id/35/400/400",
    "https://picsum.photos/id/36/400/400",
    "https://picsum.photos/id/37/400/400",
    "https://picsum.photos/id/38/400/400",
    "https://picsum.photos/id/39/400/400",
  ],
  穿搭: [
    "https://picsum.photos/id/40/400/400",
    "https://picsum.photos/id/41/400/400",
    "https://picsum.photos/id/42/400/400",
    "https://picsum.photos/id/43/400/400",
    "https://picsum.photos/id/44/400/400",
    "https://picsum.photos/id/45/400/400",
    "https://picsum.photos/id/46/400/400",
    "https://picsum.photos/id/47/400/400",
    "https://picsum.photos/id/48/400/400",
    "https://picsum.photos/id/49/400/400",
    "https://picsum.photos/id/50/400/400",
    "https://picsum.photos/id/51/400/400",
    "https://picsum.photos/id/52/400/400",
    "https://picsum.photos/id/53/400/400",
    "https://picsum.photos/id/54/400/400",
    "https://picsum.photos/id/55/400/400",
    "https://picsum.photos/id/56/400/400",
    "https://picsum.photos/id/57/400/400",
    "https://picsum.photos/id/58/400/400",
    "https://picsum.photos/id/59/400/400",
    "https://picsum.photos/id/60/400/400",
    "https://picsum.photos/id/61/400/400",
    "https://picsum.photos/id/62/400/400",
    "https://picsum.photos/id/63/400/400",
    "https://picsum.photos/id/64/400/400",
    "https://picsum.photos/id/65/400/400",
    "https://picsum.photos/id/66/400/400",
    "https://picsum.photos/id/67/400/400",
    "https://picsum.photos/id/68/400/400",
    "https://picsum.photos/id/69/400/400",
    "https://picsum.photos/id/70/400/400",
    "https://picsum.photos/id/71/400/400",
    "https://picsum.photos/id/72/400/400",
    "https://picsum.photos/id/73/400/400",
    "https://picsum.photos/id/74/400/400",
    "https://picsum.photos/id/75/400/400",
    "https://picsum.photos/id/76/400/400",
    "https://picsum.photos/id/77/400/400",
    "https://picsum.photos/id/78/400/400",
    "https://picsum.photos/id/79/400/400",
  ],
  美食: [
    "https://picsum.photos/id/80/400/400",
    "https://picsum.photos/id/81/400/400",
    "https://picsum.photos/id/82/400/400",
    "https://picsum.photos/id/83/400/400",
    "https://picsum.photos/id/84/400/400",
    "https://picsum.photos/id/85/400/400",
    "https://picsum.photos/id/86/400/400",
    "https://picsum.photos/id/87/400/400",
    "https://picsum.photos/id/88/400/400",
    "https://picsum.photos/id/89/400/400",
    "https://picsum.photos/id/90/400/400",
    "https://picsum.photos/id/91/400/400",
    "https://picsum.photos/id/92/400/400",
    "https://picsum.photos/id/93/400/400",
    "https://picsum.photos/id/94/400/400",
    "https://picsum.photos/id/95/400/400",
    "https://picsum.photos/id/96/400/400",
    "https://picsum.photos/id/97/400/400",
    "https://picsum.photos/id/98/400/400",
    "https://picsum.photos/id/99/400/400",
    "https://picsum.photos/id/100/400/400",
    "https://picsum.photos/id/101/400/400",
    "https://picsum.photos/id/102/400/400",
    "https://picsum.photos/id/103/400/400",
    "https://picsum.photos/id/104/400/400",
    "https://picsum.photos/id/105/400/400",
    "https://picsum.photos/id/106/400/400",
    "https://picsum.photos/id/107/400/400",
    "https://picsum.photos/id/108/400/400",
    "https://picsum.photos/id/109/400/400",
    "https://picsum.photos/id/110/400/400",
    "https://picsum.photos/id/111/400/400",
    "https://picsum.photos/id/112/400/400",
    "https://picsum.photos/id/113/400/400",
    "https://picsum.photos/id/114/400/400",
    "https://picsum.photos/id/115/400/400",
    "https://picsum.photos/id/116/400/400",
    "https://picsum.photos/id/117/400/400",
    "https://picsum.photos/id/118/400/400",
    "https://picsum.photos/id/119/400/400",
  ],
  家居: [
    "https://picsum.photos/id/120/400/400",
    "https://picsum.photos/id/121/400/400",
    "https://picsum.photos/id/122/400/400",
    "https://picsum.photos/id/123/400/400",
    "https://picsum.photos/id/124/400/400",
    "https://picsum.photos/id/125/400/400",
    "https://picsum.photos/id/126/400/400",
    "https://picsum.photos/id/127/400/400",
    "https://picsum.photos/id/128/400/400",
    "https://picsum.photos/id/129/400/400",
    "https://picsum.photos/id/130/400/400",
    "https://picsum.photos/id/131/400/400",
    "https://picsum.photos/id/132/400/400",
    "https://picsum.photos/id/133/400/400",
    "https://picsum.photos/id/134/400/400",
    "https://picsum.photos/id/135/400/400",
    "https://picsum.photos/id/136/400/400",
    "https://picsum.photos/id/137/400/400",
    "https://picsum.photos/id/138/400/400",
    "https://picsum.photos/id/139/400/400",
    "https://picsum.photos/id/140/400/400",
    "https://picsum.photos/id/141/400/400",
    "https://picsum.photos/id/142/400/400",
    "https://picsum.photos/id/143/400/400",
    "https://picsum.photos/id/144/400/400",
    "https://picsum.photos/id/145/400/400",
    "https://picsum.photos/id/146/400/400",
    "https://picsum.photos/id/147/400/400",
    "https://picsum.photos/id/148/400/400",
    "https://picsum.photos/id/149/400/400",
    "https://picsum.photos/id/150/400/400",
    "https://picsum.photos/id/151/400/400",
    "https://picsum.photos/id/152/400/400",
    "https://picsum.photos/id/153/400/400",
    "https://picsum.photos/id/154/400/400",
    "https://picsum.photos/id/155/400/400",
    "https://picsum.photos/id/156/400/400",
    "https://picsum.photos/id/157/400/400",
    "https://picsum.photos/id/158/400/400",
    "https://picsum.photos/id/159/400/400",
  ],
  户外: [
    "https://picsum.photos/id/160/400/400",
    "https://picsum.photos/id/161/400/400",
    "https://picsum.photos/id/162/400/400",
    "https://picsum.photos/id/163/400/400",
    "https://picsum.photos/id/164/400/400",
    "https://picsum.photos/id/165/400/400",
    "https://picsum.photos/id/166/400/400",
    "https://picsum.photos/id/167/400/400",
    "https://picsum.photos/id/168/400/400",
    "https://picsum.photos/id/169/400/400",
    "https://picsum.photos/id/170/400/400",
    "https://picsum.photos/id/171/400/400",
    "https://picsum.photos/id/172/400/400",
    "https://picsum.photos/id/173/400/400",
    "https://picsum.photos/id/174/400/400",
    "https://picsum.photos/id/175/400/400",
    "https://picsum.photos/id/176/400/400",
    "https://picsum.photos/id/177/400/400",
    "https://picsum.photos/id/178/400/400",
    "https://picsum.photos/id/179/400/400",
    "https://picsum.photos/id/180/400/400",
    "https://picsum.photos/id/181/400/400",
    "https://picsum.photos/id/182/400/400",
    "https://picsum.photos/id/183/400/400",
    "https://picsum.photos/id/184/400/400",
    "https://picsum.photos/id/185/400/400",
    "https://picsum.photos/id/186/400/400",
    "https://picsum.photos/id/187/400/400",
    "https://picsum.photos/id/188/400/400",
    "https://picsum.photos/id/189/400/400",
    "https://picsum.photos/id/190/400/400",
    "https://picsum.photos/id/191/400/400",
    "https://picsum.photos/id/192/400/400",
    "https://picsum.photos/id/193/400/400",
    "https://picsum.photos/id/194/400/400",
    "https://picsum.photos/id/195/400/400",
    "https://picsum.photos/id/196/400/400",
    "https://picsum.photos/id/197/400/400",
    "https://picsum.photos/id/198/400/400",
    "https://picsum.photos/id/199/400/400",
  ],
};

// 评论类型定义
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

// 种草笔记类型定义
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

// 订单类型定义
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

// 地址类型定义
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

// 本地存储key
const CART_STORAGE_KEY = "intu_shop_cart";
const FAVORITES_STORAGE_KEY = "intu_shop_favorites";
const ORDERS_STORAGE_KEY = "intu_shop_orders";
const ADDRESS_STORAGE_KEY = "intu_shop_address";

// ========== 原有商品数据（使用本地图片）==========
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

// ========== 新增200个商品数据（使用网络图片）==========
const getAdditionalProducts = (): Product[] => {
  const products: Product[] = [];
  
  // 品牌库
  const brands = {
    数码: ["Apple", "Sony", "小米", "华为", "三星", "OPPO", "vivo", "荣耀", "一加", "realme", "联想", "戴尔", "惠普", "华硕", "罗技", "雷蛇", "漫步者", "JBL", "Bose", "飞利浦", "微软", "谷歌", "英伟达", "AMD", "英特尔", "金士顿", "西部数据", "希捷", "佳能", "尼康", "大疆", "GoPro", "任天堂", "微软Xbox", "索尼PS", "雷柏", "海盗船", "HyperX", "赛睿", "ROG"],
    穿搭: ["Nike", "Adidas", "UNIQLO", "ZARA", "Levi's", "UR", "H&M", "GUCCI", "Prada", "LV", "Chanel", "Dior", "Supreme", "Off-White", "Balenciaga", "Fendi", "Burberry", "Armani", "Calvin Klein", "Tommy Hilfiger", "Converse", "Vans", "New Balance", "Asics", "Puma", "FILA", "Champion", "The North Face", "Arc'teryx", "Patagonia", "Canada Goose", "Moncler", "Ralph Lauren", "BOSS", "Versace", "Givenchy", "YSL", "Loewe", "Celine", "Bottega Veneta"],
    美食: ["三只松鼠", "良品铺子", "百草味", "海底捞", "自嗨锅", "康师傅", "统一", "蒙牛", "伊利", "可口可乐", "百事可乐", "星巴克", "瑞幸", "喜茶", "奈雪的茶", "元气森林", "农夫山泉", "金龙鱼", "海天", "李锦记", "老干妈", "恰恰", "旺旺", "奥利奥", "德芙", "费列罗", "好时", "士力架", "M&M's", "格力高", "乐事", "品客", "好丽友", "徐福记", "大白兔", "稻香村", "五芳斋", "广州酒家", "杏花楼", "全聚德"],
    家居: ["IKEA", "MUJI", "水星家纺", "罗莱", "富安娜", "小米有品", "网易严选", "京东京造", "源氏木语", "林氏木业", "全友", "顾家家居", "芝华仕", "梦百合", "喜临门", "箭牌", "九牧", "恒洁", "TOTO", "科勒", "汉斯格雅", "高仪", "摩恩", "美的", "格力", "海尔", "TCL", "海信", "创维", "长虹", "康佳", "老板", "方太", "华帝", "万和", "苏泊尔", "九阳", "小熊", "摩飞", "北鼎"],
    户外: ["The North Face", "Columbia", "始祖鸟", "Marmot", "Mountain Hardwear", "Osprey", "Gregory", "Deuter", "Naturehike", "Mobi Garden", "探路者", "凯乐石", "奥索卡", "骆驼", "迪卡侬", "Salomon", "Black Diamond", "Petzl", "Leatherman", "Zippo", "Snow Peak", "MSR", "Sea to Summit", "Therm-a-Rest", "Big Agnes", "NEMO", "REI", "Fjallraven", "Helly Hansen", "Mammut", "Rab", "Montane", "Outdoor Research", "Smartwool", "Darn Tough", "Sawyer", "Katadyn", "Platypus", "Hydro Flask", "Yeti"]
  };

  // 商品名称模板
  const nameTemplates = {
    数码: ["智能手机", "笔记本电脑", "平板电脑", "蓝牙耳机", "智能手表", "运动手环", "无线充电器", "移动电源", "数据线", "手机壳", "屏幕保护膜", "自拍杆", "三脚架", "相机镜头", "无人机", "游戏手柄", "机械键盘", "游戏鼠标", "电竞耳机", "显示器", "台式电脑", "迷你主机", "NAS存储", "路由器", "智能音箱", "投影仪", "VR眼镜", "智能眼镜", "电子书阅读器", "录音笔", "翻译机", "智能手环", "体脂秤", "智能插座", "智能灯泡", "扫地机器人", "洗地机", "吸尘器", "空气净化器", "净水器"],
    穿搭: ["圆领T恤", "V领T恤", "Polo衫", "衬衫", "卫衣", "连帽卫衣", "针织衫", "毛衣", "开衫", "夹克", "风衣", "大衣", "羽绒服", "棉服", "冲锋衣", "牛仔裤", "休闲裤", "运动裤", "西裤", "短裤", "百褶裙", "A字裙", "连衣裙", "半身裙", "运动鞋", "帆布鞋", "板鞋", "跑鞋", "篮球鞋", "休闲鞋", "凉鞋", "拖鞋", "棒球帽", "毛线帽", "围巾", "手套", "短袜", "长袜", "双肩包", "单肩包"],
    美食: ["坚果礼盒", "每日坚果", "混合坚果", "核桃", "杏仁", "腰果", "开心果", "碧根果", "夏威夷果", "巧克力", "黑巧克力", "牛奶巧克力", "白巧克力", "松露巧克力", "夹心巧克力", "曲奇饼干", "夹心饼干", "威化饼干", "苏打饼干", "蛋卷", "蛋糕", "面包", "吐司", "方便面", "自热火锅", "自热米饭", "速食米线", "速食粉丝", "即食鸡胸肉", "即食牛肉", "午餐肉", "火腿肠", "酸奶", "纯牛奶", "豆奶", "椰奶", "果汁", "汽水", "功能饮料", "咖啡豆"],
    家居: ["布艺沙发", "真皮沙发", "功能沙发", "懒人沙发", "双人床", "单人床", "儿童床", "上下床", "弹簧床垫", "乳胶床垫", "记忆棉床垫", "棕榈床垫", "实木餐桌", "玻璃餐桌", "岩板餐桌", "餐椅", "吧台椅", "电脑椅", "办公椅", "老板椅", "书桌", "电脑桌", "升降桌", "书架", "书柜", "衣柜", "鞋柜", "斗柜", "边柜", "电视柜", "茶几", "边几", "床头柜", "落地灯", "台灯", "吊灯", "吸顶灯", "窗帘", "地毯", "装饰画"],
    户外: ["登山帐篷", "露营帐篷", "家庭帐篷", "单人帐篷", "羽绒睡袋", "棉睡袋", "木乃伊睡袋", "信封睡袋", "登山包", "户外背包", "骑行包", "水袋包", "冲锋衣", "软壳衣", "抓绒衣", "速干衣", "徒步鞋", "登山鞋", "越野跑鞋", "溯溪鞋", "登山杖", "折叠登山杖", "头灯", "手电筒", "营地灯", "户外炉头", "户外套锅", "户外水壶", "水袋", "折叠椅", "折叠桌", "天幕", "防潮垫", "充气垫", "蛋巢垫", "户外电源", "太阳能板", "指南针", "户外手表", "急救包"]
  };

  // 描述模板
  const descTemplates = {
    数码: ["性能强劲，运行流畅，超高性价比", "高清大屏，色彩艳丽，视觉盛宴", "超长续航，快充技术，告别电量焦虑", "旗舰芯片，强劲性能，游戏利器", "专业影像系统，拍照清晰，记录美好", "轻薄便携，颜值在线，商务首选", "智能互联，生态协同，科技生活", "军工品质，耐用可靠，经久不衰"],
    穿搭: ["舒适面料，亲肤透气，不刺激皮肤", "时尚设计，百搭款式，潮流必备", "经典版型，永不过时，衣橱常青款", "潮流元素，个性彰显，与众不同", "优质做工，耐穿耐磨，品质保证", "多色可选，满足不同搭配需求", "明星同款，网红推荐，爆款单品", "环保材质，健康安全，穿着放心"],
    美食: ["精选优质原料，口感丰富层次分明", "营养美味，健康放心，老少皆宜", "传统工艺，匠心制作，地道风味", "网红爆款，好评如潮，口碑之选", "独特配方，回味无穷，吃了还想吃", "独立包装，方便携带，随时享用", "送礼佳品，精美礼盒，体面大方", "新鲜现做，当天发货，保证品质"],
    家居: ["简约设计，百搭风格，融入各种家居", "环保材质，健康安全，无异味", "人性化设计，使用便捷，贴心实用", "精湛工艺，品质保证，经久耐用", "舒适体验，提升生活品质", "空间利用大师，收纳神器", "ins风网红款，拍照出片", "北欧简约，日式清新，现代轻奢"],
    户外: ["防水防风，恶劣天气轻松应对", "轻量化设计，减轻负重，长途不累", "高强度材质，耐磨抗撕裂，经久耐用", "专业户外装备，探险首选", "保暖透气，保持干爽舒适", "快速搭建，操作简单，新手友好", "大容量设计，满足多日徒步需求", "多功能设计，一物多用，实用性强"]
  };

  // 规格模板
  const specsTemplates = {
    数码: ["旗舰版", "Pro版", "Max版", "青春版", "尊享版", "标准版", "Ultra版", "Plus版"],
    穿搭: ["S/M/L/XL", "均码", "修身版", "宽松版", "常规版", "加绒款", "薄款", "厚款"],
    美食: ["500g装", "1kg装", "礼盒装", "家庭装", "便携装", "尝鲜装", "囤货装", "精品装"],
    家居: ["标准尺寸", "定制尺寸", "大号", "中号", "小号", "简约款", "豪华款", "基础款"],
    户外: ["标准款", "轻量款", "专业款", "入门款", "进阶款", "豪华款", "基础款", "旗舰款"]
  };

  const tagPool = ["爆款", "新品", "热卖", "推荐", "精选", "限时", "折扣", "包邮", "品牌", "正品", "网红", "ins风", "明星同款", "限定", "礼盒装", "人气", "销量王", "口碑王", "必买", "镇店之宝"];

  let counter = 1;
  
  // 为每个类别生成40个商品（共200个）
  for (const category of ["数码", "穿搭", "美食", "家居", "户外"]) {
    const categoryBrands = brands[category as keyof typeof brands];
    const categoryNames = nameTemplates[category as keyof typeof nameTemplates];
    const categoryDesc = descTemplates[category as keyof typeof descTemplates];
    const categorySpecs = specsTemplates[category as keyof typeof specsTemplates];
    const categoryImages = NETWORK_IMAGES[category as keyof typeof NETWORK_IMAGES];
    
    for (let i = 0; i < 40; i++) {
      const brand = categoryBrands[i % categoryBrands.length];
      const nameType = categoryNames[i % categoryNames.length];
      const descIndex = i % categoryDesc.length;
      const specIndex = i % categorySpecs.length;
      
      let price = 0;
      let oldPrice = 0;
      if (category === "数码") {
        price = Math.floor(Math.random() * 8000) + 99;
        oldPrice = Math.floor(price * (1 + Math.random() * 0.6));
      } else if (category === "穿搭") {
        price = Math.floor(Math.random() * 1500) + 49;
        oldPrice = Math.floor(price * (1 + Math.random() * 0.5));
      } else if (category === "美食") {
        price = Math.floor(Math.random() * 500) + 19;
        oldPrice = Math.floor(price * (1 + Math.random() * 0.4));
      } else if (category === "家居") {
        price = Math.floor(Math.random() * 3000) + 39;
        oldPrice = Math.floor(price * (1 + Math.random() * 0.5));
      } else {
        price = Math.floor(Math.random() * 2000) + 29;
        oldPrice = Math.floor(price * (1 + Math.random() * 0.5));
      }
      
      const discount = Math.min(70, Math.floor((1 - price / oldPrice) * 100));
      const rating = 3.5 + Math.random() * 1.5;
      const sales = Math.floor(Math.random() * 200000) + 100;
      const grassCount = Math.floor(Math.random() * 8000) + 10;
      const hot = Math.floor(Math.random() * 100);
      const recommendationScore = 0.6 + Math.random() * 0.38;
      
      const imagePath = categoryImages[i % categoryImages.length];
      const tags = [tagPool[i % tagPool.length], tagPool[(i+7) % tagPool.length], tagPool[(i+13) % tagPool.length]];
      
      const categoryPrefix = category === "数码" ? "d" : category === "穿搭" ? "c" : category === "美食" ? "m" : category === "家居" ? "h" : "o";
      const productId = `${categoryPrefix}${String(100 + counter).padStart(3, '0')}`;
      
      const product: Product = {
        id: productId,
        name: `${brand} ${nameType}`,
        brand: brand,
        price: price,
        oldPrice: oldPrice,
        discount: discount > 0 ? discount : undefined,
        image: imagePath,
        category: category,
        rating: parseFloat(rating.toFixed(1)),
        sales: sales,
        grassCount: grassCount,
        hot: hot,
        tags: tags,
        description: categoryDesc[descIndex] + (Math.random() > 0.7 ? " 【限时特惠】" + ["赶快抢购吧！", "数量有限先到先得", "限时优惠不容错过"][i%3] : ""),
        inCart: false,
        recommendationScore: recommendationScore,
        grassList: [],
        specs: `${categorySpecs[specIndex]}，${["2年质保", "3年质保", "终身保修", "1年换新"][i%4]}`
      };
      
      products.push(product);
      counter++;
    }
  }

  return products;
};

// 种草笔记数据
const grassNotes: GrassNote[] = [
  {
    id: "g1",
    productId: "d1",
    title: "用了半个月，真的太香了！",
    author: "数码达人小王",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user1",
    content: "这款AirPods Pro 2真的超出预期，降噪效果非常好，音质也很棒，续航能力强劲，强烈推荐！",
    likes: 234,
    comments: 56,
    isLiked: false
  },
  {
    id: "g2",
    productId: "d1",
    title: "开箱体验分享",
    author: "种草君",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user2",
    content: "包装很精致，产品质感很棒，连接稳定，佩戴舒适，推荐购买...",
    likes: 189,
    comments: 32,
    isLiked: false
  },
  {
    id: "g3",
    productId: "f1",
    title: "夏季必备单品",
    author: "穿搭博主小美",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user3",
    content: "这件T恤太百搭了，面料舒适透气，版型也很好，已经回购好几次了！",
    likes: 456,
    comments: 89,
    isLiked: false
  },
  {
    id: "g4",
    productId: "o1",
    title: "露营必备帐篷",
    author: "户外达人",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user4",
    content: "这款帐篷空间大，搭建方便，防水效果很好，周末露营体验很棒！",
    likes: 312,
    comments: 45,
    isLiked: false
  },
  {
    id: "g5",
    productId: "m1",
    title: "吃货必入推荐",
    author: "美食探店",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user5",
    content: "味道绝了，已经回购好多次了，性价比超高！",
    likes: 567,
    comments: 123,
    isLiked: false
  },
  {
    id: "g6",
    productId: "h1",
    title: "提升幸福感好物",
    author: "家居博主",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user6",
    content: "放在家里真的很有氛围感，质量也很好，值得购买",
    likes: 278,
    comments: 67,
    isLiked: false
  },
  {
    id: "g7",
    productId: "d101",
    title: "用了三个月来评价",
    author: "科技宅男",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user7",
    content: "性能真的很强，玩游戏完全不卡，散热也很好，满意！",
    likes: 189,
    comments: 34,
    isLiked: false
  },
  {
    id: "g8",
    productId: "c101",
    title: "逛街被问了好多次",
    author: "时尚达人",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user8",
    content: "这件衣服太好看了，版型超级棒，回头率超高",
    likes: 345,
    comments: 78,
    isLiked: false
  },
  {
    id: "g9",
    productId: "m101",
    title: "吃货认证！",
    author: "美食家老张",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user9",
    content: "这个零食真的绝了，一口气买了三盒，根本停不下来",
    likes: 423,
    comments: 92,
    isLiked: false
  },
  {
    id: "g10",
    productId: "h101",
    title: "拯救小户型神器",
    author: "收纳整理师",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user10",
    content: "收纳能力超强，家里瞬间整洁了，后悔没早点买",
    likes: 389,
    comments: 56,
    isLiked: false
  },
  {
    id: "g11",
    productId: "o101",
    title: "户外爱好者必入",
    author: "徒步旅行者",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user11",
    content: "轻便耐用，背负系统很舒服，走了10公里也不累",
    likes: 234,
    comments: 45,
    isLiked: false
  },
  {
    id: "g12",
    productId: "d140",
    title: "性价比之王",
    author: "省钱小能手",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user12",
    content: "这个价格能买到这么好的产品，真的超值！",
    likes: 678,
    comments: 134,
    isLiked: false
  }
];

// 模拟评论数据
const getMockComments = (productId: string): Comment[] => {
  return [
    {
      id: "c1",
      userId: "u1",
      userName: "种草小能手",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=comment1",
      content: "这个产品真的太棒了！完全符合预期，质量很好，推荐大家购买！",
      rating: 5,
      date: "2024-05-15",
      likes: 128
    },
    {
      id: "c2",
      userId: "u2",
      userName: "数码爱好者",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=comment2",
      content: "性价比很高，用了一段时间感觉不错，会推荐给朋友。",
      rating: 4,
      date: "2024-05-10",
      likes: 56
    },
    {
      id: "c3",
      userId: "u3",
      userName: "真实评测",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=comment3",
      content: "物流很快，包装完好，产品质量没问题，满意！",
      rating: 5,
      date: "2024-05-05",
      likes: 32
    }
  ];
};

// 获取所有商品（原有17个 + 新增200个 = 217个）
const getAllProducts = (): Product[] => {
  const originalProducts = getOriginalProducts();
  const additionalProducts = getAdditionalProducts();
  const allProducts = [...originalProducts, ...additionalProducts];
  
  // 为商品添加种草笔记
  return allProducts.map(p => ({
    ...p,
    grassList: grassNotes.filter(n => n.productId === p.id)
  }));
};

// 种草笔记组件
function GrassNoteList({ notes, onLike, onComment }: { 
  notes: GrassNote[]; 
  onLike: (noteId: string) => void;
  onComment: (noteId: string) => void;
}) {
  const [showCommentInput, setShowCommentInput] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  const handleSubmitComment = (noteId: string) => {
    if (!commentText.trim()) return;
    onComment(noteId);
    setCommentText("");
    setShowCommentInput(null);
  };

  if (notes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">暂无种草笔记，快来分享你的使用体验吧~</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <div key={note.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${note.avatar})` }} />
            <div>
              <div className="font-medium text-sm">{note.author}</div>
              <div className="text-xs text-purple-500">{note.title}</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{note.content}</p>
          <div className="flex items-center gap-4 text-xs">
            <button 
              onClick={() => onLike(note.id)}
              className={`flex items-center gap-1 transition-all ${note.isLiked ? "text-purple-500" : "text-gray-400 hover:text-purple-500"}`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${note.isLiked ? "fill-purple-500" : ""}`} />
              {note.likes + (note.isLiked ? 1 : 0)}
            </button>
            <button 
              onClick={() => setShowCommentInput(showCommentInput === note.id ? null : note.id)}
              className="flex items-center gap-1 text-gray-400 hover:text-purple-500 transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {note.comments}
            </button>
            <button className="flex items-center gap-1 text-gray-400 hover:text-purple-500 transition-all">
              <Share2 className="w-3.5 h-3.5" />
              分享
            </button>
          </div>
          
          {showCommentInput === note.id && (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="写下你的评论..."
                className="flex-1 p-2 rounded-lg bg-white dark:bg-gray-700 text-sm border border-gray-200 dark:border-gray-600"
                onKeyPress={(e) => e.key === "Enter" && handleSubmitComment(note.id)}
              />
              <button 
                onClick={() => handleSubmitComment(note.id)}
                className="px-3 py-2 rounded-lg bg-purple-500 text-white text-sm"
              >
                发送
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// 订单成功页面
function OrderSuccessModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl p-6 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
          <CircleCheck className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-xl font-bold mb-2">下单成功！</h2>
        <p className="text-gray-500 text-sm mb-4">订单号：{order.id}</p>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4 text-left">
          <p className="text-sm">商品：{order.productName}</p>
          <p className="text-sm">数量：{order.quantity}</p>
          <p className="text-sm font-bold text-amber-400">金额：¥{order.total}</p>
          <p className="text-xs text-gray-400 mt-2">下单时间：{order.orderTime}</p>
        </div>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-purple-500 text-white font-semibold text-sm">
          返回商城
        </button>
      </div>
    </div>
  );
}

// 下单页面组件
function CheckoutModal({ 
  product, 
  onClose, 
  onSuccess,
  cartItems,
  onClearFromCart
}: { 
  product?: Product;
  onClose: () => void;
  onSuccess: (order: Order) => void;
  cartItems?: string[];
  onClearFromCart?: (productId: string) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("wechat");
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
      const defaultAddr: Address = {
        id: "addr1",
        name: "张三",
        phone: "13800138000",
        province: "广东省",
        city: "深圳市",
        district: "南山区",
        detail: "科技园科技路1号",
        isDefault: true
      };
      setAddresses([defaultAddr]);
      setSelectedAddress(defaultAddr);
      localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify([defaultAddr]));
    }
  }, []);

  const total = (product?.price || 0) * quantity;

  const handleSubmit = () => {
    if (!selectedAddress) {
      alert("请选择收货地址");
      return;
    }
    if (!product) {
      alert("商品信息错误");
      return;
    }
    
    setIsSubmitting(true);
    setTimeout(() => {
      const order: Order = {
        id: `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`,
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        price: product.price,
        quantity: quantity,
        total: total,
        status: "pending",
        orderTime: new Date().toLocaleString()
      };
      onSuccess(order);
      if (onClearFromCart) {
        onClearFromCart(product.id);
      }
      setIsSubmitting(false);
    }, 1500);
  };

  const addNewAddress = () => {
    if (!newAddress.name || !newAddress.phone || !newAddress.detail) {
      alert("请填写完整地址信息");
      return;
    }
    const address: Address = {
      id: `addr${Date.now()}`,
      name: newAddress.name || "",
      phone: newAddress.phone || "",
      province: newAddress.province || "广东省",
      city: newAddress.city || "深圳市",
      district: newAddress.district || "南山区",
      detail: newAddress.detail || "",
      isDefault: addresses.length === 0
    };
    const newAddresses = [...addresses, address];
    setAddresses(newAddresses);
    setSelectedAddress(address);
    localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(newAddresses));
    setShowAddressForm(false);
    setNewAddress({});
  };

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold">确认订单</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm flex items-center gap-1"><MapPin className="w-4 h-4" /> 收货地址</h3>
              <button onClick={() => setShowAddressForm(!showAddressForm)} className="text-xs text-purple-500">+ 新增地址</button>
            </div>
            
            {showAddressForm && (
              <div className="mb-3 p-3 bg-white dark:bg-gray-700 rounded-lg space-y-2">
                <input type="text" placeholder="收货人" className="w-full p-2 rounded-lg border border-gray-200 text-sm" onChange={(e) => setNewAddress({...newAddress, name: e.target.value})} />
                <input type="text" placeholder="手机号" className="w-full p-2 rounded-lg border border-gray-200 text-sm" onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})} />
                <input type="text" placeholder="详细地址" className="w-full p-2 rounded-lg border border-gray-200 text-sm" onChange={(e) => setNewAddress({...newAddress, detail: e.target.value})} />
                <button onClick={addNewAddress} className="w-full py-2 rounded-lg bg-purple-500 text-white text-sm">保存地址</button>
              </div>
            )}

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {addresses.map(addr => (
                <div 
                  key={addr.id} 
                  className={`p-3 rounded-lg cursor-pointer transition-all ${selectedAddress?.id === addr.id ? "bg-purple-500/10 border border-purple-500" : "bg-white dark:bg-gray-700 border border-gray-200"}`}
                  onClick={() => setSelectedAddress(addr)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-sm">{addr.name}</span> <span className="text-xs text-gray-500">{addr.phone}</span>
                    </div>
                    {addr.isDefault && <span className="text-xs text-purple-500">默认</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{addr.province}{addr.city}{addr.district}{addr.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <h3 className="font-medium text-sm mb-3 flex items-center gap-1"><Package className="w-4 h-4" /> 商品信息</h3>
            <div className="flex gap-3">
              <div className="w-20 h-20 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${product.image})` }} />
              <div className="flex-1">
                <div className="font-medium text-sm">{product.name}</div>
                <div className="text-xs text-gray-500">{product.brand}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold text-amber-400">¥{product.price}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">-</button>
                    <span className="text-sm">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">+</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <h3 className="font-medium text-sm mb-3 flex items-center gap-1"><CreditCard className="w-4 h-4" /> 支付方式</h3>
            <div className="space-y-2">
              <div className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer ${paymentMethod === "wechat" ? "bg-purple-500/10 border border-purple-500" : "bg-white dark:bg-gray-700"}`} onClick={() => setPaymentMethod("wechat")}>
                <Smartphone className="w-5 h-5 text-green-500" /> 微信支付
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer ${paymentMethod === "alipay" ? "bg-purple-500/10 border border-purple-500" : "bg-white dark:bg-gray-700"}`} onClick={() => setPaymentMethod("alipay")}>
                <CreditCard className="w-5 h-5 text-blue-500" /> 支付宝
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">商品金额</span>
              <span>¥{product.price} × {quantity}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">运费</span>
              <span>¥0</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
              <span>实付金额</span>
              <span className="text-amber-400">¥{total}</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
            {isSubmitting ? "下单中..." : `确认支付 ¥${total}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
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
  
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) setCartItems(JSON.parse(savedCart));
    const savedFav = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (savedFav) setFavorites(JSON.parse(savedFav));
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  useEffect(() => {
    const allProducts = getAllProducts();
    const productsWithState = allProducts.map(p => ({
      ...p,
      inCart: cartItems.includes(p.id)
    }));
    setProducts(productsWithState);
    const allGrassNotes = productsWithState.flatMap(p => p.grassList as GrassNote[]);
    const uniqueNotes = Array.from(new Map(allGrassNotes.map(n => [n.id, n])).values());
    setGrassNotesState(uniqueNotes);
  }, [cartItems]);
  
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
  };

  const toggleFavorite = (id: string) => {
    let newFavItems: string[];
    if (favorites.includes(id)) {
      newFavItems = favorites.filter(item => item !== id);
      showToast("已取消收藏");
    } else {
      newFavItems = [...favorites, id];
      const product = products.find(p => p.id === id);
      showToast(`☆ 已收藏 ${product?.name}`);
    }
    setFavorites(newFavItems);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavItems));
  };

  const handleGrassLike = (noteId: string) => {
    setGrassNotesState(prev => prev.map(note => 
      note.id === noteId 
        ? { ...note, isLiked: !note.isLiked, likes: note.isLiked ? note.likes - 1 : note.likes + 1 }
        : note
    ));
    showToast("点赞成功！");
  };

  const handleGrassComment = (noteId: string) => {
    setGrassNotesState(prev => prev.map(note => 
      note.id === noteId ? { ...note, comments: note.comments + 1 } : note
    ));
    showToast("评论发布成功！");
  };

  const handleBuyNow = (product: Product) => {
    setCheckoutProduct(product);
  };

  const handleCheckoutFromCart = () => {
    const cartProduct = products.find(p => p.inCart);
    if (cartProduct) {
      setCheckoutProduct(cartProduct);
      setCartOpen(false);
    } else {
      showToast("购物车是空的，先去逛逛吧~");
    }
  };

  const handleOrderSuccess = (order: Order) => {
    const newOrders = [order, ...orders];
    setOrders(newOrders);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    setSuccessOrder(order);
    setCheckoutProduct(null);
    if (cartItems.includes(order.productId)) {
      updateCart(order.productId, false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const cartCount = cartItems.length;
  const favoritesCount = favorites.length;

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

  if (products.length === 0) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-purple-400">加载中...</div></div>;
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 md:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2 flex items-center gap-2">
            <ShoppingBag className="w-8 h-8 text-purple-400" /> 灵感商城
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">算法优选好物，种草直达购买 | 共{products.length}件好物</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setShowOrders(!showOrders); setShowFavoritesList(false); }} className={`px-4 py-2 rounded-full border text-sm flex items-center gap-2 transition-all ${showOrders ? "bg-amber-500 text-white border-amber-500" : "bg-gray-100 dark:bg-gray-800 border-gray-200"}`}>
            <Package className="w-4 h-4" /> 我的订单
          </button>
          <button onClick={() => { setShowFavoritesList(!showFavoritesList); setShowOrders(false); if (!showFavoritesList) setCategory("全部"); }} className={`px-4 py-2 rounded-full border text-sm flex items-center gap-2 transition-all ${showFavoritesList ? "bg-pink-500 text-white border-pink-500" : "bg-gray-100 dark:bg-gray-800 border-purple-500/20 hover:bg-purple-500/10"}`}>
            <Heart className={`w-4 h-4 ${!showFavoritesList ? "text-pink-400" : ""}`} /> 收藏 {favoritesCount > 0 && `(${favoritesCount})`}
          </button>
          <button onClick={() => { setCartOpen(!cartOpen); setShowFavoritesList(false); setShowOrders(false); }} className="relative px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 border border-purple-500/20 text-sm flex items-center gap-2 hover:bg-purple-500/10 transition-all">
            <ShoppingCart className="w-4 h-4 text-purple-400" /> 购物车
            {cartCount > 0 && <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">{cartCount}</span>}
          </button>
        </div>
      </div>

      {showOrders && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2"><Package className="w-5 h-5" /> 我的订单</h2>
            <button onClick={() => setShowOrders(false)} className="text-sm text-purple-500">← 返回商城</button>
          </div>
          {orders.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-gray-500">暂无订单</p>
              <button onClick={() => setShowOrders(false)} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map(order => (
                <div key={order.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="flex gap-3">
                    <div className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${order.productImage})` }} onError={handleImageError} />
                    <div className="flex-1">
                      <div className="font-medium">{order.productName}</div>
                      <div className="text-sm text-amber-400">¥{order.total}</div>
                      <div className="text-xs text-gray-400">数量：{order.quantity} | 订单号：{order.id.slice(-8)}</div>
                      <div className="text-xs text-gray-400">{order.orderTime}</div>
                    </div>
                    <div className="text-right"><span className="inline-block px-2 py-1 rounded-full bg-green-500/20 text-green-600 text-xs">已完成</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!showFavoritesList && !showOrders && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${category === cat ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-purple-500/15 hover:text-purple-400"}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {([{ key: "recommend", label: "推荐" }, { key: "hot", label: "热度" }, { key: "price-asc", label: "价格↑" }, { key: "price-desc", label: "价格↓" }, { key: "rating", label: "评分" }] as const).map((s) => (
              <button key={s.key} onClick={() => setSortBy(s.key)} className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${sortBy === s.key ? "bg-purple-500/20 text-purple-400" : "text-gray-500 hover:text-gray-700"}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {showFavoritesList && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Heart className="w-5 h-5 text-pink-400 fill-pink-400" /> 我的收藏 ({favoritesCount}件)</h2>
          <button onClick={() => setShowFavoritesList(false)} className="mt-2 text-sm text-purple-500">← 返回商城</button>
        </div>
      )}

      {!showFavoritesList && !showOrders && <div className="mb-4 text-sm text-gray-500">共 {filtered.length} 件商品</div>}

      {displayProducts.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p>{showFavoritesList ? "暂无收藏商品" : showOrders ? "暂无订单" : "暂无商品"}</p>
          {(showFavoritesList || showOrders) && <button onClick={() => { setShowFavoritesList(false); setShowOrders(false); }} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {displayProducts.map((product) => (
            <div key={product.id} className="bg-white dark:bg-gray-900/50 backdrop-blur-sm rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-purple-500/40 transition-all duration-300 cursor-pointer group border border-gray-200 dark:border-purple-500/10" onClick={() => setSelectedProduct(product)}>
              <div className="aspect-square bg-cover bg-center relative" style={{ backgroundImage: `url(${product.image})` }} onError={handleImageError}>
                {product.discount && <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-500/90 text-white text-[10px] font-bold">-{product.discount}%</div>}
                <div className="absolute top-2 right-2"><span className="px-2 py-0.5 rounded-full bg-purple-500/80 backdrop-blur text-white text-[10px] font-bold">{(product.recommendationScore * 100).toFixed(0)}%</span></div>
                {product.inCart && <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-green-500/90 text-white text-[10px] font-bold flex items-center gap-1"><Check className="w-3 h-3" /> 已加购</div>}
                <div className="absolute bottom-2 right-2">
                  <button onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }} className="w-6 h-6 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform">
                    <Heart className={`w-3 h-3 ${favorites.includes(product.id) ? "fill-red-500 text-red-500" : "text-white"}`} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10px] text-gray-500 mb-0.5">{product.brand}</div>
                <h3 className="text-sm font-semibold line-clamp-1 mb-1.5 group-hover:text-purple-400 transition-colors">{product.name}</h3>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-base font-extrabold text-amber-400">¥{product.price}</span>
                  {product.discount && <span className="text-[10px] text-gray-400 line-through">¥{product.oldPrice}</span>}
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-400 mb-2">
                  <span>🔥 热度 {product.hot}</span>
                  <span>📦 已售 {formatSales(product.sales)}</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); addToCart(product.id); }} className={`w-full py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all ${product.inCart ? "bg-green-500 text-white" : "bg-gradient-to-r from-purple-500 to-indigo-600 text-white"}`}>
                  {product.inCart ? <Check className="w-3 h-3" /> : <ShoppingCart className="w-3 h-3" />}
                  {product.inCart ? "已加入购物车" : "加入购物车"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white dark:bg-gray-900 w-full max-w-4xl rounded-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex border-b border-gray-200 dark:border-gray-800">
              <button className="flex-1 py-3 text-sm font-medium text-purple-500 border-b-2 border-purple-500">商品详情</button>
              <button className="flex-1 py-3 text-sm font-medium text-gray-500">评价</button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="h-64 bg-cover bg-center relative" style={{ backgroundImage: `url(${selectedProduct.image})` }} onError={handleImageError}>
                <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-gray-900 via-transparent to-transparent" />
                <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white"><X className="w-4 h-4" /></button>
                {selectedProduct.discount && <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-red-500/90 text-white text-xs font-bold">-{selectedProduct.discount}%</div>}
                <button onClick={() => toggleFavorite(selectedProduct.id)} className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white hover:scale-110 transition-transform">
                  <Heart className={`w-4 h-4 ${favorites.includes(selectedProduct.id) ? "fill-red-500 text-red-500" : ""}`} />
                </button>
              </div>
              
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div><h2 className="text-xl font-bold">{selectedProduct.name}</h2><p className="text-sm text-gray-500 dark:text-gray-400">{selectedProduct.brand}</p></div>
                  <div className="text-right"><div className="text-2xl font-extrabold text-amber-400">¥{selectedProduct.price}</div>{selectedProduct.discount && <div className="text-sm text-gray-400 line-through">¥{selectedProduct.oldPrice}</div>}</div>
                </div>

                <div className="flex gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-1 text-xs text-gray-500"><Truck className="w-3 h-3" /> 极速发货</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500"><Shield className="w-3 h-3" /> 正品保障</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" /> 7天无理由</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500"><Award className="w-3 h-3" /> 假一赔十</div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">{selectedProduct.tags.map((tag) => (<span key={tag} className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 text-xs">#{tag}</span>))}</div>

                <div className="grid grid-cols-4 gap-3 mb-5">
                  <div className="text-center bg-gray-100 dark:bg-gray-800 rounded-xl p-2.5"><Star className="w-4 h-4 text-amber-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.rating}</div></div>
                  <div className="text-center bg-gray-100 dark:bg-gray-800 rounded-xl p-2.5"><Package className="w-4 h-4 text-purple-400 mx-auto mb-1" /><div className="text-sm font-bold">{formatSales(selectedProduct.sales)}</div></div>
                  <div className="text-center bg-gray-100 dark:bg-gray-800 rounded-xl p-2.5"><Sparkles className="w-4 h-4 text-pink-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.grassCount}</div></div>
                  <div className="text-center bg-gray-100 dark:bg-gray-800 rounded-xl p-2.5"><TrendingUp className="w-4 h-4 text-emerald-400 mx-auto mb-1" /><div className="text-sm font-bold">{selectedProduct.hot}</div></div>
                </div>

                {selectedProduct.specs && (<div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-xl"><h4 className="font-semibold text-sm mb-1">规格参数</h4><p className="text-sm text-gray-600 dark:text-gray-300">{selectedProduct.specs}</p></div>)}

                <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">{selectedProduct.description}</p>

                {selectedProduct.grassList && selectedProduct.grassList.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-1"><Sparkles className="w-4 h-4 text-purple-400" /> 相关种草笔记</h4>
                    <GrassNoteList notes={grassNotesState.filter(n => n.productId === selectedProduct.id)} onLike={handleGrassLike} onComment={handleGrassComment} />
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex gap-3">
              <button onClick={() => addToCart(selectedProduct.id)} className={`flex-1 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${cartItems.includes(selectedProduct.id) ? "bg-green-500 text-white" : "bg-gradient-to-r from-amber-500 to-orange-600 text-white"}`}><ShoppingCart className="w-4 h-4" /> {cartItems.includes(selectedProduct.id) ? "已在购物车" : "加入购物车"}</button>
              <button onClick={() => { setSelectedProduct(null); handleBuyNow(selectedProduct); }} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2"><ShoppingBag className="w-4 h-4" /> 立即购买</button>
            </div>
          </div>
        </div>
      )}

      {checkoutProduct && <CheckoutModal product={checkoutProduct} onClose={() => setCheckoutProduct(null)} onSuccess={handleOrderSuccess} cartItems={cartItems} onClearFromCart={(id) => updateCart(id, false)} />}
      {successOrder && <OrderSuccessModal order={successOrder} onClose={() => setSuccessOrder(null)} />}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setCartOpen(false)}>
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl max-h-[70vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800"><span className="font-semibold">购物车 ({cartCount})</span><button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"><X className="w-4 h-4" /></button></div>
            <div className="flex-1 overflow-y-auto p-4">
              {cartCount === 0 ? (
                <div className="text-center py-12 text-gray-500"><ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="text-sm">购物车是空的</p><button onClick={() => setCartOpen(false)} className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm">去逛逛</button></div>
              ) : (
                <div className="space-y-3">{products.filter(p => p.inCart).map((p) => (<div key={p.id} className="flex gap-3 pb-3 border-b border-gray-100 dark:border-gray-800"><div className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0 border border-purple-500/10" style={{ backgroundImage: `url(${p.image})` }} onError={handleImageError} /><div className="flex-1 min-w-0"><div className="flex items-start justify-between"><div><div className="text-sm font-medium truncate">{p.name}</div><div className="text-xs text-gray-500">{p.brand}</div></div><button onClick={() => addToCart(p.id)} className="text-xs text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button></div><div className="text-sm font-bold text-amber-400 mt-1">¥{p.price}</div></div></div>))}</div>
              )}
            </div>
            {cartCount > 0 && (<div className="p-4 border-t border-gray-200 dark:border-gray-800"><div className="flex justify-between mb-3"><span className="text-sm text-gray-500">合计</span><span className="text-lg font-extrabold text-amber-400">¥{products.filter(p => p.inCart).reduce((s, p) => s + p.price, 0).toFixed(0)}</span></div><div className="flex gap-3"><button onClick={() => setCartOpen(false)} className="flex-1 py-2.5 rounded-xl border border-purple-500 text-purple-500 font-semibold text-sm">继续逛逛</button><button onClick={handleCheckoutFromCart} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm">去结算 ({cartCount})</button></div></div>)}
          </div>
        </div>
      )}

      {toastMessage && (<div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-green-500 text-white text-sm shadow-lg flex items-center gap-2 animate-bounce"><Check className="w-4 h-4" /> {toastMessage}</div>)}
    </div>
  );
}