// IntU 数据层 - 兴趣驱动的轻量内容社区与种草电商一体化平台
// 国奖升级版：评论系统 + 更多内容 + 兴趣演化历史 + 成就系统 + 用户发布内容

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  interests: string[];
  profile: Record<string, number>; // tag -> weight (0-1)
  stats: {
    posts: number;
    likes: number;
    followers: number;
    following: number;
  };
  checkedToday: boolean;
  lastCheckin: string | null;
  checkinStreak: number;
  totalCheckins: number;
  achievements: Achievement[];
  interestHistory: InterestSnapshot[];
  diversityScore: number; // 0-1, 信息茧房检测分数，越高越多元
}

export interface InterestSnapshot {
  timestamp: string;
  profile: Record<string, number>;
  trigger: string; // "like" | "save" | "purchase" | "checkin" | "onboarding" | "publish"
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  category: "social" | "content" | "commerce" | "exploration";
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  contentCount: number;
  avatar: string;
  cover: string;
  tags: string[];
  joined: boolean;
  hotTopics: string[];
  level: number;
  weeklyActive: number;
  hot: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  oldPrice: number | null;
  discount: number;
  image: string;
  rating: number;
  sales: number;
  hot: number;
  grassCount: number;
  category: string;
  grassList: GrassNote[];
  tags: string[];
  specs: string[];
  inCart: boolean;
  description: string;
  recommendationScore: number;
}

export interface GrassNote {
  id: string;
  title: string;
  cover: string;
  author: string;
  productId: string;
  excerpt: string;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  avatar: string;
  content: string;
  createdAt: string;
  likes: number;
  replies: Comment[];
}

export interface FeedItem {
  id: string;
  author: string;
  avatar: string;
  title: string;
  body: string;
  cover: string;
  createdAt: string;
  circle: { id: string; name: string };
  tags: string[];
  stats: {
    likes: number;
    saves: number;
    comments: number;
    views: number;
  };
  viewer: {
    liked: boolean;
    saved: boolean;
    wanted: boolean;
  };
  products: Product[];
  recommendationScore: number;
  recommendReason: string;
  scoreBreakdown: ScoreBreakdown;
  comments: Comment[];
  isUserGenerated?: boolean; // 标记是否为用户发布
}

export interface ScoreBreakdown {
  interestMatch: number;
  engagement: number;
  freshness: number;
  collaborative: number;
}

export interface Message {
  id: string;
  title: string;
  content: string;
  icon: string;
  time: string;
  read: boolean;
  type: "social" | "system" | "commerce";
}

// 用户发布内容存储
export interface UserPost {
  id: string;
  title: string;
  content: string;
  images: string[];
  tags: string[];
  category: string;
  likes: number;
  comments_count: number;
  views: number;
  created_at: string;
  user_name: string;
  user_avatar: string;
}

// ========== 标签池 ==========
export const TAG_POOL = [
  "桌搭", "复古手账", "数码好物", "效率工具", "汉服",
  "穿搭", "宿舍好物", "文具", "咖啡", "摄影",
  "露营", "耳机发烧", "生活方式", "摄影后期", "极简主义",
  "手作", "花艺", "滑板", "阅读", "健身",
];

export const HOT_TAGS = [
  { id: "all", name: "全部", emoji: "🔥" },
  { id: "数码好物", name: "数码", emoji: "💻" },
  { id: "桌搭", name: "桌搭", emoji: "🖥️" },
  { id: "摄影", name: "摄影", emoji: "📷" },
  { id: "咖啡", name: "咖啡", emoji: "☕" },
  { id: "汉服", name: "汉服", emoji: "👘" },
  { id: "露营", name: "露营", emoji: "⛺" },
  { id: "穿搭", name: "穿搭", emoji: "👗" },
  { id: "复古手账", name: "手账", emoji: "📓" },
];

export const SHOP_CATEGORIES = [
  { id: "all", name: "全部分类", icon: "✨" },
  { id: "digital", name: "数码外设", icon: "💻" },
  { id: "audio", name: "音频设备", icon: "🎧" },
  { id: "camera", name: "摄影器材", icon: "📷" },
  { id: "life", name: "生活美学", icon: "🕯️" },
  { id: "stationery", name: "文创文具", icon: "✏️" },
];

