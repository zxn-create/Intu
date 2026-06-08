import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      version: "1.0.0",
      name: "IntU 兴趣共振推荐引擎",
      methodology: {
        core: "基于用户兴趣画像向量的多因子加权排序",
        factors: [
          {
            name: "兴趣匹配度 (InterestMatch)",
            weight: 0.5,
            formula: "cosine_similarity(user_profile_vector, content_tag_vector)",
            innovation: "将用户兴趣建模为可演化的动态向量，每次交互都会微调权重",
          },
          {
            name: "互动热度 (EngagementScore)",
            weight: 0.25,
            formula: "normalize(likes*1.0 + saves*1.5 + comments*2.0)",
            innovation: "区分显式反馈强度，收藏权重高于点赞",
          },
          {
            name: "时间新鲜度 (TimeFreshness)",
            weight: 0.15,
            formula: "exp(-λ * hours_since_publish)",
            innovation: "指数衰减保证信息流时效性，λ可按内容类型调节",
          },
          {
            name: "协同过滤增量 (CollaborativeBoost)",
            weight: 0.1,
            formula: "Σ(similarity(user_i, user_j) * rating_j) / |N|",
            innovation: "基于隐式反馈构建用户相似度，无需显式评分",
          },
        ],
      },
    },
  });
}
