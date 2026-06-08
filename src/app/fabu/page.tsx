// page.tsx - 完整修复版（修复视频播放错误）
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, Send, X, Award, TrendingUp, Camera, Video, List, Zap, Plus, Search, Star, Share2, Crown, Gift, Trash2, GripVertical, Clock, Image as ImageIcon, CheckCircle, Play } from 'lucide-react';

// ========== 类型定义 ==========
interface ImageItem {
  file: File;
  preview: string;
  url?: string;
  uploading?: boolean;
}

interface VideoItem {
  file?: File;
  preview?: string;
  url?: string;
  cover?: string;
  coverFile?: File;
  coverPreview?: string;
  duration?: number;
  uploading?: boolean;
}

interface Product {
  id: string;
  name: string;
  price: number;
  commission: number;
  cover: string;
  commissionRate: number;
  estimatedConversion: '高' | '中' | '低';
}

interface ShoppingListItem extends Product {
  reason: string;
}

interface QuickReviewItem {
  rating: number;
  content: string;
  productId?: string;
}

interface Topic {
  id: string;
  name: string;
  participants: number;
  icon: string;
  heat: number;
}

interface AIAnalysis {
  score: number;
  level: string;
  level_name: string;
  color: string;
  icon: string;
  medal: string;
  breakdown: { title: number; content: number; tags: number; emotion: number };
  max_scores: { title: number; content: number; tags: number; emotion: number };
  suggestions: string[];
  optimization_tips: Array<{ type: string; message: string; suggestions: string[] }>;
  estimated_performance: { views: number; likes: number; comments: number; shares: number; engagement_rate: string };
  ai_summary: string;
  next_steps: string[];
  ai_optimization: any[];
}

// 辅助函数：获取完整URL
const getFullUrl = (url: string | undefined): string => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('blob:')) return url;
  if (url.startsWith('/uploads')) return `http://localhost:8000${url}`;
  return url;
};