// ========== 成就系统 ==========
export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: "ach_1", name: "灵感初芽", description: "发布第一篇种草内容", icon: "🌱", unlockedAt: null, category: "content" },
  { id: "ach_2", name: "种草达人", description: "累计发布5篇内容", icon: "📝", unlockedAt: null, category: "content" },
  { id: "ach_3", name: "社交蝴蝶", description: "获得50个点赞", icon: "🦋", unlockedAt: null, category: "social" },
  { id: "ach_4", name: "圈层先锋", description: "加入3个兴趣圈层", icon: "🏕️", unlockedAt: null, category: "social" },
  { id: "ach_5", name: "灵感猎手", description: "收藏10篇好内容", icon: "🎯", unlockedAt: null, category: "exploration" },
  { id: "ach_6", name: "好物品味", description: "想买5件商品", icon: "💎", unlockedAt: null, category: "commerce" },
  { id: "ach_7", name: "坚持签到", description: "连续签到7天", icon: "🔥", unlockedAt: null, category: "exploration" },
  { id: "ach_8", name: "破壁者", description: "探索3个新兴趣领域", icon: "🔓", unlockedAt: null, category: "exploration" },
];

// ========== 默认用户 ==========
export const DEFAULT_USER: UserProfile = {
  id: "u-demo-intu",
  name: "灵感探险家",
  avatar: "https://picsum.photos/id/64/200/200",
  bio: "兴趣驱动 · 灵感共振 | 用好奇心连接世界",
  interests: ["数码好物", "桌搭"],
  profile: {
    "数码好物": 0.85,
    "桌搭": 0.92,
    "复古手账": 0.6,
    "效率工具": 0.55,
    "咖啡": 0.4,
  },
  stats: {
    posts: 12,
    likes: 256,
    followers: 89,
    following: 34,
  },
  checkedToday: false,
  lastCheckin: null,
  checkinStreak: 3,
  totalCheckins: 28,
  achievements: ALL_ACHIEVEMENTS.map((a) => ({
    ...a,
    unlockedAt: ["ach_3", "ach_4", "ach_7"].includes(a.id) ? "2026-05-01" : null,
  })),
  interestHistory: [
    { timestamp: new Date(Date.now() - 86400000 * 6).toISOString(), profile: { "数码好物": 0.7, "桌搭": 0.75, "复古手账": 0.5, "咖啡": 0.3 }, trigger: "onboarding" },
    { timestamp: new Date(Date.now() - 86400000 * 4).toISOString(), profile: { "数码好物": 0.75, "桌搭": 0.8, "复古手账": 0.55, "咖啡": 0.35 }, trigger: "like" },
    { timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), profile: { "数码好物": 0.8, "桌搭": 0.85, "复古手账": 0.55, "效率工具": 0.5, "咖啡": 0.38 }, trigger: "save" },
    { timestamp: new Date(Date.now() - 86400000).toISOString(), profile: { "数码好物": 0.85, "桌搭": 0.92, "复古手账": 0.6, "效率工具": 0.55, "咖啡": 0.4 }, trigger: "purchase" },
  ],
  diversityScore: 0.65,
};

