import { NextResponse } from "next/server";
import { CIRCLES_DB, type Circle } from "@/lib/data";

// 模拟数据库
let circlesData = [...CIRCLES_DB];

// 分类对应的图片映射
const categoryImages = {
  创意: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=300&fit=crop",
  生活: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=300&fit=crop",
  科技: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=300&fit=crop",
  户外: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=300&fit=crop",
  文化: "https://images.unsplash.com/photo-1528164344705-47542687000d?w=600&h=300&fit=crop",
  艺术: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=300&fit=crop",
  音乐: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=300&fit=crop",
};

// 标签到分类的映射
const tagToCategory: Record<string, string> = {
  "桌搭": "创意",
  "手账": "创意",
  "文具": "创意",
  "数码": "科技",
  "编程": "科技",
  "摄影": "艺术",
  "绘画": "艺术",
  "咖啡": "生活",
  "穿搭": "生活",
  "健身": "生活",
  "阅读": "文化",
  "音乐": "音乐",
  "露营": "户外",
  "骑行": "户外",
};

function getCategoryFromTags(tags: string[]): string {
  for (const tag of tags) {
    const category = tagToCategory[tag];
    if (category) return category;
    // 模糊匹配
    for (const [key, value] of Object.entries(tagToCategory)) {
      if (tag.includes(key) || key.includes(tag)) {
        return value;
      }
    }
  }
  return "生活"; // 默认分类
}

function getRandomImage(category: string): { cover: string; avatar: string } {
  const baseImage = categoryImages[category] || categoryImages["生活"];
  return {
    cover: baseImage,
    avatar: baseImage.replace("600&h=300", "100&h=100"),
  };
}

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: circlesData,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "获取圈子列表失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, tags, authorName, authorAvatar } = body;
    
    if (!name) {
      return NextResponse.json(
        { success: false, error: "圈子名称不能为空" },
        { status: 400 }
      );
    }

    const category = getCategoryFromTags(tags || []);
    const images = getRandomImage(category);

    const newCircle: Circle = {
      id: `circ_${Date.now()}`,
      name,
      description: description || "",
      memberCount: 1,
      hot: 100,
      joined: true,
      tags: tags || [],
      contentCount: 1, // 已经有一个欢迎帖子
      avatar: images.avatar,
      cover: images.cover,
      hotTopics: tags || [],
      level: 1,
      weeklyActive: 1,
    };

    circlesData = [newCircle, ...circlesData];

    // 返回圈子数据和用户信息，用于创建欢迎帖子
    return NextResponse.json({
      success: true,
      data: {
        circle: newCircle,
        authorName: authorName || "圈主大大",
        authorAvatar: authorAvatar || "https://picsum.photos/id/64/200/200",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "创建圈子失败" },
      { status: 500 }
    );
  }
}