export default function PublishPage() {
  // ========== 基础状态 ==========
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '其他',
  });
  
  const [contentType, setContentType] = useState<'article' | 'video' | 'shopping_list' | 'quick_review'>('article');
  const [images, setImages] = useState<ImageItem[]>([]);
  const [video, setVideo] = useState<VideoItem>({});
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [quickReview, setQuickReview] = useState<QuickReviewItem>({ rating: 5, content: '' });
  
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [hotTopics, setHotTopics] = useState<Topic[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<Topic[]>([]);
  
  // ========== 商品关联 ==========
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);
  
  // ========== 视频上传状态 ==========
  const [videoUploading, setVideoUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  
  // ========== 好物清单状态 ==========
  const [showProductSearchForList, setShowProductSearchForList] = useState(false);
  const [tempProductForList, setTempProductForList] = useState<Product | null>(null);
  const [tempReason, setTempReason] = useState('');
  
  // ========== CLIP质量分 ==========
  const [clipScores, setClipScores] = useState<{
    imageQuality: { score: number; clarity: string; composition: string; matchWithTitle: number };
    textQuality: { score: number; readability: string; grassWordDensity: string };
  } | null>(null);
  
  // ========== 种草力拆解 ==========
  const [grassScoreBreakdown, setGrassScoreBreakdown] = useState<{
    total: number;
    rank: string;
    products: number;
    topics: number;
    mediaQuality: number;
    titleQuality: number;
    interactionEstimate: number;
    suggestions: string[];
    estimatedIncome: { min: number; max: number };
  } | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [publishedPost, setPublishedPost] = useState<any>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [showAIPanel, setShowAIPanel] = useState(true);
  const [titleSuggestions, setTitleSuggestions] = useState<string[]>([]);
  const [aiSuggestedTags, setAiSuggestedTags] = useState<string[]>([]);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [showPreview, setShowPreview] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const videoRef = useRef<HTMLVideoElement>(null);

  const categories = ['美妆', '穿搭', '美食', '旅行', '数码', '家居', '母婴', '宠物', '健身', '学习', '职场', '其他'];

  // 默认数据
  const DEFAULT_TAGS = ['美妆', '护肤', '穿搭', '美食', '探店', '数码', '手机', '家居', '宠物', '旅行', '好物推荐', '真实测评'];
  const DEFAULT_TOPICS: Topic[] = [
    { id: "1", name: "夏日美妆挑战", participants: 12345, icon: "🌞", heat: 98 },
    { id: "2", name: "平价好物测评", participants: 8923, icon: "💰", heat: 95 },
    { id: "3", name: "旅行打卡圣地", participants: 6721, icon: "✈️", heat: 92 },
  ];
  
  // 模拟商品数据
  const MOCK_PRODUCTS: Product[] = [
    { id: '1', name: '索尼 WH-1000XM5 无线降噪耳机', price: 1999, commission: 199, cover: '🎧', commissionRate: 10, estimatedConversion: '高' },
    { id: '2', name: 'Anker 安克 20000mAh 充电宝', price: 129, commission: 12, cover: '🔋', commissionRate: 9.3, estimatedConversion: '中' },
    { id: '3', name: 'iPhone 15 Pro 硅胶手机壳', price: 39, commission: 3, cover: '📱', commissionRate: 7.7, estimatedConversion: '高' },
    { id: '4', name: 'Lululemon 瑜伽裤', price: 850, commission: 85, cover: '🧘', commissionRate: 10, estimatedConversion: '中' },
    { id: '5', name: '戴森 HD15 吹风机', price: 3290, commission: 329, cover: '💨', commissionRate: 10, estimatedConversion: '高' },
    { id: '6', name: 'Apple Watch Series 9', price: 2999, commission: 299, cover: '⌚', commissionRate: 10, estimatedConversion: '高' },
    { id: '7', name: '小米手环 8 Pro', price: 379, commission: 37, cover: '⌚', commissionRate: 9.8, estimatedConversion: '中' },
  ];

  // ========== 辅助函数 ==========
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else if (selectedTags.length < 10) {
      setSelectedTags([...selectedTags, tag]);
    } else {
      alert('最多选择10个标签');
    }
  };

  const toggleTopic = (topic: Topic) => {
    if (selectedTopics.find(t => t.id === topic.id)) {
      setSelectedTopics(selectedTopics.filter(t => t.id !== topic.id));
    } else if (selectedTopics.length < 3) {
      setSelectedTopics([...selectedTopics, topic]);
    } else {
      alert('最多选择3个话题');
    }
  };

  // ========== 计算种草力拆解 ==========
  const calculateGrassScoreBreakdown = () => {
    let productsScore = 0;
    let mediaQualityScore = 0;
    
    if (contentType === 'article') {
      productsScore = Math.min(selectedProducts.length * 12, 30);
      mediaQualityScore = Math.min((images.length / 9) * 25, 25);
    } else if (contentType === 'video') {
      productsScore = Math.min(selectedProducts.length * 12, 30);
      mediaQualityScore = video.url ? 25 : 0;
    } else if (contentType === 'shopping_list') {
      productsScore = Math.min(shoppingList.length * 10, 35);
      mediaQualityScore = 15;
    } else if (contentType === 'quick_review') {
      productsScore = Math.min(selectedProducts.length * 10, 20);
      mediaQualityScore = quickReview.rating * 4;
    }
    
    let topicsScore = Math.min(selectedTopics.length * 8, 20);
    let titleQualityScore = Math.min((formData.title.length / 30) * 15 + (formData.title.includes('推荐') || formData.title.includes('测评') ? 5 : 0), 20);
    
    let contentLength = contentType === 'quick_review' ? formData.content.length * 2 : formData.content.length;
    let interactionEstimate = Math.min(Math.floor((contentLength / 500) * 15), 15);
    
    let total = productsScore + topicsScore + mediaQualityScore + titleQualityScore + interactionEstimate;
    total = Math.min(total, 100);
    
    let rank = '';
    if (total >= 85) rank = '超过95%的创作者';
    else if (total >= 70) rank = '超过85%的创作者';
    else if (total >= 55) rank = '超过65%的创作者';
    else rank = '有较大提升空间';
    
    const suggestions = [];
    if (contentType === 'article' && selectedProducts.length < 2) suggestions.push('关联2-3件商品可提升种草力');
    if (contentType === 'article' && images.length < 3) suggestions.push('添加3张以上图片可获得更高曝光');
    if (contentType === 'video' && !video.url) suggestions.push('上传视频可获得更高种草力');
    if (contentType === 'shopping_list' && shoppingList.length < 3) suggestions.push('推荐3-5件好物，收益更高');
    if (contentType === 'quick_review' && quickReview.rating < 4) suggestions.push('高分评价更容易获得曝光');
    if (!formData.title.includes('推荐') && !formData.title.includes('测评')) suggestions.push('标题加入"推荐"/"测评"关键词');
    if (formData.content.length < 100 && contentType !== 'quick_review') suggestions.push('内容超过100字可获得更高互动预期');
    if (selectedTopics.length < 2) suggestions.push('参与热门话题可提升曝光');
    
    const estimatedIncome = {
      min: Math.floor(total * 0.08 * 100) / 100,
      max: Math.floor(total * 0.15 * 100) / 100
    };
    
    setGrassScoreBreakdown({
      total, rank, productsScore, topicsScore, mediaQuality: mediaQualityScore, 
      titleQuality: titleQualityScore, interactionEstimate,
      suggestions: suggestions.slice(0, 4),
      estimatedIncome
    });
  };

  // ========== 模拟CLIP质量分计算 ==========
  const calculateCLIPScores = () => {
    let imageQualityScore = 70;
    let clarity = '待上传';
    let composition = '待上传';
    
    if (contentType === 'article' && images.length > 0) {
      imageQualityScore = Math.min(70 + images.length * 3, 98);
      clarity = images.length >= 3 ? '高' : '中';
      composition = images.length >= 5 ? '优秀' : '良好';
    } else if (contentType === 'video' && video.url) {
      imageQualityScore = 85;
      clarity = '高';
      composition = '良好';
    } else if (contentType === 'shopping_list') {
      imageQualityScore = 75;
      clarity = '中';
      composition = '良好';
    } else if (contentType === 'quick_review') {
      imageQualityScore = 65;
      clarity = '低';
      composition = '简单';
    }
    
    let textQualityScore = Math.min(60 + Math.floor(formData.content.length / 20) + (formData.title.length > 0 ? 10 : 0), 95);
    let readability = formData.content.length > 100 ? '良好' : (formData.content.length > 50 ? '中等' : '待完善');
    let grassWordDensity = formData.content.includes('推荐') || formData.content.includes('种草') || formData.content.includes('必买') ? '充足' : '偏低';
    
    if (contentType === 'quick_review' && formData.content.length > 0) {
      textQualityScore = Math.min(70 + quickReview.rating * 5, 95);
      readability = '简洁明了';
      grassWordDensity = quickReview.content.includes('推荐') ? '充足' : '一般';
    }
    
    setClipScores({ 
      imageQuality: { score: imageQualityScore, clarity, composition, matchWithTitle: 75 + Math.floor(Math.random() * 20) },
      textQuality: { score: textQualityScore, readability, grassWordDensity }
    });
  };

  // 监听数据变化更新种草力
  useEffect(() => {
    calculateGrassScoreBreakdown();
    calculateCLIPScores();
  }, [selectedProducts, selectedTopics, images.length, formData.title, formData.content, contentType, shoppingList.length, video.url, quickReview.rating]);

  // 检测后端连接
  const checkBackend = async () => {
    try {
      const res = await fetch('http://localhost:8000/health');
      if (res.ok) {
        setBackendStatus("online");
        return true;
      }
      setBackendStatus("offline");
      return false;
    } catch (error) {
      setBackendStatus("offline");
      return false;
    }
  };

  // 加载数据
  useEffect(() => {
    checkBackend();
    fetchAvailableTags();
    fetchHotTopics();
    loadDraft();
  }, []);

  // AI实时分析
  useEffect(() => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (formData.title || formData.content || selectedTags.length > 0) {
        analyzeContent();
      }
    }, 800);
    return () => { if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current); };
  }, [formData.title, formData.content, selectedTags]);

  // 自动保存草稿
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData.title || formData.content || selectedTags.length > 0 || images.length > 0 || video.url || shoppingList.length > 0 || quickReview.content) {
        saveDraft();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [formData, selectedTags, images.length, selectedTopics, selectedProducts, contentType, video, shoppingList, quickReview]);

  const fetchAvailableTags = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/tags/available');
      const data = await res.json();
      if (data.success && Array.isArray(data.tags)) {
        setAvailableTags(data.tags);
      } else {
        setAvailableTags(DEFAULT_TAGS);
      }
    } catch (error) {
      console.error('加载标签失败:', error);
      setAvailableTags(DEFAULT_TAGS);
    }
  };

  const fetchHotTopics = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/topics/hot');
      const data = await res.json();
      if (data.success && Array.isArray(data.topics)) {
        setHotTopics(data.topics);
      } else {
        setHotTopics(DEFAULT_TOPICS);
      }
    } catch (error) {
      console.error('加载话题失败:', error);
      setHotTopics(DEFAULT_TOPICS);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    alert(text);
  };

  const saveDraft = () => {
    const draft = {
      formData,
      selectedTags,
      selectedTopics,
      selectedProducts,
      contentType,
      images: images.map(img => ({ preview: img.preview, url: img.url })),
      video: { url: video.url, cover: video.cover, duration: video.duration },
      shoppingList,
      quickReview,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem('publish_draft', JSON.stringify(draft));
  };

  const loadDraft = () => {
    const saved = localStorage.getItem('publish_draft');
    if (saved) {
      try {
        const draft = JSON.parse(saved);
        if (confirm('检测到未发布的草稿，是否恢复？')) {
          setFormData(draft.formData);
          setSelectedTags(draft.selectedTags || []);
          setSelectedTopics(draft.selectedTopics || []);
          setSelectedProducts(draft.selectedProducts || []);
          setContentType(draft.contentType || 'article');
          if (draft.images) setImages(draft.images);
          if (draft.video) setVideo(draft.video);
          if (draft.shoppingList) setShoppingList(draft.shoppingList);
          if (draft.quickReview) setQuickReview(draft.quickReview);
        }
      } catch (e) {}
    }
  };

  const clearDraft = () => {
    localStorage.removeItem('publish_draft');
  };

  const analyzeContent = async () => {
    if (!formData.title && !formData.content) return;
    
    setAnalyzing(true);
    try {
      const res = await fetch('http://localhost:8000/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          content: formData.content,
          tags: selectedTags,
          contentType: contentType
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiAnalysis(data);
      } else {
        // 模拟AI分析结果
        setAiAnalysis({
          score: 75,
          level: "B",
          level_name: "良好",
          color: "#45b7d1",
          icon: "📈",
          medal: "🏅 潜力创作者",
          breakdown: { title: 15, content: 20, tags: 8, emotion: 5 },
          max_scores: { title: 25, content: 35, tags: 15, emotion: 25 },
          suggestions: ["标题加入关键词'推荐'", "内容可以更丰富一些", "添加3-5个相关标签"],
          optimization_tips: [],
          estimated_performance: { views: 1200, likes: 89, comments: 12, shares: 5, engagement_rate: "7.2%" },
          ai_summary: "内容质量良好，有不错的种草潜力，建议优化标题和增加图片数量。",
          next_steps: [],
          ai_optimization: []
        });
      }
    } catch (error) {
      console.error('AI分析失败:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const optimizeTitle = async () => {
    if (!formData.content && contentType !== 'quick_review') {
      alert('请先输入内容');
      return;
    }
    
    try {
      const res = await fetch('http://localhost:8000/api/ai/optimize-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: formData.content || quickReview.content }),
      });
      const data = await res.json();
      if (data.success) setTitleSuggestions(data.suggestions);
    } catch (error) {
      console.error('优化标题失败:', error);
      const suggestions = contentType === 'quick_review' 
        ? ['亲测好用！强烈推荐', '无限回购的好物', '闭眼入不踩雷']
        : ['挖到宝了！这款好物我回购了3次', '实测分享｜不吹不黑真实体验', '姐妹们冲！这个真的太好用了'];
      setTitleSuggestions(suggestions);
    }
  };

  const suggestTags = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/ai/suggest-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: formData.title, content: formData.content }),
      });
      const data = await res.json();
      if (data.success) setAiSuggestedTags(data.tags);
    } catch (error) {
      console.error('生成标签失败:', error);
      setAiSuggestedTags(['好物推荐', '真实测评', '种草', '开箱', '必买清单']);
    }
  };

  const applySuggestedTags = () => {
    const newTags = [...selectedTags];
    for (const tag of aiSuggestedTags) {
      if (!newTags.includes(tag) && newTags.length < 10) {
        newTags.push(tag);
      }
    }
    setSelectedTags(newTags);
    setAiSuggestedTags([]);
    showMessage('success', '已添加推荐标签');
  };

  // ========== 图片上传 ==========
  const uploadImage = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('http://localhost:8000/api/upload/image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) return data.url;
      return null;
    } catch (error) {
      console.error('上传失败:', error);
      return null;
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 9) {
      alert('最多上传9张图片');
      return;
    }

    const newImages: ImageItem[] = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      uploading: true
    }));

    setImages([...images, ...newImages]);

    for (let i = 0; i < newImages.length; i++) {
      const img = newImages[i];
      const url = await uploadImage(img.file);
      if (url) {
        img.url = url;
        img.uploading = false;
      } else {
        img.uploading = false;
        alert(`${img.file.name} 上传失败`);
      }
      setImages(prev => prev.map((item, idx) => idx === images.length + i ? img : item));
    }
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(images[index].preview);
    setImages(images.filter((_, i) => i !== index));
  };

  // ========== 视频上传（修复版 - 上传到服务器） ==========
  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 100 * 1024 * 1024) {
      alert('视频大小不能超过100MB');
      return;
    }
    
    setVideoUploading(true);
    setVideoError(null);
    
    // 创建本地预览 Blob URL（立即显示）
    const previewUrl = URL.createObjectURL(file);
    
    // 先显示本地预览
    setVideo({
      file,
      preview: previewUrl,
      url: previewUrl,
      duration: 0,
      uploading: true
    });
    
    // 获取视频时长
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';
    
    videoElement.onloadedmetadata = () => {
      const duration = Math.round(videoElement.duration);
      URL.revokeObjectURL(videoElement.src);
      setVideo(prev => ({ ...prev, duration }));
    };
    videoElement.onerror = () => {
      console.log('无法获取视频时长');
    };
    videoElement.src = previewUrl;
    
    // 上传到服务器
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('http://localhost:8000/api/upload/video', {
        method: 'POST',
        body: formData,
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.url) {
          // 上传成功，更新为服务器URL（存储相对路径）
          setVideo(prev => ({ 
            ...prev, 
            url: data.url,
            preview: data.url,
            duration: data.duration || prev.duration,
            uploading: false 
          }));
          console.log('视频上传成功:', data.url);
        } else {
          setVideo(prev => ({ ...prev, uploading: false }));
          setVideoError('上传失败，请重试');
        }
      } else {
        const error = await res.json();
        setVideo(prev => ({ ...prev, uploading: false }));
        setVideoError(error.detail || '上传失败，请重试');
      }
    } catch (error) {
      console.error('视频上传失败:', error);
      setVideo(prev => ({ ...prev, uploading: false }));
      setVideoError('网络错误，请检查后端服务');
    } finally {
      setVideoUploading(false);
    }
  };
  
  const handleCoverSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setCoverUploading(true);
    const coverPreview = URL.createObjectURL(file);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('http://localhost:8000/api/upload/image', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setVideo(prev => ({ ...prev, coverFile: file, coverPreview, cover: data.url }));
        } else {
          setVideo(prev => ({ ...prev, coverFile: file, coverPreview, cover: coverPreview }));
        }
      } else {
        setVideo(prev => ({ ...prev, coverFile: file, coverPreview, cover: coverPreview }));
      }
    } catch (error) {
      setVideo(prev => ({ ...prev, coverFile: file, coverPreview, cover: coverPreview }));
    } finally {
      setCoverUploading(false);
    }
  };
  
  const removeVideo = () => {
    if (video.preview) URL.revokeObjectURL(video.preview);
    if (video.coverPreview) URL.revokeObjectURL(video.coverPreview);
    setVideo({});
    setVideoError(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  // ========== 好物清单功能 ==========
  const addToShoppingList = () => {
    if (tempProductForList && tempReason.trim()) {
      const newItem: ShoppingListItem = {
        ...tempProductForList,
        reason: tempReason.trim()
      };
      setShoppingList([...shoppingList, newItem]);
      setTempProductForList(null);
      setTempReason('');
      setShowProductSearchForList(false);
    } else if (tempProductForList && !tempReason.trim()) {
      alert('请输入推荐理由');
    }
  };
  
  const removeFromShoppingList = (id: string) => {
    setShoppingList(shoppingList.filter(item => item.id !== id));
  };
  
  const moveItemUp = (index: number) => {
    if (index > 0) {
      const newList = [...shoppingList];
      [newList[index], newList[index - 1]] = [newList[index - 1], newList[index]];
      setShoppingList(newList);
    }
  };
  
  const moveItemDown = (index: number) => {
    if (index < shoppingList.length - 1) {
      const newList = [...shoppingList];
      [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];
      setShoppingList(newList);
    }
  };

  // ========== 通用商品关联 ==========
  const addProduct = (product: Product) => {
    if (selectedProducts.length < 3 && !selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
    } else if (selectedProducts.length >= 3) {
      alert('最多关联3件商品');
    }
  };
  
  const removeProduct = (id: string) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== id));
  };

  // ========== 快评评分 ==========
  const setRating = (rating: number) => {
    setQuickReview(prev => ({ ...prev, rating }));
  };

  // ========== 提交发布 ==========
  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      alert('请输入标题');
      return;
    }
    if (formData.title.length < 2) {
      alert('标题至少2个字');
      return;
    }
    
    // 根据内容类型验证
    if (contentType === 'article' && !formData.content.trim()) {
      alert('请输入内容');
      return;
    }
    if (contentType === 'video' && !video.url) {
      alert('请上传视频');
      return;
    }
    if (contentType === 'shopping_list' && shoppingList.length === 0) {
      alert('请添加至少一件好物');
      return;
    }
    if (contentType === 'quick_review' && !quickReview.content.trim()) {
      alert('请输入快评内容');
      return;
    }

    setLoading(true);
    
    try {
      const imageUrls = images.filter(img => img.url && !img.uploading).map(img => img.url!);
      
      const postData: any = {
        title: formData.title.trim(),
        contentType: contentType,
        tags: selectedTags,
        category: formData.category,
        topics: selectedTopics.map(t => t.name),
        products: selectedProducts.map(p => ({ id: p.id, name: p.name, price: p.price })),
        grassScore: grassScoreBreakdown?.total || 0,
        estimatedIncome: grassScoreBreakdown?.estimatedIncome || { min: 0, max: 0 }
      };
      
      if (contentType === 'article') {
        postData.content = formData.content.trim();
        postData.images = imageUrls;
      } else if (contentType === 'video') {
        postData.content = formData.content.trim() || '视频内容';
        postData.videoUrl = video.url;
        postData.videoCover = video.cover;
        postData.videoDuration = video.duration;
      } else if (contentType === 'shopping_list') {
        postData.content = formData.content.trim() || '分享我的好物清单';
        postData.shoppingList = shoppingList.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          reason: item.reason
        }));
      } else if (contentType === 'quick_review') {
        postData.content = quickReview.content.trim();
        postData.rating = quickReview.rating;
      }

      // 获取token
      const token = localStorage.getItem('access_token');
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('http://localhost:8000/api/posts/advanced', {
        method: 'POST',
        headers,
        body: JSON.stringify(postData),
      });

      const data = await res.json();
      
      if (data.success) {
        setPublishedPost({ ...data.post, grassScore: grassScoreBreakdown?.total, estimatedIncome: grassScoreBreakdown?.estimatedIncome, contentType });
        setShowSuccessModal(true);
        clearDraft();
        setFormData({ title: '', content: '', category: '其他' });
        setImages([]);
        setVideo({});
        setShoppingList([]);
        setQuickReview({ rating: 5, content: '' });
        setSelectedTags([]);
        setSelectedTopics([]);
        setSelectedProducts([]);
        setAiAnalysis(null);
        
        const existingPosts = JSON.parse(localStorage.getItem('user_posts') || '[]');
        existingPosts.unshift({
          ...data.post,
          created_at: new Date().toISOString(),
          tags: selectedTags,
          contentType,
          grassScore: grassScoreBreakdown?.total
        });
        localStorage.setItem('user_posts', JSON.stringify(existingPosts));
        
        setTimeout(() => setShowSuccessModal(false), 4000);
      } else {
        alert(data.message || '发布失败');
      }
    } catch (error: any) {
      console.error('发布错误:', error);
      alert(`发布失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 内容类型配置
  const contentTypeOptions = [
    { type: 'article' as const, label: '📝 图文种草', sub: '9图+正文，最受欢迎的种草形式', icon: <Camera className="w-4 h-4" />, platform: '小红书' },
    { type: 'video' as const, label: '🎬 种草视频', sub: '15-60秒，转化率提升40%', icon: <Video className="w-4 h-4" />, platform: '抖音' },
    { type: 'shopping_list' as const, label: '📋 好物清单', sub: '一次推荐多件好物，收益翻倍', icon: <List className="w-4 h-4" />, platform: '得物' },
    { type: 'quick_review' as const, label: '⚡ 快评', sub: '一句话种草，3秒发布', icon: <Zap className="w-4 h-4" />, platform: '拼多多' }
  ];

  // ========== 渲染不同内容类型的编辑区 ==========
  const renderContentEditor = () => {
    switch (contentType) {
      case 'article':
        return (
          <>
            {/* 图片上传 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <label className="block text-sm font-medium mb-2">📸 添加图片（最多9张）</label>
              <p className="text-xs text-gray-400 mb-2">📸 第一张为封面图，影响点击率 | 🎨 智能滤镜 · 一键美颜 · 自动裁剪</p>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={images.length >= 9}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                >
                  📤 选择图片
                </button>
                <p className="text-sm text-gray-500 mt-2">支持 JPG、PNG、GIF 格式</p>
              </div>
              
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-4 mt-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img.preview} alt="预览" className="w-full h-32 object-cover rounded-lg" />
                      {img.uploading && (
                        <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                        </div>
                      )}
                      <button
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 内容输入 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <label className="block text-sm font-medium mb-2">
                内容 <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 ml-2">（优质正文提升种草力+35%）</span>
              </label>
              <textarea
                placeholder="分享你的真实体验、测评、攻略...（至少10字）"
                rows={8}
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
              />
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-400">✍️ 种草小技巧：先说痛点，再说解决方案；加「#话题」让更多人看到；关联商品获得购买分成</span>
                <span className="text-gray-500">{formData.content.length} 字</span>
              </div>
            </div>
          </>
        );
        
      case 'video':
        return (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <label className="block text-sm font-medium mb-2">🎬 上传视频</label>
            <p className="text-xs text-gray-400 mb-3">15-60秒短视频，转化率比图文高40%</p>
            
            {!video.url ? (
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                <input
                  type="file"
                  ref={videoInputRef}
                  accept="video/mp4,video/quicktime,video/x-msvideo"
                  onChange={handleVideoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={videoUploading}
                  className="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 flex items-center gap-2 mx-auto"
                >
                  {videoUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Video className="w-5 h-5" />}
                  {videoUploading ? '上传中...' : '选择视频文件'}
                </button>
                <p className="text-sm text-gray-500 mt-3">支持 MP4、MOV 格式，最大100MB</p>
                <p className="text-xs text-purple-500 mt-1">💡 视频上传到服务器后永久保存，播放更稳定</p>
                {videoError && <p className="text-red-500 text-sm mt-2">{videoError}</p>}
              </div>
            ) : (
              <div className="space-y-4">
                {/* 视频播放器 - 使用 iframe 方式更稳定 */}
                <div className="relative rounded-lg overflow-hidden bg-black">
                  {video.uploading ? (
                    <div className="w-full aspect-video flex items-center justify-center bg-gray-800">
                      <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
                      <p className="text-white ml-2">上传中...</p>
                    </div>
                  ) : (
                    <iframe
                      src={getFullUrl(video.url)}
                      className="w-full aspect-video"
                      allow="autoplay; fullscreen"
                      title="视频预览"
                      sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-presentation"
                    />
                  )}
                  {video.duration && !video.uploading && video.duration > 0 && (
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
                    </div>
                  )}
                </div>
                
                {/* 封面设置 */}
                <div>
                  <label className="block text-sm font-medium mb-2">视频封面</label>
                  <div className="flex items-center gap-4">
                    {video.coverPreview ? (
                      <img src={getFullUrl(video.coverPreview)} alt="封面" className="w-24 h-24 object-cover rounded-lg" />
                    ) : (
                      <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <button
                      onClick={() => coverInputRef.current?.click()}
                      disabled={coverUploading}
                      className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors disabled:opacity-50"
                    >
                      {coverUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : '上传封面'}
                    </button>
                    <input
                      type="file"
                      ref={coverInputRef}
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCoverSelect}
                      className="hidden"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">建议尺寸 16:9，清晰美观的封面提升点击率</p>
                </div>
                
                {/* 视频描述 */}
                <div>
                  <label className="block text-sm font-medium mb-2">视频描述</label>
                  <textarea
                    placeholder="简单介绍一下你的视频内容..."
                    rows={3}
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                
                {/* 视频信息 */}
                {video.duration && !video.uploading && video.duration > 0 && (
                  <div className="text-sm text-gray-500">
                    视频时长：{Math.floor(video.duration / 60)}分{String(video.duration % 60).padStart(2, '0')}秒
                  </div>
                )}
                
                {!video.uploading && (
                  <button
                    onClick={removeVideo}
                    className="text-red-500 text-sm flex items-center gap-1 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                    删除视频
                  </button>
                )}
              </div>
            )}
          </div>
        );
        
      case 'shopping_list':
        return (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <label className="block text-sm font-medium mb-2">📋 好物清单</label>
            <p className="text-xs text-gray-400 mb-3">一次推荐多件好物，收益翻倍</p>
            
            {/* 已添加的好物列表 */}
            {shoppingList.length > 0 && (
              <div className="space-y-3 mb-4">
                {shoppingList.map((item, index) => (
                  <div key={item.id} className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex flex-col items-center gap-1">
                      <button onClick={() => moveItemUp(index)} className="text-gray-400 hover:text-purple-500">↑</button>
                      <span className="text-sm font-medium text-purple-600">{index + 1}</span>
                      <button onClick={() => moveItemDown(index)} className="text-gray-400 hover:text-purple-500">↓</button>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{item.cover}</span>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-500">¥{item.price} | 佣金 ¥{item.commission}</div>
                        </div>
                      </div>
                      <div className="mt-2 text-sm bg-white dark:bg-slate-700 p-2 rounded-lg">
                        <span className="text-gray-500">推荐理由：</span>
                        {item.reason}
                      </div>
                    </div>
                    <button onClick={() => removeFromShoppingList(item.id)} className="text-red-500">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* 添加好物 */}
            {!showProductSearchForList ? (
              <button
                onClick={() => setShowProductSearchForList(true)}
                className="w-full p-3 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg text-purple-500 hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                添加好物
              </button>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="搜索商品..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700"
                  />
                </div>
                
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {MOCK_PRODUCTS.filter(p => p.name.includes(productSearchQuery) && !shoppingList.find(s => s.id === p.id)).map(p => (
                    <button
                      key={p.id}
                      onClick={() => setTempProductForList(p)}
                      className={`w-full text-left p-2 rounded-lg flex justify-between items-center ${tempProductForList?.id === p.id ? 'bg-purple-100 dark:bg-purple-900/30' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{p.cover}</span>
                        <div>
                          <div className="text-sm">{p.name}</div>
                          <div className="text-xs text-gray-500">¥{p.price}</div>
                        </div>
                      </div>
                      {tempProductForList?.id === p.id && <CheckCircle className="w-5 h-5 text-purple-500" />}
                    </button>
                  ))}
                </div>
                
                {tempProductForList && (
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <textarea
                      placeholder="说说你为什么推荐这件好物？（必填）"
                      rows={2}
                      value={tempReason}
                      onChange={(e) => setTempReason(e.target.value)}
                      className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={addToShoppingList} className="flex-1 py-2 bg-purple-500 text-white rounded-lg">确认添加</button>
                      <button onClick={() => { setShowProductSearchForList(false); setTempProductForList(null); setTempReason(''); }} className="flex-1 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg">取消</button>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* 清单说明 */}
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">清单说明（选填）</label>
              <textarea
                placeholder="可以介绍一下你的清单主题，比如「百元以内好物推荐」「宿舍必备神器」..."
                rows={3}
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        );
        
      case 'quick_review':
        return (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <label className="block text-sm font-medium mb-2">⚡ 快评</label>
            <p className="text-xs text-gray-400 mb-3">一句话种草，3秒发布</p>
            
            {/* 评分 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">评分</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="text-2xl transition-transform hover:scale-110"
                  >
                    {star <= quickReview.rating ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
            </div>
            
            {/* 快评内容 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                一句话评价 <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="例如：这款耳机音质真的绝了，性价比超高！"
                rows={3}
                maxLength={100}
                value={quickReview.content}
                onChange={(e) => setQuickReview(prev => ({ ...prev, content: e.target.value }))}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <div className="text-right text-sm text-gray-500 mt-1">{quickReview.content.length}/100</div>
            </div>
            
            <p className="text-xs text-gray-400">💡 快评更容易被推荐到首页，真实简短的评价最有说服力</p>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 pb-10">
      {/* 后端状态提示 */}
      {backendStatus === "offline" && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-red-500/90 text-white px-4 py-2 rounded-full text-sm shadow-lg flex items-center gap-2">
          <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse" />
          后端未连接，部分功能使用默认数据
        </div>
      )}

      {/* 预览模态框 */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-md w-full mx-4 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <span className="font-semibold">预览效果</span>
                <button onClick={() => setShowPreview(false)} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4">
                <div className="bg-gray-100 dark:bg-slate-700 rounded-xl overflow-hidden">
                  {contentType === 'article' && images.length > 0 && (
                    <img src={images[0].preview} alt="封面" className="w-full h-48 object-cover" />
                  )}
                  {contentType === 'video' && (video.coverPreview || video.preview) && (
                    <div className="relative w-full h-48 bg-black flex items-center justify-center">
                      {video.coverPreview ? (
                        <img src={getFullUrl(video.coverPreview)} alt="封面" className="w-full h-full object-cover" />
                      ) : video.preview ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-12 h-12 text-white opacity-70" />
                        </div>
                      ) : null}
                    </div>
                  )}
                  <div className="p-3">
                    <h3 className="font-bold text-lg">{formData.title || '标题预览'}</h3>
                    {contentType === 'quick_review' && (
                      <div className="flex gap-0.5 my-1">
                        {[1,2,3,4,5].map(s => <span key={s}>{s <= quickReview.rating ? '⭐' : '☆'}</span>)}
                      </div>
                    )}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-3">
                      {contentType === 'quick_review' ? quickReview.content : (formData.content || '内容预览...')}
                    </p>
                    {contentType === 'shopping_list' && shoppingList.length > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        共 {shoppingList.length} 件好物
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedTags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded-full">#{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 发布成功特效模态框 */}
      <AnimatePresence>
        {showSuccessModal && publishedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="relative max-w-md w-full mx-4 bg-gradient-to-br from-white to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 animate-pulse" />
              
              <div className="p-8 text-center">
                <motion.div
                  initial={{ rotate: 0, scale: 0 }}
                  animate={{ rotate: 360, scale: 1 }}
                  transition={{ duration: 0.5, type: "spring" }}
                  className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg"
                >
                  <span className="text-5xl">🎉</span>
                </motion.div>
                
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"
                >
                  发布成功！
                </motion.h2>
                
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-600 dark:text-gray-300 mt-2"
                >
                  {contentType === 'article' && '你的图文笔记已成功发布'}
                  {contentType === 'video' && '你的种草视频已成功发布'}
                  {contentType === 'shopping_list' && '你的好物清单已成功发布'}
                  {contentType === 'quick_review' && '你的快评已成功发布'}
                </motion.p>
                
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/30 rounded-xl"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">🌱 种草力指数</span>
                    <span className="text-2xl font-bold text-purple-600">{publishedPost.grassScore || grassScoreBreakdown?.total || 75}</span>
                  </div>
                  <div className="h-2 bg-purple-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${publishedPost.grassScore || grassScoreBreakdown?.total || 75}%` }} />
                  </div>
                  <p className="text-xs text-purple-600 mt-1">
                    🏆 {grassScoreBreakdown?.rank || '超过85%的创作者'}
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="mt-3 p-2 bg-green-50 dark:bg-green-900/30 rounded-xl"
                >
                  <p className="text-sm">
                    💰 预估收益：¥{grassScoreBreakdown?.estimatedIncome.min || 2.40}-¥{grassScoreBreakdown?.estimatedIncome.max || 4.80}（7日内）
                  </p>
                  <p className="text-xs text-green-600 mt-1">💡 分享到微信/朋友圈，收益翻倍</p>
                </motion.div>
                
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 p-2 bg-amber-50 dark:bg-amber-900/30 rounded-xl"
                >
                  <p className="text-sm font-medium flex items-center justify-center gap-1">
                    <Crown className="w-4 h-4 text-amber-500" />
                    本周种草榜TOP10有机会获得：
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">🏆 首页推荐位 · 🎁 额外100元创作激励</p>
                </motion.div>
                
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.55 }}
                  className="flex gap-3 mt-4"
                >
                  <button
                    onClick={() => setShowSuccessModal(false)}
                    className="flex-1 py-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                  >
                    继续发布
                  </button>
                  <button
                    onClick={() => window.location.href = '/feed'}
                    className="flex-1 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
                  >
                    前往广场
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 页面头部 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            📝 发布新内容 · 种草即变现
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            每一条内容都是你的数字资产，优质种草可获得平台分成
          </p>
        </div>

        {/* 内容类型切换 */}
        <div className="flex justify-center mb-6">
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-slate-700/50 rounded-xl w-fit flex-wrap justify-center">
            {contentTypeOptions.map(item => (
              <button
                key={item.type}
                onClick={() => setContentType(item.type)}
                className={`px-5 py-2 rounded-lg transition-all ${
                  contentType === item.type
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
              >
                <div className="flex items-center gap-1 font-medium">
                  {item.icon}
                  {item.label}
                </div>
                <div className="text-xs opacity-70">{item.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧编辑区 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 标题输入 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <label className="block text-sm font-medium mb-2">
                标题 <span className="text-red-500">*</span>
                <span className="text-xs text-gray-400 ml-2">（限30字）</span>
              </label>
              <input
                type="text"
                placeholder="给笔记起一个吸引人的标题"
                maxLength={30}
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
              <div className="flex justify-between text-sm mt-1">
                <span className="text-gray-400">💡 好标题示例：「挖到宝了！这3款平价耳机不输千元大牌」</span>
                <span className="text-gray-500">{formData.title.length}/30</span>
              </div>
            </div>

            {/* 分类选择 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <label className="block text-sm font-medium mb-2">分类</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-purple-500"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            {/* 动态内容编辑区 */}
            {renderContentEditor()}

            {/* 商品关联（通用） */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-medium">🛍️ 关联商品 · 种草即分成</label>
                <span className="text-xs text-purple-500">每卖出一件可得5%-15%佣金</span>
              </div>
              
              {selectedProducts.length > 0 && (
                <div className="mb-3 space-y-2">
                  <p className="text-xs text-gray-500">已选商品（最多3件）</p>
                  {selectedProducts.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{p.cover}</span>
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-sm text-gray-500">¥{p.price} | 佣金 ¥{p.commission}</div>
                          <div className="text-xs text-green-500">预估种草转化：{p.estimatedConversion} 📈</div>
                        </div>
                      </div>
                      <button onClick={() => removeProduct(p.id)} className="text-red-500">✕</button>
                    </div>
                  ))}
                </div>
              )}
              
              <button
                onClick={() => setShowProductPicker(!showProductPicker)}
                className="w-full p-3 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg text-purple-500 hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {selectedProducts.length >= 3 ? '已达上限' : '添加商品'}
              </button>
              
              {showProductPicker && selectedProducts.length < 3 && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                  <div className="relative mb-3">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="搜索商品名称..."
                      value={productSearchQuery}
                      onChange={(e) => setProductSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-slate-700"
                    />
                  </div>
                  <p className="text-xs font-medium text-gray-500 mb-2">💡 智能推荐（基于你近期浏览/购买）</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {MOCK_PRODUCTS.filter(p => p.name.includes(productSearchQuery) && !selectedProducts.find(sp => sp.id === p.id)).map(p => (
                      <button
                        key={p.id}
                        onClick={() => addProduct(p)}
                        className="w-full text-left p-2 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg flex justify-between items-center"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{p.cover}</span>
                          <div>
                            <div className="text-sm">{p.name}</div>
                            <div className="text-xs text-gray-500">¥{p.price}</div>
                          </div>
                        </div>
                        <span className="text-xs text-green-500">佣金¥{p.commission}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedProducts.length > 0 && (
                <div className="mt-3 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                  💰 预估佣金：¥{selectedProducts.reduce((sum, p) => sum + p.commission, 0)}（按10%分成）
                </div>
              )}
            </div>

            {/* 标签选择 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium">🏷️ 选择标签（最多10个，提升曝光+30%）</label>
                <button
                  onClick={suggestTags}
                  className="text-sm text-purple-500 hover:text-purple-600 transition-colors flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  AI推荐标签
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 border border-gray-200 dark:border-gray-700 rounded-lg">
                {availableTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-all ${
                      selectedTags.includes(tag)
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
              {selectedTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedTags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm flex items-center gap-1">
                      #{tag}
                      <button onClick={() => toggleTag(tag)} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              )}
              {aiSuggestedTags.length > 0 && (
                <div className="mt-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-purple-600 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI推荐标签
                    </span>
                    <button onClick={applySuggestedTags} className="text-xs px-2 py-1 bg-purple-500 text-white rounded-lg">一键添加</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {aiSuggestedTags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-white dark:bg-slate-700 rounded-full text-xs">#{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 热门话题 */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <label className="block text-sm font-medium mb-2">🔥 参与热门话题（点击选择，最多3个，提升曝光+30%）</label>
              <div className="flex flex-wrap gap-3">
                {hotTopics.map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => toggleTopic(topic)}
                    className={`px-4 py-2 rounded-full transition-all ${
                      selectedTopics.find(t => t.id === topic.id)
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900'
                    }`}
                  >
                    {topic.icon} {topic.name}
                    <span className="text-xs ml-1 opacity-70">({topic.participants}人参与)</span>
                  </button>
                ))}
              </div>
              {selectedTopics.length > 0 && (
                <div className="mt-3 text-sm text-gray-500">
                  已选择话题：{selectedTopics.map(t => t.name).join('、')}
                </div>
              )}
            </div>

            {/* 底部操作栏 */}
            <div className="flex gap-4">
              <button
                onClick={saveDraft}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                💾 保存草稿
              </button>
              <button
                onClick={() => setShowPreview(true)}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                👁️ 预览
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {loading ? '发布中...' : '🚀 发布'}
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center">📌 发布即代表同意《平台内容协议》和《种草分成协议》</p>
          </div>

          {/* 右侧AI智能评价面板 */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* AI智能评价卡片 */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl shadow-lg overflow-hidden">
                <div
                  className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 cursor-pointer flex justify-between items-center"
                  onClick={() => setShowAIPanel(!showAIPanel)}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-white" />
                    <span className="font-semibold text-white">AI 智能评价</span>
                  </div>
                  <span className="text-white">{showAIPanel ? '▼' : '▲'}</span>
                </div>

                {showAIPanel && (
                  <div className="p-5 max-h-[500px] overflow-y-auto">
                    {analyzing ? (
                      <div className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-3" />
                        <p className="text-gray-500">AI 正在分析你的内容...</p>
                      </div>
                    ) : aiAnalysis ? (
                      <div>
                        <div className="text-center mb-4">
                          <div className="relative inline-block">
                            <div
                              className="w-24 h-24 rounded-full flex items-center justify-center mx-auto"
                              style={{
                                background: `conic-gradient(${aiAnalysis.color} 0deg ${aiAnalysis.score * 3.6}deg, #e0e0e0 ${aiAnalysis.score * 3.6}deg 360deg)`
                              }}
                            >
                              <div className="w-20 h-20 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
                                <span className="text-2xl font-bold" style={{ color: aiAnalysis.color }}>{aiAnalysis.score}</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 text-sm font-medium" style={{ color: aiAnalysis.color }}>
                            {aiAnalysis.level_name} ({aiAnalysis.level})
                          </div>
                          <div className="text-xs text-gray-500">{aiAnalysis.medal}</div>
                        </div>

                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mb-4">
                          <p className="text-sm">{aiAnalysis.ai_summary}</p>
                        </div>

                        {/* CLIP质量分 */}
                        {clipScores && (
                          <div className="mb-4 p-3 bg-white dark:bg-slate-800 rounded-lg">
                            <p className="text-sm font-medium mb-2 flex items-center gap-1">
                              <Camera className="w-4 h-4" /> CLIP多模态质量分
                            </p>
                            <div className="space-y-2">
                              <div>
                                <div className="flex justify-between text-xs">
                                  <span>🖼️ 媒体质量</span>
                                  <span className="text-purple-600 font-medium">{clipScores.imageQuality.score}分</span>
                                </div>
                                <div className="h-1.5 bg-gray-200 rounded-full mt-1">
                                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${clipScores.imageQuality.score}%` }} />
                                </div>
                                <div className="text-xs text-gray-400 mt-0.5">
                                  清晰度：{clipScores.imageQuality.clarity} | 构图：{clipScores.imageQuality.composition}
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-xs">
                                  <span>📝 文本质量</span>
                                  <span className="text-pink-600 font-medium">{clipScores.textQuality.score}分</span>
                                </div>
                                <div className="h-1.5 bg-gray-200 rounded-full mt-1">
                                  <div className="h-full bg-pink-500 rounded-full" style={{ width: `${clipScores.textQuality.score}%` }} />
                                </div>
                                <div className="text-xs text-gray-400 mt-0.5">
                                  可读性：{clipScores.textQuality.readability} | 种草词密度：{clipScores.textQuality.grassWordDensity}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {aiAnalysis.suggestions && aiAnalysis.suggestions.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-2">💡 优化建议</p>
                            <ul className="space-y-1">
                              {aiAnalysis.suggestions.slice(0, 3).map((s, i) => (
                                <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                  <span className="text-purple-500">•</span>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {aiAnalysis.estimated_performance && (
                          <div className="bg-white dark:bg-slate-800 rounded-lg p-3 mb-4">
                            <p className="text-sm font-medium mb-2">📈 预估数据</p>
                            <div className="grid grid-cols-4 gap-2 text-center">
                              <div>
                                <div className="text-lg font-bold text-purple-500">{aiAnalysis.estimated_performance.views}</div>
                                <div className="text-xs text-gray-500">曝光</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-pink-500">{aiAnalysis.estimated_performance.likes}</div>
                                <div className="text-xs text-gray-500">点赞</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-orange-500">{aiAnalysis.estimated_performance.comments}</div>
                                <div className="text-xs text-gray-500">评论</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-green-500">{aiAnalysis.estimated_performance.shares}</div>
                                <div className="text-xs text-gray-500">分享</div>
                              </div>
                            </div>
                          </div>
                        )}

                        <button
                          onClick={optimizeTitle}
                          className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-all mb-3"
                        >
                          ✨ AI 优化标题
                        </button>

                        {titleSuggestions.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">📌 标题建议：</p>
                            {titleSuggestions.map((title, i) => (
                              <button
                                key={i}
                                onClick={() => setFormData({...formData, title})}
                                className="w-full text-left p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg text-sm hover:bg-purple-100 dark:hover:bg-purple-800/50 transition-colors"
                              >
                                {title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Sparkles className="w-12 h-12 text-purple-300 mx-auto mb-3" />
                        <p className="text-gray-500">输入标题和内容后</p>
                        <p className="text-gray-500">AI 将自动分析并给出建议</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 种草力实时预览 */}
              {grassScoreBreakdown && (formData.title || formData.content || images.length > 0 || video.url || shoppingList.length > 0 || quickReview.content) && (
                <div className="mt-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                    实时种草力指数
                  </h3>
                  
                  <div className="text-center mb-3">
                    <div className="text-3xl font-bold text-amber-600">{grassScoreBreakdown.total}</div>
                    <div className="h-2 bg-amber-200 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: `${grassScoreBreakdown.total}%` }} />
                    </div>
                    <p className="text-xs text-amber-600 mt-1">🏆 {grassScoreBreakdown.rank}</p>
                  </div>
                  
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>✓ 关联商品/好物</span><span className="text-green-600">+{grassScoreBreakdown.products}</span></div>
                    <div className="flex justify-between"><span>✓ 话题热度</span><span className="text-green-600">+{grassScoreBreakdown.topics}</span></div>
                    <div className="flex justify-between"><span>✓ 媒体质量</span><span className="text-green-600">+{grassScoreBreakdown.mediaQuality}</span></div>
                    <div className="flex justify-between"><span>✓ 标题质量</span><span className="text-green-600">+{grassScoreBreakdown.titleQuality}</span></div>
                  </div>
                  
                  {grassScoreBreakdown.suggestions.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-amber-200">
                      <p className="text-xs font-medium text-amber-600">💡 提升建议：</p>
                      <ul className="text-xs text-gray-600 mt-1">
                        {grassScoreBreakdown.suggestions.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="mt-3 p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-center">
                    <p className="text-sm font-medium text-green-700">💰 预估收益：¥{grassScoreBreakdown.estimatedIncome.min}-¥{grassScoreBreakdown.estimatedIncome.max}</p>
                    <p className="text-xs text-green-600">（按平台分成计算，7日内有效）</p>
                  </div>
                </div>
              )}

              {/* 草稿箱 */}
              <div className="mt-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4">
                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                  💾 草稿箱
                </h3>
                <p className="text-xs text-gray-400">每30秒自动保存，可随时继续编辑</p>
              </div>

              {/* 高分小贴士 */}
              <div className="mt-4 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-xl p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" />
                  高分小贴士
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    标题包含关键词（如"测评""推荐"），更容易被搜索到
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    首图要清晰有吸引力，提升点击率
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    内容真实有用，解决用户实际问题
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    添加3-5个相关标签，帮助算法精准推荐
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">•</span>
                    关联商品可获得额外分成收益
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}