// ========== 圈层数据 ==========
export const CIRCLES_DB: Circle[] = [
  { id: "circ_1", name: "桌面美学", description: "极简、灯效与生产力", memberCount: 3420, contentCount: 890, avatar: "https://picsum.photos/id/10/100/100", cover: "https://picsum.photos/id/10/600/300", tags: ["桌搭", "数码好物", "效率工具"], joined: false, hotTopics: ["显示器增高架", "磁吸理线", "RGB灯效"], level: 4, weeklyActive: 892, hot: 9200 },
  { id: "circ_2", name: "复古手账", description: "Midori、火漆与拼贴", memberCount: 1280, contentCount: 560, avatar: "https://picsum.photos/id/20/100/100", cover: "https://picsum.photos/id/20/600/300", tags: ["复古手账", "文具"], joined: true, hotTopics: ["火漆印章", "TN手账", "钢笔推荐"], level: 3, weeklyActive: 456, hot: 3400 },
  { id: "circ_3", name: "数码好物", description: "键盘·耳机·桌搭外设", memberCount: 6720, contentCount: 2340, avatar: "https://picsum.photos/id/30/100/100", cover: "https://picsum.photos/id/30/600/300", tags: ["数码好物", "耳机发烧", "桌搭"], joined: false, hotTopics: ["矮轴键盘", "降噪耳机", "Type-C拓展"], level: 5, weeklyActive: 1560, hot: 18900 },
  { id: "circ_4", name: "汉服日常", description: "宋制明制穿搭", memberCount: 4530, contentCount: 1890, avatar: "https://picsum.photos/id/40/100/100", cover: "https://picsum.photos/id/40/600/300", tags: ["汉服", "穿搭"], joined: false, hotTopics: ["宋制褙子", "明制马面裙", "汉服妆造"], level: 4, weeklyActive: 1020, hot: 12800 },
  { id: "circ_5", name: "咖啡基因库", description: "手冲、器具、咖啡文化", memberCount: 1890, contentCount: 670, avatar: "https://picsum.photos/id/50/100/100", cover: "https://picsum.photos/id/50/600/300", tags: ["咖啡", "生活方式"], joined: false, hotTopics: ["手冲进阶", "咖啡豆推荐", "拉花教程"], level: 3, weeklyActive: 534, hot: 5600 },
  { id: "circ_6", name: "灵感摄影局", description: "摄影、后期、氛围感", memberCount: 3420, contentCount: 1200, avatar: "https://picsum.photos/id/60/100/100", cover: "https://picsum.photos/id/60/600/300", tags: ["摄影", "摄影后期"], joined: false, hotTopics: ["胶片模拟", "街拍构图", "Lightroom预设"], level: 4, weeklyActive: 780, hot: 8900 },
  { id: "circ_7", name: "露营户外", description: "帐篷、野炊、山野", memberCount: 2340, contentCount: 890, avatar: "https://picsum.photos/id/70/100/100", cover: "https://picsum.photos/id/70/600/300", tags: ["露营", "生活方式"], joined: false, hotTopics: ["单人露营", "轻量化装备", "野炊食谱"], level: 3, weeklyActive: 645, hot: 7200 },
  { id: "circ_8", name: "时尚实验室", description: "穿搭、潮流、美学", memberCount: 5600, contentCount: 2100, avatar: "https://picsum.photos/id/80/100/100", cover: "https://picsum.photos/id/80/600/300", tags: ["穿搭", "极简主义"], joined: false, hotTopics: ["极简穿搭", "配色法则", "一衣多穿"], level: 5, weeklyActive: 1320, hot: 15600 },
  { id: "circ_9", name: "阅读空间", description: "好书推荐、读书笔记", memberCount: 2100, contentCount: 780, avatar: "https://picsum.photos/id/36/100/100", cover: "https://picsum.photos/id/36/600/300", tags: ["阅读", "生活方式"], joined: false, hotTopics: ["年度书单", "读书方法", "Kindle vs 纸书"], level: 3, weeklyActive: 432, hot: 4100 },
  { id: "circ_10", name: "健身打卡", description: "增肌减脂、自律生活", memberCount: 4800, contentCount: 1680, avatar: "https://picsum.photos/id/42/100/100", cover: "https://picsum.photos/id/42/600/300", tags: ["健身", "生活方式"], joined: false, hotTopics: ["居家训练", "蛋白粉推荐", "跑步计划"], level: 4, weeklyActive: 1100, hot: 11200 },
];

