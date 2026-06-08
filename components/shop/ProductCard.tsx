// D:\5G通信课程大作业\projects\src\components\shop\ProductCard.tsx
"use client";

import { Heart, ShoppingCart, Check, Star } from "lucide-react";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    brand: string;
    price: number;
    oldPrice?: number;
    discount?: number;
    image: string;
    rating: number;
    sales: number;
    hot: number;
    inCart: boolean;
    recommendationScore: number;
  };
  isFavorited: boolean;
  onCardClick: () => void;
  onAddToCart: (e: React.MouseEvent) => void;
  onFavorite: (e: React.MouseEvent) => void;
}

const formatSales = (sales: number): string => {
  if (sales >= 10000) return (sales / 10000).toFixed(1) + 'w';
  return sales.toString();
};

const formatHot = (hot: number): string => hot.toString();

const handleImageError = (e: React.SyntheticEvent<HTMLDivElement>) => {
  e.currentTarget.style.backgroundImage = "url('https://picsum.photos/id/1/400/400')";
};

export default function ProductCard({
  product,
  isFavorited,
  onCardClick,
  onAddToCart,
  onFavorite,
}: ProductCardProps) {
  return (
    <div
      className="bg-white dark:bg-gray-900/50 backdrop-blur-sm rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-purple-500/40 transition-all duration-300 cursor-pointer group border border-gray-200 dark:border-purple-500/10"
      onClick={onCardClick}
    >
      {/* 商品图片 */}
      <div
        className="aspect-square bg-cover bg-center relative"
        style={{ backgroundImage: `url(${product.image})` }}
        onError={handleImageError}
      >
        {product.discount && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-500/90 text-white text-[10px] font-bold">
            -{product.discount}%
          </div>
        )}
        <div className="absolute top-2 right-2">
          <span className="px-2 py-0.5 rounded-full bg-purple-500/80 backdrop-blur text-white text-[10px] font-bold">
            {(product.recommendationScore * 100).toFixed(0)}%
          </span>
        </div>
        {product.inCart && (
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-green-500/90 text-white text-[10px] font-bold flex items-center gap-1">
            <Check className="w-3 h-3" /> 已加购
          </div>
        )}
        <div className="absolute bottom-2 right-2">
          <button
            onClick={onFavorite}
            className="w-6 h-6 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform"
          >
            <Heart
              className={`w-3 h-3 ${
                isFavorited ? "fill-red-500 text-red-500" : "text-white"
              }`}
            />
          </button>
        </div>
      </div>

      {/* 商品信息 */}
      <div className="p-3">
        <div className="text-[10px] text-gray-500 mb-0.5">{product.brand}</div>
        <h3 className="text-sm font-semibold line-clamp-1 mb-1.5 group-hover:text-purple-400 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-base font-extrabold text-amber-400">
            ¥{product.price}
          </span>
          {product.discount && (
            <span className="text-[10px] text-gray-400 line-through">
              ¥{product.oldPrice}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-2">
          <span>🔥 热度 {formatHot(product.hot)}</span>
          <span>📦 已售 {formatSales(product.sales)}</span>
        </div>
        <button
          onClick={onAddToCart}
          className={`w-full py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all ${
            product.inCart
              ? "bg-green-500 text-white"
              : "bg-gradient-to-r from-purple-500 to-indigo-600 text-white"
          }`}
        >
          {product.inCart ? (
            <Check className="w-3 h-3" />
          ) : (
            <ShoppingCart className="w-3 h-3" />
          )}
          {product.inCart ? "已加入购物车" : "加入购物车"}
        </button>
      </div>
    </div>
  );
}