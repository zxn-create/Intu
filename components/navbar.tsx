"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useEffect, useRef } from "react";
import { Sun, Moon, Bell, User, LogOut, Star, Users, Search, ShoppingCart, X, Sparkles, BarChart3, CheckCheck, Trash2, Heart, MessageCircle, Gift, TrendingUp, Award, Clock, Tag, Zap } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/fabu", label: "发布" },
  { href: "/feed", label: "灵感流" },
  { href: "/community", label: "同频岛" },
  { href: "/shop", label: "商城" },
  { href: "/insights", label: "兴趣演化+算法洞察" },
];

// ========== 10条模拟通知数据 ==========
interface LocalMessage {
  id: string;
  title: string;
  content: string;
  time: string;
  read: boolean;
  type: string;
  link: string;
}

const LOCAL_MESSAGES: LocalMessage[] = [
  { id: "1", title: "欢迎来到 IntU", content: "欢迎加入灵感共振社区！", time: "刚刚", read: false, type: "system", link: "/feed" },
  { id: "2", title: "新粉丝", content: "灵感探险家 关注了你", time: "5分钟前", read: false, type: "social", link: "/profile/explorer" },
  { id: "3", title: "种草提醒", content: "你收藏的商品降价了", time: "1小时前", read: false, type: "commerce", link: "/shop/1" },
  { id: "4", title: "收到点赞", content: "用户「林间鹿鸣」赞了你的作品", time: "刚刚", read: false, type: "like", link: "/feed/post_forest" },
  { id: "5", title: "新评论", content: "「深海旅人」评论了你的动态", time: "2分钟前", read: false, type: "comment", link: "/feed/post_comment_2" },
  { id: "6", title: "成就解锁", content: "恭喜你获得「灵感大师」称号", time: "25分钟前", read: false, type: "achievement", link: "/profile/achievements" },
  { id: "7", title: "周报提醒", content: "本周你的内容被浏览了1.2k次", time: "1小时前", read: false, type: "insight", link: "/insights" },
  { id: "8", title: "话题邀请", content: "#AI绘画创作 话题热度飙升", time: "3小时前", read: false, type: "tag", link: "/topic/ai-painting" },
  { id: "9", title: "推荐通知", content: "你的文章被官方推荐为精选内容", time: "5小时前", read: true, type: "system", link: "/feed/post_art" },
  { id: "10", title: "活动邀请", content: "「夏日灵感创作赛」开始报名啦", time: "昨天", read: true, type: "event", link: "/events/summer-contest" },
];

// 消息类型图标映射
const getMessageIcon = (type: string) => {
  switch (type) {
    case "social": return <Users className="w-4 h-4 text-purple-400" />;
    case "commerce": return <ShoppingCart className="w-4 h-4 text-amber-400" />;
    case "insight": return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    case "system": return <Bell className="w-4 h-4 text-blue-400" />;
    case "like": return <Heart className="w-4 h-4 text-rose-400" />;
    case "comment": return <MessageCircle className="w-4 h-4 text-cyan-400" />;
    case "reward": return <Gift className="w-4 h-4 text-amber-400" />;
    case "achievement": return <Award className="w-4 h-4 text-purple-400" />;
    case "tag": return <Tag className="w-4 h-4 text-green-400" />;
    case "event": return <Zap className="w-4 h-4 text-yellow-400" />;
    default: return <Bell className="w-4 h-4 text-muted-foreground" />;
  }
};

