import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, behavior_seq } = body;
    
    console.log(`[Mock API] 收到预测请求: user_id=${user_id}`);
    
    // 模拟兴趣权重
    const interest_weights = {
      "数码": 0.42 + Math.random() * 0.1,
      "美妆": 0.28 + Math.random() * 0.1,
      "家居": 0.12 + Math.random() * 0.05,
      "穿搭": 0.10 + Math.random() * 0.05,
      "美食": 0.08 + Math.random() * 0.05
    };
    
    // 归一化
    const total = Object.values(interest_weights).reduce((a, b) => a + b, 0);
    Object.keys(interest_weights).forEach(key => {
      interest_weights[key] = parseFloat((interest_weights[key] / total).toFixed(3));
    });
    
    // 模拟注意力权重
    const attention_weights = Array.from({ length: 12 }, () => 0.3 + Math.random() * 0.5);
    
    // 模拟推荐结果
    const recommendations = [
      {
        item_id: "1",
        title: "iPhone 15 Pro 深度测评",
        tags: ["数码", "手机"],
        reason: "根据你对数码内容的兴趣推荐",
        recommendation_score: 0.89
      },
      {
        item_id: "2",
        title: "秋冬美妆新品合集",
        tags: ["美妆", "护肤"],
        reason: "美妆类内容与你高度匹配",
        recommendation_score: 0.85
      },
      {
        item_id: "3",
        title: "极简家居好物分享",
        tags: ["家居", "生活"],
        reason: "家居内容与你的兴趣相关",
        recommendation_score: 0.78
      }
    ];
    
    return NextResponse.json({
      interest_weights,
      attention_weights,
      recommendations,
      timestamp: Date.now()
    });
    
  } catch (error) {
    console.error("[API] 预测接口错误:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}