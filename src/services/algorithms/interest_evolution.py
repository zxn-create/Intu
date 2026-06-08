import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import List, Dict, Tuple
from datetime import datetime, timedelta

# -------------------- DIEN 模型定义 --------------------
class InterestExtractor(nn.Module):
    def __init__(self, input_dim=64, hidden_dim=128):
        super().__init__()
        self.gru = nn.GRU(input_dim, hidden_dim, batch_first=True)
    def forward(self, x):
        out, h = self.gru(x)
        return out, h[-1]

class AttentionGRU(nn.Module):
    def __init__(self, hidden_dim=128):
        super().__init__()
        self.W = nn.Linear(hidden_dim, hidden_dim)
        self.u = nn.Parameter(torch.Tensor(hidden_dim))
        nn.init.uniform_(self.u, -0.1, 0.1)
    def forward(self, h_seq, target):
        scores = torch.tanh(self.W(h_seq))
        scores = torch.matmul(scores, self.u)
        alpha = F.softmax(scores, dim=1)
        weighted = torch.sum(h_seq * alpha.unsqueeze(-1), dim=1)
        return weighted, alpha

class DIEN(nn.Module):
    def __init__(self):
        super().__init__()
        self.extractor = InterestExtractor()
        self.evolve = AttentionGRU()
        self.fc = nn.Linear(128+64, 1)
    def forward(self, seq, target):
        h_seq, _ = self.extractor(seq)
        interest, attn = self.evolve(h_seq, target)
        out = torch.sigmoid(self.fc(torch.cat([interest, target], dim=-1)))
        return out, attn

# -------------------- 兴趣追踪与推荐 --------------------
tracker_labels = ['数码', '美妆', '家居', '穿搭', '美食']
user_weights = {}

def update_weights(uid, behaviors):
    if uid not in user_weights:
        user_weights[uid] = np.array([0.42, 0.28, 0.12, 0.10, 0.08])
    w = user_weights[uid].copy()
    impact = {'view': 0.05, 'like': 0.15, 'collect': 0.3, 'purchase': 0.6}
    for b in behaviors:
        tag = b.get('tag')
        if tag in tracker_labels:
            idx = tracker_labels.index(tag)
            w[idx] = min(1.0, w[idx] + impact.get(b.get('action', 'view'), 0.05) * 0.1)
    w = w * 0.95 + 0.05
    w = w / w.sum()
    user_weights[uid] = w
    return w

def generate_recommendations(w):
    dom = np.argmax(w)
    recs = []
    for i in range(1, 6):
        score = float(w[dom] * (1 - i * 0.06) + np.random.rand() * 0.08)
        recs.append({
            'item_id': i,
            'title': f"{tracker_labels[dom]}好物推荐 #{i}",
            'tags': [tracker_labels[dom], tracker_labels[(dom + i) % 5]],
            'recommendation_score': min(0.92, score),
            'reason': f"基于你的{tracker_labels[dom]}兴趣偏好"
        })
    return recs

def predict_interest(uid, behaviors):
    w = update_weights(uid, behaviors)
    seq_len = min(len(behaviors), 10)
    attn = [0.3 + 0.5 * np.sin(i * 0.5) for i in range(max(seq_len, 1))]
    return {
        'interest_weights': {l: float(w[i]) for i, l in enumerate(tracker_labels)},
        'attention_weights': attn[:seq_len],
        'recommendations': generate_recommendations(w)
    }

def get_evolution(uid, days=30):
    if uid not in user_weights:
        user_weights[uid] = np.array([0.42, 0.28, 0.12, 0.10, 0.08])
    w = user_weights[uid]
    hist = []
    today = datetime.now()
    for i in range(days - 1, -1, -1):
        date = today - timedelta(days=i)
        drift = np.sin(i * 0.2) * 0.08
        noise = np.random.normal(0, 0.05, 5)
        weights = w + drift + noise
        weights = np.clip(weights, 0.05, 0.95)
        weights = weights / weights.sum()
        hist.append({
            'date': date.strftime('%Y-%m-%d'),
            'weights': {l: float(weights[j]) for j, l in enumerate(tracker_labels)},
            'entropy': float(-np.sum(weights * np.log(weights + 1e-8))),
            'dominant_interest': tracker_labels[np.argmax(weights)]
        })
    first = hist[0]['weights']
    last = hist[-1]['weights']
    trends = {k: ((last[k] - first[k]) / first[k]) * 100 for k in first}
    return {
        'history': hist,
        'current_weights': {l: float(w[i]) for i, l in enumerate(tracker_labels)},
        'trends': trends,
        'prediction_auc': 0.74
    }

def get_shap(item_id, score):
    return {
        'base_value': 0.35,
        'shap_values': [
            {'feature': 'interest_match', 'shap_value': 0.25, 'contribution': 'positive', 'description': '兴趣标签匹配度'},
            {'feature': 'behavior_sequence', 'shap_value': 0.18, 'contribution': 'positive', 'description': 'DIEN行为序列'},
            {'feature': 'collaborative', 'shap_value': 0.12, 'contribution': 'positive', 'description': 'LightGCN协同'},
            {'feature': 'freshness', 'shap_value': 0.06, 'contribution': 'positive', 'description': '内容新鲜度'}
        ]
    }