import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body as { userId?: string };

    // In production this would update a DB
    return NextResponse.json({
      success: true,
      data: {
        userId: userId || "u001",
        checkedIn: true,
        streak: Math.floor(Math.random() * 30) + 1,
        reward: "+5 兴趣能量",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "签到失败" },
      { status: 400 }
    );
  }
}