// ========== 商品数据库 ==========
export const PRODUCTS_DB: Product[] = [
  { id: "prod_1", name: "富士 X100VI", brand: "FUJIFILM", price: 11390, oldPrice: 12500, discount: 9, image: "https://picsum.photos/id/20/500/500", rating: 4.9, sales: 324, hot: 12800, grassCount: 28, category: "camera", tags: ["摄影", "数码好物", "摄影后期"], specs: ["4020万像素", "胶片模拟", "机身防抖"], inCart: false, grassList: [], description: "街拍神器，胶片模拟直出即成片", recommendationScore: 0 },
  { id: "prod_2", name: "山田照明 Z80", brand: "YAMADA", price: 899, oldPrice: 1099, discount: 18, image: "https://picsum.photos/id/11/500/500", rating: 4.8, sales: 567, hot: 4600, grassCount: 12, category: "life", tags: ["桌搭", "生活方式", "宿舍好物"], specs: ["LED护眼", "色温调节", "桌面夹式"], inCart: false, grassList: [], description: "LED护眼台灯，桌面光影美学", recommendationScore: 0 },
  { id: "prod_3", name: "Keychron K3 Pro", brand: "Keychron", price: 468, oldPrice: 599, discount: 22, image: "https://picsum.photos/id/0/500/500", rating: 4.7, sales: 982, hot: 7900, grassCount: 19, category: "digital", tags: ["数码好物", "桌搭", "效率工具"], specs: ["矮轴设计", "蓝牙5.1", "RGB背光"], inCart: false, grassList: [], description: "矮轴蓝牙键盘，桌搭必备", recommendationScore: 0 },
  { id: "prod_4", name: "Traveler's 标准款", brand: "TN", price: 328, oldPrice: 398, discount: 17, image: "https://picsum.photos/id/30/500/500", rating: 4.9, sales: 450, hot: 3200, grassCount: 8, category: "stationery", tags: ["复古手账", "文具"], specs: ["真皮封面", "可替换内芯", "护照尺寸"], inCart: false, grassList: [], description: "经典旅行手账，记录每一程", recommendationScore: 0 },
  { id: "prod_5", name: "索尼 WH-1000XM5", brand: "SONY", price: 1999, oldPrice: 2499, discount: 20, image: "https://picsum.photos/id/96/500/500", rating: 4.95, sales: 2230, hot: 21500, grassCount: 46, category: "audio", tags: ["数码好物", "耳机发烧"], specs: ["主动降噪", "30h续航", "LDAC解码"], inCart: false, grassList: [], description: "旗舰降噪耳机，沉浸式体验", recommendationScore: 0 },
  { id: "prod_6", name: "大疆 Osmo Action 4", brand: "DJI", price: 2598, oldPrice: 2999, discount: 13, image: "https://picsum.photos/id/91/500/500", rating: 4.9, sales: 890, hot: 9820, grassCount: 23, category: "camera", tags: ["摄影", "露营", "数码好物"], specs: ["4K/120fps", "防抖3.0", "防水10m"], inCart: false, grassList: [], description: "运动相机旗舰，记录冒险时刻", recommendationScore: 0 },
  { id: "prod_7", name: "Herman Miller Embody", brand: "赫曼米勒", price: 12800, oldPrice: 15800, discount: 19, image: "https://picsum.photos/id/22/500/500", rating: 4.98, sales: 210, hot: 4500, grassCount: 15, category: "life", tags: ["桌搭", "效率工具", "生活方式"], specs: ["人体工学", "12年质保", "脊柱支撑"], inCart: false, grassList: [], description: "人体工学椅天花板，久坐无忧", recommendationScore: 0 },
  { id: "prod_8", name: "B&O Beoplay EX", brand: "Bang & Olufsen", price: 2998, oldPrice: 3998, discount: 25, image: "https://picsum.photos/id/97/500/500", rating: 4.85, sales: 340, hot: 5600, grassCount: 21, category: "audio", tags: ["数码好物", "耳机发烧"], specs: ["ANC降噪", "铝制外壳", "6h续航"], inCart: false, grassList: [], description: "北欧奢华降噪，设计感拉满", recommendationScore: 0 },
  { id: "prod_9", name: "Midori 黄铜笔", brand: "MIDORI", price: 198, oldPrice: 258, discount: 23, image: "https://picsum.photos/id/35/500/500", rating: 4.8, sales: 1200, hot: 3800, grassCount: 16, category: "stationery", tags: ["复古手账", "文具", "手作"], specs: ["黄铜材质", "越用越有味", "0.5mm"], inCart: false, grassList: [], description: "黄铜质感，岁月包浆之美", recommendationScore: 0 },
  { id: "prod_10", name: "Hario V60 02", brand: "HARIO", price: 68, oldPrice: 88, discount: 23, image: "https://picsum.photos/id/49/500/500", rating: 4.9, sales: 3200, hot: 5800, grassCount: 32, category: "life", tags: ["咖啡", "生活方式"], specs: ["陶瓷材质", "螺旋沟槽", "02大容量"], inCart: false, grassList: [], description: "手冲入门神器，咖啡爱好者首选", recommendationScore: 0 },
  { id: "prod_11", name: "明基 ScreenBar", brand: "BenQ", price: 699, oldPrice: 899, discount: 22, image: "https://picsum.photos/id/15/500/500", rating: 4.85, sales: 1800, hot: 9200, grassCount: 34, category: "digital", tags: ["桌搭", "数码好物", "宿舍好物"], specs: ["屏幕挂灯", "自动调光", "无屏幕反光"], inCart: false, grassList: [], description: "屏幕挂灯旗舰，桌面氛围感", recommendationScore: 0 },
  { id: "prod_12", name: "LAMY Safari", brand: "LAMY", price: 168, oldPrice: 218, discount: 23, image: "https://picsum.photos/id/37/500/500", rating: 4.7, sales: 2800, hot: 6500, grassCount: 22, category: "stationery", tags: ["文具", "复古手账", "效率工具"], specs: ["ABS笔身", "人体工学握持", "EF/F/M尖"], inCart: false, grassList: [], description: "经典设计钢笔，书写愉悦感", recommendationScore: 0 },
];

