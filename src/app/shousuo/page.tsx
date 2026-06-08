"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, X, TrendingUp, Clock, Tag, User, ShoppingBag, Users, FileText, Sparkles, ArrowLeft } from "lucide-react";
import { FEED_DB, PRODUCTS_DB, CIRCLES_DB, HOT_TAGS } from "@/lib/data";

interface SearchResult {
  id: string;
  title: string;
  cover: string;
  description: string;
  type: "feed" | "product" | "circle";
  author?: string;
  price?: number;
  tags: string[];
  memberCount?: number;
  url: string;
}

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "feed" | "product" | "circle">("all");
  const [isSearching, setIsSearching] = useState(false);

  // 加载搜索历史
  useEffect(() => {
    const saved = localStorage.getItem("search_history");
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
        setRecentSearches(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  // 保存搜索历史
  const saveToHistory = (query: string) => {
    if (!query.trim()) return;
    const newHistory = [query, ...searchHistory.filter(h => h !== query)].slice(0, 10);
    setSearchHistory(newHistory);
    setRecentSearches(newHistory);
    localStorage.setItem("search_history", JSON.stringify(newHistory));
  };

  // 清除搜索历史
  const clearHistory = () => {
    setSearchHistory([]);
    setRecentSearches([]);
    localStorage.removeItem("search_history");
  };

  // 执行搜索
  const performSearch = useCallback((query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];

    // 搜索 Feed 内容
    FEED_DB.forEach((item) => {
      if (
        item.title.toLowerCase().includes(lowerQuery) ||
        item.body.toLowerCase().includes(lowerQuery) ||
        item.author.toLowerCase().includes(lowerQuery) ||
        item.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      ) {
        results.push({
          id: item.id,
          title: item.title,
          cover: item.cover,
          description: item.body.slice(0, 100) + (item.body.length > 100 ? "..." : ""),
          type: "feed",
          author: item.author,
          tags: item.tags,
          url: `/feed/${item.id}`,
        });
      }
    });

    // 搜索商品
    PRODUCTS_DB.forEach((item) => {
      if (
        item.name.toLowerCase().includes(lowerQuery) ||
        item.brand.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery) ||
        item.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      ) {
        results.push({
          id: item.id,
          title: item.name,
          cover: item.image,
          description: item.description.slice(0, 100) + (item.description.length > 100 ? "..." : ""),
          type: "product",
          author: item.brand,
          price: item.price,
          tags: item.tags,
          url: `/shop/${item.id}`,
        });
      }
    });

    // 搜索圈子
    CIRCLES_DB.forEach((item) => {
      if (
        item.name.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery) ||
        item.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      ) {
        results.push({
          id: item.id,
          title: item.name,
          cover: item.cover,
          description: item.description,
          type: "circle",
          memberCount: item.memberCount,
          tags: item.tags,
          url: `/community/${item.id}`,
        });
      }
    });

    setSearchResults(results);
    setIsSearching(false);
  }, []);

  // 防抖搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, performSearch]);

  // 处理搜索提交
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      saveToHistory(searchQuery);
      performSearch(searchQuery);
    }
  };

  // 点击历史记录
  const handleHistoryClick = (query: string) => {
    setSearchQuery(query);
    saveToHistory(query);
    performSearch(query);
  };

  // 点击热门标签
  const handleTagClick = (tag: string) => {
    setSearchQuery(tag);
    saveToHistory(tag);
    performSearch(tag);
  };

  // 过滤结果
  const filteredResults = searchResults.filter(result => {
    if (activeTab === "all") return true;
    return result.type === activeTab;
  });

  // 统计结果数量
  const resultCounts = {
    all: searchResults.length,
    feed: searchResults.filter(r => r.type === "feed").length,
    product: searchResults.filter(r => r.type === "product").length,
    circle: searchResults.filter(r => r.type === "circle").length,
  };

  // 获取结果图标
  const getResultIcon = (type: string) => {
    switch (type) {
      case "feed": return <FileText className="w-4 h-4 text-purple-400" />;
      case "product": return <ShoppingBag className="w-4 h-4 text-amber-400" />;
      case "circle": return <Users className="w-4 h-4 text-emerald-400" />;
      default: return <Tag className="w-4 h-4 text-muted-foreground" />;
    }
  };

  // 获取类型标签
  const getTypeLabel = (type: string) => {
    switch (type) {
      case "feed": return "灵感";
      case "product": return "好物";
      case "circle": return "圈子";
      default: return "内容";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/30 to-white dark:from-purple-950/10 dark:to-background">
      {/* 头部 */}
      <div className="sticky top-0 z-40 border-b border-purple-500/20 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-muted-foreground hover:text-purple-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm hidden sm:inline">返回首页</span>
            </Link>
            
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索灵感、好物、圈子..."
                  className="w-full h-10 pl-9 pr-10 rounded-full bg-secondary/50 border border-border focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-6">
        {/* 搜索结果为空时显示热门和搜索历史 */}
        {!searchQuery && (
          <div className="space-y-6">
            {/* 搜索历史 */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <h3 className="text-sm font-medium">最近搜索</h3>
                  </div>
                  <button
                    onClick={clearHistory}
                    className="text-xs text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    清空
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((query, index) => (
                    <button
                      key={index}
                      onClick={() => handleHistoryClick(query)}
                      className="px-3 py-1.5 rounded-full text-sm bg-secondary/50 hover:bg-purple-500/20 transition-colors"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 热门搜索 */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-medium">热门搜索</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {HOT_TAGS.filter(t => t.id !== "all").map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => handleTagClick(tag.name)}
                    className="px-3 py-1.5 rounded-full text-sm bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 transition-colors"
                  >
                    <span className="mr-1">{tag.emoji}</span>
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 推荐探索 */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-medium">推荐探索</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CIRCLES_DB.slice(0, 6).map((circle) => (
                  <Link
                    key={circle.id}
                    href={`/community/${circle.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:border-purple-500/30 hover:bg-purple-500/5 transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${circle.avatar})` }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{circle.name}</p>
                      <p className="text-xs text-muted-foreground">{circle.memberCount} 成员</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 搜索结果 */}
        {searchQuery && (
          <>
            {/* 搜索结果统计 */}
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                找到 <span className="text-purple-400 font-medium">{searchResults.length}</span> 个结果
              </p>
            </div>

            {/* 结果类型筛选 */}
            <div className="flex gap-2 mb-5 border-b border-border">
              {[
                { key: "all", label: "全部", count: resultCounts.all },
                { key: "feed", label: "灵感", count: resultCounts.feed },
                { key: "product", label: "好物", count: resultCounts.product },
                { key: "circle", label: "圈子", count: resultCounts.circle },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`px-4 py-2 text-sm font-medium transition-all relative ${
                    activeTab === tab.key
                      ? "text-purple-400"
                      : "text-muted-foreground hover:text-purple-300"
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                      activeTab === tab.key
                        ? "bg-purple-500/20 text-purple-400"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {tab.count}
                    </span>
                  )}
                  {activeTab === tab.key && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* 搜索结果列表 */}
            {isSearching ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mb-4">
                  <Search className="w-10 h-10 text-purple-400/40" />
                </div>
                <p className="text-base font-medium text-muted-foreground">没有找到相关内容</p>
                <p className="text-sm text-muted-foreground/60 mt-1">
                  试试其他关键词，或者浏览热门推荐
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredResults.map((result, index) => (
                  <Link
                    key={`${result.type}_${result.id}_${index}`}
                    href={result.url}
                    className="block group"
                  >
                    <div className="flex gap-4 p-4 rounded-xl bg-card border border-border hover:border-purple-500/30 hover:bg-purple-500/5 transition-all">
                      {/* 封面图 */}
                      <div className="w-20 h-20 rounded-xl bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${result.cover})` }} />
                      
                      {/* 内容 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                            {getResultIcon(result.type)}
                            {getTypeLabel(result.type)}
                          </span>
                          {result.author && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {result.author}
                            </span>
                          )}
                          {result.memberCount && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {result.memberCount} 成员
                            </span>
                          )}
                          {result.price && (
                            <span className="text-xs text-amber-400 font-medium">
                              ¥{result.price}
                            </span>
                          )}
                        </div>
                        
                        <h3 className="font-medium text-foreground group-hover:text-purple-400 transition-colors line-clamp-1">
                          {result.title}
                        </h3>
                        
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {result.description}
                        </p>
                        
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {result.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}