// src/services/api.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface InterestWeights {
  [key: string]: number;
}

export interface Recommendation {
  item_id: string;
  title: string;
  tags: string[];
  reason: string;
  recommendation_score: number;
}

export interface EvolutionPoint {
  date: string;
  weights: InterestWeights;
  dominant_interest: string;
  entropy: string;
}

// 兴趣预测 API
export async function predictInterest(
  userId: string, 
  behaviorSeq: Array<{ tag: string; action: string; duration?: number }>
) {
  const response = await fetch(`${API_BASE_URL}/api/interest/predict`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "X-User-ID": userId,
    },
    body: JSON.stringify({ 
      user_id: userId, 
      behavior_seq: behaviorSeq,
      timestamp: Date.now()
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Prediction API error: ${response.status}`);
  }
  
  return response.json();
}

// 兴趣演化 API
export async function getInterestEvolution(userId: string, days: number = 30) {
  const response = await fetch(`${API_BASE_URL}/api/interest/evolution/${userId}?days=${days}`);
  
  if (!response.ok) {
    throw new Error(`Evolution API error: ${response.status}`);
  }
  
  return response.json();
}

// 实时交互 API
export async function recordInteraction(userId: string, behavior: {
  action: string;
  tag: string;
  delta?: number;
  duration?: number;
}) {
  const response = await fetch(`${API_BASE_URL}/api/interaction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, behavior }),
  });
  
  return response.ok;
}

// 健康检查 API
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

// 获取推荐内容 API
export async function getRecommendations(userId: string, limit: number = 10) {
  const response = await fetch(`${API_BASE_URL}/api/recommendations/${userId}?limit=${limit}`);
  
  if (!response.ok) {
    throw new Error(`Recommendations API error: ${response.status}`);
  }
  
  return response.json();
}

// 冷启动推荐 API (MAML)
export async function getColdStartRecommendations(userId: string, domain?: string) {
  const url = domain 
    ? `${API_BASE_URL}/api/coldstart/${userId}?domain=${domain}`
    : `${API_BASE_URL}/api/coldstart/${userId}`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Cold start API error: ${response.status}`);
  }
  
  return response.json();
}