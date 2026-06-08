"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useEffect, useRef } from "react";
import { Sun, Moon, Bell, User, LogOut, Star, Users, Search, ShoppingCart, X, Sparkles, BarChart3 } from "lucide-react";
import { useAppStore } from "@/lib/store";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/fabu", label: "发布" },
  { href: "/feed", label: "灵感流" },
  { href: "/community", label: "同频岛" },
  { href: "/shop", label: "商城" },
  { href: "/insights", label: "兴趣演化+算法洞察" },
];

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, messages, unreadCount, markMessagesRead, cartCount, searchContent } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ReturnType<typeof searchContent>>([]);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (searchQuery.trim()) {
      setSearchResults(searchContent(searchQuery));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, searchContent]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (msgRef.current && !msgRef.current.contains(e.target as Node)) setMsgOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery("");
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return (
    <nav className="sticky top-0 z-50 border-b border-purple-500/20 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-[1600px] flex items-center justify-between px-4 md:px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-extrabold text-lg text-white shadow-lg shadow-purple-500/30 group-hover:scale-105 transition-transform">
            In
          </div>
          <div className="hidden sm:block">
            <span className="text-xl font-extrabold bg-gradient-to-r from-purple-400 to-violet-500 bg-clip-text text-transparent">
              IntU
            </span>
            <span className="ml-1.5 text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">
              灵感共振
            </span>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="hidden lg:flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                pathname === item.href
                  ? "text-purple-400 bg-purple-500/15"
                  : "text-muted-foreground hover:text-purple-400 hover:bg-purple-500/10"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative" ref={searchRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setSearchOpen(!searchOpen); setMsgOpen(false); setMenuOpen(false); }}
              className="w-9 h-9 rounded-full border border-purple-500/20 bg-purple-500/10 flex items-center justify-center text-muted-foreground hover:text-purple-400 hover:bg-purple-500/20 transition-all"
              aria-label="搜索"
            >
              <Search className="w-4 h-4" />
            </button>
            {searchOpen && (
              <div className="absolute right-0 top-12 w-96 bg-card border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden">
                <div className="p-3 border-b border-border">
                  <div className="flex items-center gap-2 bg-secondary/50 rounded-xl px-3 py-2">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索内容、标签、作者..."
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="text-muted-foreground hover:text-foreground">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {searchQuery ? (
                    searchResults.length > 0 ? (
                      searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href="/feed"
                          onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                          className="flex gap-3 p-3 border-b border-border/50 hover:bg-purple-500/5 transition-colors"
                        >
                          <div className="w-12 h-12 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${item.cover})` }} />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{item.title}</div>
                            <div className="text-xs text-muted-foreground truncate">{item.author} · {item.tags.slice(0, 2).join(", ")}</div>
                          </div>
                          <span className="text-xs text-purple-400 font-bold flex-shrink-0">{(item.recommendationScore * 100).toFixed(0)}%</span>
                        </Link>
                      ))
                    ) : (
                      <div className="p-6 text-center text-muted-foreground text-sm">
                        没有找到相关内容
                      </div>
                    )
                  ) : (
                    <div className="p-4">
                      <p className="text-xs text-muted-foreground mb-3">热门搜索</p>
                      <div className="flex flex-wrap gap-2">
                        {["桌搭", "降噪耳机", "手账", "胶片", "露营"].map((tag) => (
                          <button
                            key={tag}
                            onClick={() => setSearchQuery(tag)}
                            className="px-3 py-1.5 rounded-full text-xs bg-purple-500/15 hover:bg-purple-500/25 transition-colors"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="w-9 h-9 rounded-full border border-purple-500/20 bg-purple-500/10 flex items-center justify-center text-muted-foreground hover:text-purple-400 hover:bg-purple-500/20 transition-all"
              aria-label="切换主题"
            >
              {resolvedTheme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          {/* Cart */}
          <Link
            href="/shop"
            className="w-9 h-9 rounded-full border border-purple-500/20 bg-purple-500/10 flex items-center justify-center text-muted-foreground hover:text-purple-400 hover:bg-purple-500/20 transition-all relative"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <div className="relative" ref={msgRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setMsgOpen(!msgOpen); setMenuOpen(false); setSearchOpen(false); }}
              className="w-9 h-9 rounded-full border border-purple-500/20 bg-purple-500/10 flex items-center justify-center text-muted-foreground hover:text-purple-400 transition-all relative"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            {msgOpen && (
              <div className="absolute right-0 top-12 w-80 bg-card border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-border">
                  <span className="font-semibold text-sm">消息通知</span>
                  <button onClick={markMessagesRead} className="text-xs text-purple-400 hover:text-purple-300">
                    全部已读
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 p-3.5 border-b border-border/50 hover:bg-purple-500/5 transition-colors ${!msg.read ? "bg-purple-500/5" : ""}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        msg.type === "social" ? "bg-purple-500/15" : msg.type === "commerce" ? "bg-amber-500/15" : "bg-blue-500/15"
                      }`}>
                        {msg.type === "social" ? <Users className="w-4 h-4 text-purple-400" /> :
                         msg.type === "commerce" ? <Sparkles className="w-4 h-4 text-amber-400" /> :
                         <BarChart3 className="w-4 h-4 text-blue-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{msg.title}</div>
                        <div className="text-xs text-muted-foreground truncate">{msg.content}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">{msg.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); setMsgOpen(false); setSearchOpen(false); }}
              className="w-9 h-9 rounded-full border-2 border-purple-500 overflow-hidden hover:border-purple-400 transition-colors"
            >
              <img src={user.avatar} alt="头像" className="w-full h-full object-cover" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-48 bg-card border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden">
                <Link href="/profile" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <User className="w-4 h-4 text-purple-400" /> 个人主页
                </Link>
                <Link href="/feed" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <Star className="w-4 h-4 text-purple-400" /> 我的收藏
                </Link>
                <Link href="/insights" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <BarChart3 className="w-4 h-4 text-purple-400" /> 算法洞察
                </Link>
                <Link href="/community" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <Users className="w-4 h-4 text-purple-400" /> 我的圈子
                </Link>
                <div className="border-t border-border" />
                <button className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm w-full text-left text-muted-foreground">
                  <LogOut className="w-4 h-4" /> 退出
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="lg:hidden flex gap-1 px-4 pb-2 overflow-x-auto scrollbar-none">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              pathname === item.href
                ? "text-purple-400 bg-purple-500/15"
                : "text-muted-foreground hover:text-purple-400"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
