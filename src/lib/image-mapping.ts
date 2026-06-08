// D:\5G通信课程大作业\projects\src\lib\image-mapping.ts
"use client";

// 备用图片（当本地图片加载失败时使用）
export const FALLBACK_IMAGE = 'https://picsum.photos/id/1/400/400';

// 获取商品图片路径
export const getProductImage = (productName: string): string => {
  const imageMap: Record<string, string> = {
    '白色纯棉T恤': '/shop/images/白色纯白T恤.jpg',
    '白色纯白T恤': '/shop/images/白色纯白T恤.jpg',
    '牛仔直筒裤': '/shop/images/牛仔直筒裤.jpg',
    '运动休闲鞋': '/shop/images/运动休闲鞋.jpg',
    '羊毛针织衫': '/shop/images/羊毛针织衫.jpg',
    '百褶半身裙': '/shop/images/百褶裙.jpg',
    '百褶裙': '/shop/images/百褶裙.jpg',
    '手冲咖啡套装': '/shop/images/手冲咖啡套装.jpg',
    '空气炸锅': '/shop/images/空气炸锅.jpg',
    '网红雪平锅': '/shop/images/网红雪平锅.jpg',
    '北欧落地灯': '/shop/images/落地灯.jpg',
    '落地灯': '/shop/images/落地灯.jpg',
    '四件套床品': '/shop/images/四件套.jpg',
    '四件套': '/shop/images/四件套.jpg',
    '香薰加湿器': '/shop/images/香薰加湿器.jpg',
    '懒人沙发': '/shop/images/懒人沙发.jpg',
    '户外帐篷': '/shop/images/户外帐篷.jpg',
    '帐篷': '/shop/images/户外帐篷.jpg',
    '登山背包': '/shop/images/登山背包.jpg',
    '户外冲锋衣': '/shop/images/冲锋衣.jpg',
    '冲锋衣': '/shop/images/冲锋衣.jpg',
    '露营折叠椅': '/shop/images/折叠椅.jpg',
    '折叠椅': '/shop/images/折叠椅.jpg',
    'iPhone 15 Pro': '/shop/images/iphone15.jpg',
    'iPhone 15 Pro Max': '/shop/images/iphone15.jpg',
    'iPhone': '/shop/images/iphone15.jpg',
    'AirPods Pro 2': '/shop/images/索尼.jpg',
    'AirPods': '/shop/images/索尼.jpg',
    '索尼 WH-1000XM5': '/shop/images/索尼.jpg',
    '索尼': '/shop/images/索尼.jpg',
  };
  
  // 精确匹配或模糊匹配
  for (const [key, value] of Object.entries(imageMap)) {
    if (productName.includes(key)) {
      return value;
    }
  }
  
  return FALLBACK_IMAGE;
};

// 处理 div 背景图片加载错误
export const handleImageError = (e: React.SyntheticEvent<HTMLDivElement>): void => {
  e.currentTarget.style.backgroundImage = `url('${FALLBACK_IMAGE}')`;
};

// 处理 img 标签图片加载错误
export const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>): void => {
  e.currentTarget.src = FALLBACK_IMAGE;
};