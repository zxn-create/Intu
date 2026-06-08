import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, tag, action } = body as {
      userId?: string;
      tag?: string;
      action?: "like" | "save" | "click";
    };

    if (!tag || !action) {
      return NextResponse.json(
        { success: false, error: "缺少 tag 或 action 参数" },
        { status: 400 }
      );
    }

    const delta = action === "like" ? 0.03 : action === "save" ? 0.04 : 0.01;

    return NextResponse.json({
      success: true,
      data: {
        userId: userId || "u001",
        tag,
        action,
        delta,
        message: `兴趣标签 [${tag}] 因 ${action} 行为上调 ${(delta * 100).toFixed(0)}%，图谱已更新`,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "请求解析失败" },
      { status: 400 }
    );
  }
}