// 关联种草笔记
const NOTE_POOL: GrassNote[] = [
  { id: "n1", title: "富士直出胶片感封神", cover: "https://picsum.photos/id/20/200/200", author: "林一", productId: "prod_1", excerpt: "Classic Neg.色彩浓郁，街拍直出即成片" },
  { id: "n2", title: "山田照明台灯｜护眼神器", cover: "https://picsum.photos/id/11/200/200", author: "家居美学", productId: "prod_2", excerpt: "光线柔和不刺眼，深夜码字必备" },
  { id: "n3", title: "矮轴键盘码农生产力", cover: "https://picsum.photos/id/0/200/200", author: "GeekBoy", productId: "prod_3", excerpt: "打字手感顺滑，蓝牙切换丝滑" },
  { id: "n4", title: "手账鹅必入旅行者笔记本", cover: "https://picsum.photos/id/30/200/200", author: "小鹿", productId: "prod_4", excerpt: "越用越有味道，随身记录灵感" },
  { id: "n5", title: "XM5降噪王者通勤必备", cover: "https://picsum.photos/id/96/200/200", author: "音频控", productId: "prod_5", excerpt: "地铁上秒变安静空间，音质顶级" },
  { id: "n6", title: "Action4 运动Vlog神器", cover: "https://picsum.photos/id/91/200/200", author: "极限玩家", productId: "prod_6", excerpt: "防抖效果炸裂，水下也能拍" },
  { id: "n7", title: "顶级人体工学椅｜腰背重生", cover: "https://picsum.photos/id/22/200/200", author: "设计癖", productId: "prod_7", excerpt: "坐一天腰不酸，投资健康最值" },
  { id: "n8", title: "北欧音质旗舰｜B&O", cover: "https://picsum.photos/id/97/200/200", author: "发烧友", productId: "prod_8", excerpt: "颜值与音质并存，通勤体面之选" },
  { id: "n9", title: "黄铜笔的岁月质感", cover: "https://picsum.photos/id/35/200/200", author: "文具控", productId: "prod_9", excerpt: "用久了的铜绿色太美了" },
  { id: "n10", title: "V60手冲入门首选", cover: "https://picsum.photos/id/49/200/200", author: "咖啡旅人", productId: "prod_10", excerpt: "新手也能冲出好咖啡" },
  { id: "n11", title: "屏幕挂灯桌搭必备", cover: "https://picsum.photos/id/15/200/200", author: "桌搭研究所", productId: "prod_11", excerpt: "不反光不占空间，桌面立刻高级" },
  { id: "n12", title: "LAMY Safari入坑钢笔首选", cover: "https://picsum.photos/id/37/200/200", author: "墨水笔记", productId: "prod_12", excerpt: "配色好看，写字顺滑不刮纸" },
];

PRODUCTS_DB.forEach((p) => {
  p.grassList = NOTE_POOL.filter((n) => n.productId === p.id);
});

