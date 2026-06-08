// src/services/algorithm.ts

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface InterestWeights {
  数码: number;
  美妆: number;
  家居: number;
  穿搭: number;
  美食: number;
}

export interface Recommendation {
  item_id: number;
  title: string;
  tags: string[];
  recommendation_score: number;
  reason: string;
}

export interface EvolutionPoint {
  date: string;
  weights: InterestWeights;
  entropy: number;
  dominant_interest: string;
}

export interface SHAPValue {
  feature: string;
  shap_value: number;
  contribution: 'positive' | 'negative' | 'neutral';
  description: string;
}

export interface SHAPExplanation {
  base_value: number;
  shap_values: SHAPValue[];
}

export async function fetchPrediction(
  userId: string,
  behaviors: Array<{ tag: string; action: string; duration: number }>
): Promise<{
  interest_weights: InterestWeights;
  attention_weights: number[];
  recommendations: Recommendation[];
}> {
  const response = await fetch(`${API_BASE}/api/interest/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, behavior_seq: behaviors }),
  });
  if (!response.ok) throw new Error(`Prediction failed: ${response.statusText}`);
  return response.json();
}

export async function fetchEvolution(
  userId: string,
  days: number = 30
): Promise<{
  history: EvolutionPoint[];
  current_weights: InterestWeights;
  trends: Record<string, number>;
  prediction_auc: number;
}> {
  const response = await fetch(`${API_BASE}/api/interest/evolution/${userId}?days=${days}`);
  if (!response.ok) throw new Error(`Fetch evolution failed: ${response.statusText}`);
  return response.json();
}

export async function fetchSHAP(
  userId: string,
  itemId: number,
  score: number
): Promise<SHAPExplanation> {
  const response = await fetch(`${API_BASE}/api/interest/shap/${userId}/${itemId}?score=${score}`);
  if (!response.ok) throw new Error(`SHAP explanation failed: ${response.statusText}`);
  return response.json();
}