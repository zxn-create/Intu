// D:\5G通信课程大作业\projects\src\lib\shop-store.ts
"use client";

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/lib/data';

// 商城相关类型
export interface Address {
  id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

export interface ShopOrder {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed';
  orderTime: string;
}

export interface ShopState {
  cartItems: string[];
  cartCount: number;
  favorites: string[];
  favoritesCount: number;
  orders: ShopOrder[];
  addresses: Address[];
  grassLikes: Record<string, boolean>;
  toastMessage: string | null;
}

export interface ShopActions {
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  toggleCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  addFavorite: (productId: string) => void;
  removeFavorite: (productId: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorited: (productId: string) => boolean;
  createOrder: (product: Product, quantity: number) => ShopOrder;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, address: Partial<Omit<Address, 'id'>>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  toggleGrassLike: (noteId: string) => void;
  isGrassLiked: (noteId: string) => boolean;
  showToast: (message: string) => void;
  hideToast: () => void;
}

export type ShopStore = ShopState & ShopActions;

// 默认地址
const DEFAULT_ADDRESSES: Address[] = [
  {
    id: 'addr_1',
    name: '张三',
    phone: '13800138000',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detail: '科技园科技路1号',
    isDefault: true,
  },
];

export const useShopStore = create<ShopStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      cartItems: [],
      cartCount: 0,
      favorites: [],
      favoritesCount: 0,
      orders: [],
      addresses: DEFAULT_ADDRESSES,
      grassLikes: {},
      toastMessage: null,

      // 购物车
      addToCart: (productId: string) => {
        set((state: ShopState) => {
          if (state.cartItems.includes(productId)) return state;
          const newCartItems = [...state.cartItems, productId];
          return {
            cartItems: newCartItems,
            cartCount: newCartItems.length,
          };
        });
      },
      
      removeFromCart: (productId: string) => {
        set((state: ShopState) => {
          const newCartItems = state.cartItems.filter((id: string) => id !== productId);
          return {
            cartItems: newCartItems,
            cartCount: newCartItems.length,
          };
        });
      },
      
      toggleCart: (productId: string) => {
        set((state: ShopState) => {
          const newCartItems = state.cartItems.includes(productId)
            ? state.cartItems.filter((id: string) => id !== productId)
            : [...state.cartItems, productId];
          return {
            cartItems: newCartItems,
            cartCount: newCartItems.length,
          };
        });
      },
      
      clearCart: () => {
        set({ cartItems: [], cartCount: 0 });
      },
      
      isInCart: (productId: string) => {
        return get().cartItems.includes(productId);
      },
      
      // 收藏
      addFavorite: (productId: string) => {
        set((state: ShopState) => {
          if (state.favorites.includes(productId)) return state;
          const newFavorites = [...state.favorites, productId];
          return {
            favorites: newFavorites,
            favoritesCount: newFavorites.length,
          };
        });
      },
      
      removeFavorite: (productId: string) => {
        set((state: ShopState) => {
          const newFavorites = state.favorites.filter((id: string) => id !== productId);
          return {
            favorites: newFavorites,
            favoritesCount: newFavorites.length,
          };
        });
      },
      
      toggleFavorite: (productId: string) => {
        set((state: ShopState) => {
          const newFavorites = state.favorites.includes(productId)
            ? state.favorites.filter((id: string) => id !== productId)
            : [...state.favorites, productId];
          return {
            favorites: newFavorites,
            favoritesCount: newFavorites.length,
          };
        });
      },
      
      isFavorited: (productId: string) => {
        return get().favorites.includes(productId);
      },
      
      // 订单
      createOrder: (product: Product, quantity: number) => {
        const newOrder: ShopOrder = {
          id: `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`,
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          price: product.price,
          quantity,
          total: product.price * quantity,
          status: 'pending',
          orderTime: new Date().toLocaleString(),
        };
        set((state: ShopState) => ({
          orders: [newOrder, ...state.orders],
        }));
        // 下单后从购物车移除
        get().removeFromCart(product.id);
        return newOrder;
      },
      
      // 地址
      addAddress: (address: Omit<Address, 'id'>) => {
        set((state: ShopState) => {
          const newAddress: Address = {
            ...address,
            id: `addr_${Date.now()}`,
          };
          const addresses = state.addresses.length === 0
            ? [{ ...newAddress, isDefault: true }]
            : [...state.addresses, newAddress];
          return { addresses };
        });
      },
      
      updateAddress: (id: string, updated: Partial<Omit<Address, 'id'>>) => {
        set((state: ShopState) => ({
          addresses: state.addresses.map((addr: Address) =>
            addr.id === id ? { ...addr, ...updated } : addr
          ),
        }));
      },
      
      deleteAddress: (id: string) => {
        set((state: ShopState) => {
          const newAddresses = state.addresses.filter((addr: Address) => addr.id !== id);
          let addresses = newAddresses;
          const deletedWasDefault = state.addresses.find((a: Address) => a.id === id)?.isDefault;
          if (deletedWasDefault && newAddresses.length > 0) {
            addresses = newAddresses.map((addr: Address, idx: number) => ({
              ...addr,
              isDefault: idx === 0,
            }));
          }
          return { addresses };
        });
      },
      
      setDefaultAddress: (id: string) => {
        set((state: ShopState) => ({
          addresses: state.addresses.map((addr: Address) => ({
            ...addr,
            isDefault: addr.id === id,
          })),
        }));
      },
      
      // 种草笔记点赞
      toggleGrassLike: (noteId: string) => {
        set((state: ShopState) => ({
          grassLikes: {
            ...state.grassLikes,
            [noteId]: !state.grassLikes[noteId],
          },
        }));
      },
      
      isGrassLiked: (noteId: string) => {
        return get().grassLikes[noteId] || false;
      },
      
      // Toast 消息
      showToast: (message: string) => {
        set({ toastMessage: message });
        setTimeout(() => {
          set({ toastMessage: null });
        }, 2000);
      },
      
      hideToast: () => {
        set({ toastMessage: null });
      },
    }),
    {
      name: 'intu_shop_store',
      partialize: (state: ShopState) => ({
        cartItems: state.cartItems,
        favorites: state.favorites,
        orders: state.orders,
        addresses: state.addresses,
        grassLikes: state.grassLikes,
      }),
    }
  )
);