// ========== 评论模板 ==========
const COMMENT_TEMPLATES: Comment[] = [
  { id: "c1", postId: "post_1", author: "桌搭控", avatar: "https://picsum.photos/id/72/40/40", content: "磁吸理线器也太好用了吧！求链接", createdAt: new Date(Date.now() - 1800000).toISOString(), likes: 12, replies: [
    { id: "c1_r1", postId: "post_1", author: "阿卓", avatar: "https://picsum.photos/id/64/40/40", content: "评论区置顶了链接～", createdAt: new Date(Date.now() - 900000).toISOString(), likes: 5, replies: [] },
  ]},
  { id: "c2", postId: "post_2", author: "手账少女", avatar: "https://picsum.photos/id/73/40/40", content: "余白日志真的绝了，每日一页好治愈", createdAt: new Date(Date.now() - 3600000).toISOString(), likes: 8, replies: [] },
  { id: "c3", postId: "post_6", author: "胶片党", avatar: "https://picsum.photos/id/74/40/40", content: "Classic Neg.真的封神，直出色彩太绝", createdAt: new Date(Date.now() - 7200000).toISOString(), likes: 23, replies: [
    { id: "c3_r1", postId: "post_6", author: "光影猎人", avatar: "https://picsum.photos/id/69/40/40", content: "对！街拍直接出片不用后期", createdAt: new Date(Date.now() - 5400000).toISOString(), likes: 9, replies: [] },
  ]},
  { id: "c4", postId: "post_8", author: "通勤族", avatar: "https://picsum.photos/id/75/40/40", content: "XM5通勤绝配，降噪效果太强了", createdAt: new Date(Date.now() - 14400000).toISOString(), likes: 15, replies: [] },
];