// 消息类型背景色
const getMessageBgClass = (type: string, isRead: boolean) => {
  if (isRead) return "";
  switch (type) {
    case "social": return "bg-purple-500/5";
    case "commerce": return "bg-amber-500/5";
    case "insight": return "bg-emerald-500/5";
    case "system": return "bg-blue-500/5";
    case "like": return "bg-rose-500/5";
    case "comment": return "bg-cyan-500/5";
    case "reward": return "bg-amber-500/5";
    case "achievement": return "bg-purple-500/5";
    case "tag": return "bg-green-500/5";
    case "event": return "bg-yellow-500/5";
    default: return "bg-purple-500/5";
  }
};

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  
  // 使用本地状态管理消息
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>(LOCAL_MESSAGES);
  const [localUnreadCount, setLocalUnreadCount] = useState(LOCAL_MESSAGES.filter(m => !m.read).length);
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [activeMsgTab, setActiveMsgTab] = useState<"all" | "unread">("all");
  
  const menuRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const hotTags = ["桌搭", "降噪耳机", "手账", "胶片", "露营", "AI绘画", "独立游戏", "咖啡", "极简", "读书"];

  useEffect(() => {
    if (searchQuery.trim()) {
      const results = hotTags
        .filter(tag => tag.includes(searchQuery))
        .map(tag => ({
          id: tag,
          title: tag,
          cover: "https://picsum.photos/200/150",
          author: "热门",
          tags: [tag],
          type: "feed" as const,
          recommendationScore: 0.9
        }));
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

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

  const filteredMessages = localMessages.filter(msg => {
    if (activeMsgTab === "unread") return !msg.read;
    return true;
  });

  const handleMarkRead = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setLocalMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, read: true } : msg
    ));
    setLocalUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleDeleteMessage = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const deletedMsg = localMessages.find(m => m.id === id);
    setLocalMessages(prev => prev.filter(msg => msg.id !== id));
    if (deletedMsg && !deletedMsg.read) {
      setLocalUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const handleMarkAllRead = () => {
    setLocalMessages(prev => prev.map(msg => ({ ...msg, read: true })));
    setLocalUnreadCount(0);
  };

  const resetMessages = () => {
    setLocalMessages(LOCAL_MESSAGES);
    setLocalUnreadCount(LOCAL_MESSAGES.filter(m => !m.read).length);
  };

  const handleMessageClick = (msg: LocalMessage) => {
    if (!msg.read) {
      handleMarkRead({ stopPropagation: () => {} } as React.MouseEvent, msg.id);
    }
    if (msg.link) {
      window.location.href = msg.link;
    }
    setMsgOpen(false);
  };

  const formatMessageTime = (timeStr: string) => {
    if (timeStr === "刚刚") return "刚刚";
    if (timeStr.includes("分钟前")) return timeStr;
    if (timeStr.includes("小时前")) return timeStr;
    if (timeStr === "昨天") return "昨天";
    return timeStr;
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      social: "社交", commerce: "购物", insight: "洞察", system: "系统",
      like: "点赞", comment: "评论", reward: "礼物", achievement: "成就",
      tag: "话题", event: "活动"
    };
    return labels[type] || "通知";
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      like: "bg-rose-500/20 text-rose-400",
      comment: "bg-cyan-500/20 text-cyan-400",
      social: "bg-purple-500/20 text-purple-400",
      reward: "bg-amber-500/20 text-amber-400",
      achievement: "bg-purple-500/20 text-purple-400",
      insight: "bg-emerald-500/20 text-emerald-400",
      commerce: "bg-amber-500/20 text-amber-400",
      system: "bg-blue-500/20 text-blue-400",
      tag: "bg-green-500/20 text-green-400",
      event: "bg-yellow-500/20 text-yellow-400"
    };
    return colors[type] || "bg-purple-500/20 text-purple-400";
  };

  const defaultAvatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";
  const currentUser = {
    id: "",
    email: "",
    username: "灵感旅人",
    avatar: defaultAvatar,
    checkinStreak: 7
  };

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
                            <div className="text-xs text-muted-foreground truncate">{item.author} · {item.tags?.slice(0, 2).join(", ")}</div>
                          </div>
                          <span className="text-xs text-purple-400 font-bold flex-shrink-0">{(item.recommendationScore * 100).toFixed(0)}%</span>
                        </Link>
                      ))
                    ) : (
                      <div className="p-6 text-center text-muted-foreground text-sm">没有找到相关内容</div>
                    )
                  ) : (
                    <div className="p-4">
                      <p className="text-xs text-muted-foreground mb-3">热门搜索</p>
                      <div className="flex flex-wrap gap-2">
                        {hotTags.map((tag) => (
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
          </Link>

          {/* Notifications */}
          <div className="relative" ref={msgRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setMsgOpen(!msgOpen); setMenuOpen(false); setSearchOpen(false); }}
              className="w-9 h-9 rounded-full border border-purple-500/20 bg-purple-500/10 flex items-center justify-center text-muted-foreground hover:text-purple-400 transition-all relative"
              aria-label="消息通知"
            >
              <Bell className="w-4 h-4" />
              {localUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center px-1 font-bold animate-pulse">
                  {localUnreadCount > 99 ? "99+" : localUnreadCount}
                </span>
              )}
            </button>
            
            {msgOpen && (
              <div className="absolute right-0 top-12 w-[440px] bg-card border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden">
                {/* 头部 */}
                <div className="flex justify-between items-center p-4 border-b border-border bg-gradient-to-r from-purple-500/5 to-transparent">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-purple-400" />
                    <span className="font-semibold text-base">消息通知</span>
                    {localUnreadCount > 0 && (
                      <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
                        {localUnreadCount}条未读
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={resetMessages}
                      className="flex items-center gap-1 text-xs text-purple-400/60 hover:text-purple-400 transition-colors"
                      title="重置消息"
                    >
                      <Sparkles className="w-3 h-3" />
                      重置
                    </button>
                    {filteredMessages.length > 0 && localUnreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        全部已读
                      </button>
                    )}
                  </div>
                </div>

                {/* Tab 切换 */}
                <div className="flex border-b border-border bg-muted/30">
                  <button
                    onClick={() => setActiveMsgTab("all")}
                    className={`flex-1 py-2.5 text-xs font-medium transition-all relative ${
                      activeMsgTab === "all" ? "text-purple-400" : "text-muted-foreground hover:text-purple-300"
                    }`}
                  >
                    全部
                    <span className="ml-1.5 text-[10px] text-muted-foreground">({localMessages.length})</span>
                    {activeMsgTab === "all" && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-purple-400 rounded-full" />}
                  </button>
                  <button
                    onClick={() => setActiveMsgTab("unread")}
                    className={`flex-1 py-2.5 text-xs font-medium transition-all relative ${
                      activeMsgTab === "unread" ? "text-purple-400" : "text-muted-foreground hover:text-purple-300"
                    }`}
                  >
                    未读
                    {localUnreadCount > 0 && (
                      <span className="ml-1.5 text-[10px] text-red-400 bg-red-500/20 px-1.5 py-0.5 rounded-full">{localUnreadCount}</span>
                    )}
                    {activeMsgTab === "unread" && localUnreadCount > 0 && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-purple-400 rounded-full" />}
                  </button>
                </div>

                {/* 消息列表 */}
                <div className="max-h-[460px] overflow-y-auto custom-scrollbar">
                  {filteredMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4">
                      <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mb-4">
                        <Bell className="w-10 h-10 text-purple-400/40" />
                      </div>
                      <p className="text-base font-medium text-muted-foreground">
                        {activeMsgTab === "unread" ? "✨ 暂无未读消息" : "📭 暂无消息通知"}
                      </p>
                      <p className="text-xs text-muted-foreground/60 mt-2 text-center">
                        {activeMsgTab === "unread" ? "你已读完所有消息，继续保持！" : "当有新的互动、点赞或评论时会在这里显示"}
                      </p>
                    </div>
                  ) : (
                    filteredMessages.map((msg, index) => (
                      <div
                        key={msg.id}
                        onClick={() => handleMessageClick(msg)}
                        className={`flex gap-3 p-4 border-b border-border/50 hover:bg-purple-500/8 transition-all cursor-pointer group ${
                          getMessageBgClass(msg.type, msg.read)
                        } ${!msg.read ? "border-l-[3px] border-l-purple-400" : ""} ${index === filteredMessages.length - 1 ? "border-b-0" : ""}`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                          !msg.read ? "bg-purple-500/25 shadow-sm" : "bg-purple-500/10"
                        }`}>
                          {getMessageIcon(msg.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`font-medium text-sm ${!msg.read ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                                {msg.title}
                              </span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${getTypeColor(msg.type)}`}>
                                {getTypeLabel(msg.type)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground flex-shrink-0">
                              <Clock className="w-3 h-3" />
                              {formatMessageTime(msg.time)}
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                            {msg.content}
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          {!msg.read && (
                            <button
                              onClick={(e) => handleMarkRead(e, msg.id)}
                              className="p-1.5 rounded-lg hover:bg-purple-500/20 text-purple-400 transition-colors"
                              title="标记已读"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDeleteMessage(e, msg.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* 底部 - 已移除"查看所有通知"按钮 */}
              </div>
            )}
          </div>

          {/* User Avatar */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); setMsgOpen(false); setSearchOpen(false); }}
              className="w-9 h-9 rounded-full border-2 border-purple-500 overflow-hidden hover:border-purple-400 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <img src={currentUser.avatar} alt="头像" className="w-full h-full object-cover" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-56 bg-card border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="px-4 py-3 border-b border-border bg-gradient-to-r from-purple-500/5 to-transparent">
                  <p className="text-sm font-semibold">{currentUser.username}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-purple-400">🔥 连续签到 {currentUser.checkinStreak}天</span>
                  </div>
                </div>
                <Link href="/profile" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <User className="w-4 h-4 text-purple-400" /> 个人主页
                </Link>
                <Link href="/feed?tab=saved" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <Star className="w-4 h-4 text-purple-400" /> 我的收藏
                </Link>
                <Link href="/insights" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <TrendingUp className="w-4 h-4 text-purple-400" /> 算法洞察
                </Link>
                <Link href="/community" className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/10 transition-colors text-sm" onClick={() => setMenuOpen(false)}>
                  <Users className="w-4 h-4 text-purple-400" /> 我的圈子
                </Link>
                <div className="border-t border-border" />
                <button className="flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors text-sm w-full text-left text-red-400">
                  <LogOut className="w-4 h-4" /> 退出登录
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
              pathname === item.href ? "text-purple-400 bg-purple-500/15" : "text-muted-foreground hover:text-purple-400"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.5); }
      `}</style>
    </nav>
  );
}