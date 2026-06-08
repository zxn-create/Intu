import { NextResponse } from "next/server";
import { FEED_DB, PRODUCTS_DB, CIRCLES_DB, type UserProfile } from "@/lib/data";
import { refreshFeedScores, rankProductsForUser as rankProducts } from "@/lib/recommendation";

const MOCK_USER: UserProfile = {
  id: "u001",
  name: "灵感探索者",
  avatar: "https://picsum.photos/seed/avatar1/200/200",
  bio: "兴趣驱动 · 灵感共振",
  interests: ["摄影", "数码好物"],
  profile: { 摄影: 0.85, 美食: 0.6, 旅行: 0.75, 科技: 0.5, 时尚: 0.3, 音乐: 0.4 },
  stats: { posts: 0, likes: 0, followers: 0, following: 0 },
  checkedToday: false,
  lastCheckin: null,
  checkinStreak: 5,
  totalCheckins: 28,
  achievements: [],
  interestHistory: [],
  diversityScore: 0.65,
};

export async function GET() {
  try {
    const rankedFeed = refreshFeedScores(FEED_DB, MOCK_USER);
    const rankedProducts = rankProducts(PRODUCTS_DB, MOCK_USER);

    return NextResponse.json({
      success: true,
      data: {
        user: MOCK_USER,
        feed: rankedFeed.slice(0, 10),
        products: rankedProducts.slice(0, 8),
        circles: CIRCLES_DB.slice(0, 6),
        algorithm: {
          name: "InterestResonance v1.0",
          components: [
            { name: "兴趣匹配度", weight: 0.5, desc: "用户兴趣标签 × 内容标签 余弦相似度" },
            { name: "互动热度", weight: 0.25, desc: "点赞/收藏/评论归一化加权" },
            { name: "时间新鲜度", weight: 0.15, desc: "指数衰减函数 exp(-λ·Δt)" },
            { name: "协同过滤增量", weight: 0.1, desc: "基于隐式反馈的用户相似度增强" },
          ],
        },
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "推荐引擎计算失败" },
      { status: 500 }
    );
  }
}