// ========== 初始内容库 ==========
export const INITIAL_FEED: FeedItem[] = [
  {
    id: "post_1", author: "阿卓", avatar: "https://picsum.photos/id/64/80/80",
    title: "宿舍桌面无线化｜磁吸理线终极方案",
    body: "用了显示器增高架，桌面只留一根线，整洁高效。磁吸理线器+增高架+无线充电，宿舍桌面从此告别凌乱。预算不到500块，宿舍就能拥有极简桌面。",
    cover: "https://picsum.photos/id/1/600/400",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    circle: { id: "circ_1", name: "桌面美学" },
    tags: ["桌搭", "宿舍好物", "数码好物"],
    stats: { likes: 142, saves: 37, comments: 12, views: 2800 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[1], PRODUCTS_DB[2]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: COMMENT_TEMPLATES.filter((c) => c.postId === "post_1"),
    isUserGenerated: false,
  },
  {
    id: "post_2", author: "苏打", avatar: "https://picsum.photos/id/65/80/80",
    title: "midori 余白日志｜一日一页记录四季",
    body: "钢笔+水彩，每日拼贴治愈时刻。余白日志的留白设计，让每一天都有呼吸感。搭配Midori黄铜笔，书写体验满分。",
    cover: "https://picsum.photos/id/2/600/400",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    circle: { id: "circ_2", name: "复古手账" },
    tags: ["复古手账", "文具"],
    stats: { likes: 89, saves: 45, comments: 9, views: 1560 },
    viewer: { liked: true, saved: false, wanted: false },
    products: [PRODUCTS_DB[3]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: COMMENT_TEMPLATES.filter((c) => c.postId === "post_2"),
    isUserGenerated: false,
  },
  {
    id: "post_3", author: "麦麦", avatar: "https://picsum.photos/id/66/80/80",
    title: "宋制汉服搭配早八课",
    body: "宝蓝色长褙子+百迭裙，日常可穿。上课也能美美的，宋制真的很日常。出街回头率200%！",
    cover: "https://picsum.photos/id/3/600/400",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    circle: { id: "circ_4", name: "汉服日常" },
    tags: ["汉服", "穿搭"],
    stats: { likes: 231, saves: 89, comments: 24, views: 4500 },
    viewer: { liked: false, saved: true, wanted: false },
    products: [],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_4", author: "数码君", avatar: "https://picsum.photos/id/67/80/80",
    title: "Keychron K3 Pro 矮轴体验｜码字神器",
    body: "轻薄便携，手感顺滑，完美搭配iPad。矮轴设计的终极选择。蓝牙5.1连接稳定，多设备切换丝滑。",
    cover: "https://picsum.photos/id/4/600/400",
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    circle: { id: "circ_3", name: "数码好物" },
    tags: ["数码好物", "桌搭", "效率工具"],
    stats: { likes: 312, saves: 78, comments: 34, views: 6200 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[2]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_5", author: "咖啡旅人", avatar: "https://picsum.photos/id/68/80/80",
    title: "手冲咖啡三段式进阶｜层次感拉满",
    body: "V60 水温92度，闷蒸30秒，层次感拉满。从入门到进阶的完整指南，新手也能冲出好咖啡。",
    cover: "https://picsum.photos/id/5/600/400",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    circle: { id: "circ_5", name: "咖啡基因库" },
    tags: ["咖啡", "生活方式"],
    stats: { likes: 203, saves: 54, comments: 18, views: 3800 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[9]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_6", author: "光影猎人", avatar: "https://picsum.photos/id/69/80/80",
    title: "X100VI 胶片模拟直出｜街拍神器",
    body: "Classic Neg.模拟色彩浓郁，街拍直出即成片。复古胶片感的终极数码方案，一机走天下。",
    cover: "https://picsum.photos/id/6/600/400",
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    circle: { id: "circ_6", name: "灵感摄影局" },
    tags: ["摄影", "数码好物", "摄影后期"],
    stats: { likes: 456, saves: 123, comments: 45, views: 8900 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[0]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: COMMENT_TEMPLATES.filter((c) => c.postId === "post_6"),
    isUserGenerated: false,
  },
  {
    id: "post_7", author: "山野客", avatar: "https://picsum.photos/id/70/80/80",
    title: "单人露营装备清单｜极简出门",
    body: "帐篷+睡袋+炉头，总重不到5kg，说走就走。轻量化的极致追求，大自然就是最好的办公室。",
    cover: "https://picsum.photos/id/7/600/400",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    circle: { id: "circ_7", name: "露营户外" },
    tags: ["露营", "生活方式", "极简主义"],
    stats: { likes: 178, saves: 92, comments: 22, views: 3400 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_8", author: "降噪达人", avatar: "https://picsum.photos/id/71/80/80",
    title: "XM5 vs AirPods Max 降噪实测",
    body: "通勤+图书馆+咖啡厅三大场景深度对比，谁才是降噪之王？结论可能让你意外。",
    cover: "https://picsum.photos/id/8/600/400",
    createdAt: new Date(Date.now() - 54000000).toISOString(),
    circle: { id: "circ_3", name: "数码好物" },
    tags: ["数码好物", "耳机发烧"],
    stats: { likes: 534, saves: 156, comments: 67, views: 12000 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[4]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: COMMENT_TEMPLATES.filter((c) => c.postId === "post_8"),
    isUserGenerated: false,
  },
  {
    id: "post_9", author: "设计癖", avatar: "https://picsum.photos/id/76/80/80",
    title: "人体工学椅选购指南｜腰背重生",
    body: "坐了3年赫曼米勒Embody，腰不酸背不痛。从千元到万元，5把椅子深度横评。",
    cover: "https://picsum.photos/id/22/600/400",
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    circle: { id: "circ_1", name: "桌面美学" },
    tags: ["桌搭", "效率工具", "生活方式"],
    stats: { likes: 389, saves: 145, comments: 56, views: 9200 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[6]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_10", author: "桌搭研究所", avatar: "https://picsum.photos/id/77/80/80",
    title: "明基ScreenBar挂灯｜桌面氛围感拉满",
    body: "不反光不占空间，自动调光太智能了。桌面立刻从工位变工作室，氛围感直接拉满。",
    cover: "https://picsum.photos/id/15/600/400",
    createdAt: new Date(Date.now() - 28800000).toISOString(),
    circle: { id: "circ_1", name: "桌面美学" },
    tags: ["桌搭", "数码好物", "宿舍好物"],
    stats: { likes: 267, saves: 98, comments: 31, views: 5600 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[10]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_11", author: "墨水笔记", avatar: "https://picsum.photos/id/78/80/80",
    title: "LAMY Safari 入坑钢笔首选｜写字的快乐",
    body: "ABS笔身轻巧耐用，人体工学握持设计，写字不累手。EF尖日文纸不洇墨，入门钢笔性价比之王。",
    cover: "https://picsum.photos/id/37/600/400",
    createdAt: new Date(Date.now() - 64800000).toISOString(),
    circle: { id: "circ_2", name: "复古手账" },
    tags: ["文具", "复古手账", "效率工具"],
    stats: { likes: 156, saves: 62, comments: 19, views: 3200 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [PRODUCTS_DB[11]],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
  {
    id: "post_12", author: "极简生活家", avatar: "https://picsum.photos/id/79/80/80",
    title: "极简主义者的一周穿搭｜7套look",
    body: "胶囊衣橱理念，7件单品搭出7天不重样。少即是多，穿搭也能极简。配色法则分享给你。",
    cover: "https://picsum.photos/id/80/600/400",
    createdAt: new Date(Date.now() - 180000000).toISOString(),
    circle: { id: "circ_8", name: "时尚实验室" },
    tags: ["穿搭", "极简主义"],
    stats: { likes: 423, saves: 189, comments: 42, views: 8500 },
    viewer: { liked: false, saved: false, wanted: false },
    products: [],
    recommendationScore: 0, recommendReason: "", scoreBreakdown: { interestMatch: 0, engagement: 0, freshness: 0, collaborative: 0 },
    comments: [],
    isUserGenerated: false,
  },
];

// 动态内容库（会随用户发布而增加）
export let FEED_DB: FeedItem[] = [...INITIAL_FEED];

// ========== 用户发布内容管理函数 ==========

/**
 * 添加用户发布的帖子到 feed
 */
export function addUserPostToFeed(
  post: UserPost,
  userProfile: UserProfile
): FeedItem {
  const newFeedItem: FeedItem = {
    id: `user_post_${post.id}`,
    author: post.user_name,
    avatar: post.user_avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
    title: post.title,
    body: post.content,
    cover: post.images.length > 0 ? `http://localhost:8000${post.images[0]}` : "https://picsum.photos/id/20/600/400",
    createdAt: post.created_at,
    circle: { id: "user_circle", name: post.category || "种草社区" },
    tags: post.tags,
    stats: {
      likes: post.likes || 0,
      saves: 0,
      comments: post.comments_count || 0,
      views: post.views || 0,
    },
    viewer: { liked: false, saved: false, wanted: false },
    products: [],
    recommendationScore: 0.7,
    recommendReason: "你刚刚发布的笔记",
    scoreBreakdown: { interestMatch: 0.7, engagement: 0.5, freshness: 0.9, collaborative: 0.3 },
    comments: [],
    isUserGenerated: true,
  };
  
  // 添加到 feed 开头
  FEED_DB.unshift(newFeedItem);
  return newFeedItem;
}

/**
 * 从 localStorage 加载用户发布的帖子
 */
export function loadUserPostsFromStorage(): UserPost[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem("user_posts");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * 保存用户发布的帖子到 localStorage
 */
export function saveUserPostToStorage(post: UserPost): void {
  if (typeof window === "undefined") return;
  const existing = loadUserPostsFromStorage();
  existing.unshift(post);
  localStorage.setItem("user_posts", JSON.stringify(existing));
}

/**
 * 获取完整的 feed（包括用户发布的内容）
 */
export function getFullFeed(userProfile: UserProfile): FeedItem[] {
  const userPosts = loadUserPostsFromStorage();
  const userFeedItems: FeedItem[] = userPosts.map(post => addUserPostToFeed(post, userProfile));
  
  // 合并并去重
  const allItems = [...userFeedItems, ...FEED_DB];
  const uniqueMap = new Map();
  allItems.forEach(item => {
    if (!uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item);
    }
  });
  
  return Array.from(uniqueMap.values());
}

// ========== 消息 ==========
export const MESSAGES_DB: Message[] = [
  { id: "m1", title: "新粉丝", content: "光影猎人 关注了你", icon: "fas fa-user-plus", time: "3分钟前", read: false, type: "social" },
  { id: "m2", title: "评论回复", content: "阿卓 回复了你的评论：谢谢推荐！", icon: "fas fa-comment", time: "1小时前", read: false, type: "social" },
  { id: "m3", title: "种草提醒", content: "你收藏的 Keychron K3 Pro 降价了", icon: "fas fa-tag", time: "2小时前", read: false, type: "commerce" },
  { id: "m4", title: "圈层动态", content: "桌面美学 有3篇新内容", icon: "fas fa-users", time: "5小时前", read: true, type: "social" },
  { id: "m5", title: "成就解锁", content: "恭喜获得「灵感猎手」成就！", icon: "fas fa-trophy", time: "1天前", read: true, type: "system" },
  { id: "m6", title: "算法报告", content: "你的兴趣画像已更新，新增1个兴趣标签", icon: "fas fa-chart", time: "2天前", read: true, type: "system" },
];

// ==================== 导出数据库（供搜索使用） ====================
export { FEED_DB, PRODUCTS_DB, CIRCLES_DB };