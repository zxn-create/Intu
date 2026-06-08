// D:\5G通信课程大作业\projects\src\components\shop\CartSidebar.tsx
"use client";

import { X, ShoppingCart, Trash2 } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
}

interface CartSidebarProps {
  isOpen: boolean;
  cartItems: CartItem[];
  cartCount: number;
  total: number;
  onClose: () => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

const handleImageError = (e: React.SyntheticEvent<HTMLDivElement>) => {
  e.currentTarget.style.backgroundImage = "url('https://picsum.photos/id/1/400/400')";
};

export default function CartSidebar({
  isOpen,
  cartItems,
  cartCount,
  total,
  onClose,
  onRemove,
  onCheckout,
}: CartSidebarProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl max-h-[70vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <span className="font-semibold">
            购物车 ({cartCount})
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cartCount === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">购物车是空的</p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 rounded-lg bg-purple-500 text-white text-sm"
              >
                去逛逛
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 pb-3 border-b border-gray-100 dark:border-gray-800"
                >
                  <div
                    className="w-16 h-16 rounded-xl bg-cover bg-center flex-shrink-0 border border-purple-500/10"
                    style={{ backgroundImage: `url(${item.image})` }}
                    onError={handleImageError}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-medium truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.brand}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemove(item.id)}
                        className="text-xs text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-sm font-bold text-amber-400 mt-1">
                      ¥{item.price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartCount > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex justify-between mb-3">
              <span className="text-sm text-gray-500">合计</span>
              <span className="text-lg font-extrabold text-amber-400">
                ¥{total}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-purple-500 text-purple-500 font-semibold text-sm"
              >
                继续逛逛
              </button>
              <button
                onClick={onCheckout}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm"
              >
                去结算 ({cartCount})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}