# services/shap_explain.py
import shap
import numpy as np
import torch
from typing import List, Dict, Any, Tuple


class ShapRecommenderExplainer:
    """SHAP可解释推荐器"""
    
    def __init__(self, model, feature_names: List[str]):
        self.model = model
        self.feature_names = feature_names
        self.explainer = None
        
    def _predict_proba(self, X: np.ndarray) -> np.ndarray:
        """包装模型预测"""
        with torch.no_grad():
            X_tensor = torch.from_numpy(X).float()
            pred = self.model(X_tensor)
            return pred.numpy() if len(pred.shape) > 1 else pred.reshape(-1, 1)
    
    def fit_explainer(self, background_data: np.ndarray):
        """训练SHAP解释器"""
        self.explainer = shap.KernelExplainer(self._predict_proba, background_data)
    
    def explain_recommendation(self, instance: np.ndarray, top_k: int = 5) -> List[Dict[str, Any]]:
        """
        解释推荐结果
        
        Returns:
            [{'feature': '兴趣匹配度', 'value': 0.85, 'impact': 0.12, 'direction': 'positive'}, ...]
        """
        if self.explainer is None:
            raise ValueError("请先调用 fit_explainer 方法")
        
        shap_values = self.explainer.shap_values(instance, nsamples=100)
        
        explanations = []
        if isinstance(shap_values, list):
            shap_values = shap_values[0]
        
        shap_values = shap_values.flatten()
        
        # 按影响程度排序
        indices = np.argsort(np.abs(shap_values))[::-1][:top_k]
        
        for idx in indices:
            direction = "positive" if shap_values[idx] > 0 else "negative"
            explanations.append({
                'feature': self.feature_names[idx],
                'value': float(instance[idx]),
                'impact': float(abs(shap_values[idx])),
                'direction': direction,
                'shap_value': float(shap_values[idx])
            })
        
        return explanations


def generate_recommendation_reason(scores: Dict[str, float], 
                                   user_interests: List[str]) -> str:
    """
    生成可读的推荐理由
    
    Args:
        scores: 各维度得分 {'interest_match': 0.85, 'hot': 0.72, 'fresh': 0.63}
        user_interests: 用户兴趣标签
    
    Returns:
        推荐理由文本
    """
    reasons = []
    
    if scores.get('interest_match', 0) > 0.7:
        top_interest = user_interests[0] if user_interests else "你关注的"
        reasons.append(f"根据你对「{top_interest}」的兴趣推荐")
    
    if scores.get('hot', 0) > 0.8:
        reasons.append("当前热门内容")
    
    if scores.get('collaborative', 0) > 0.6:
        reasons.append("与你兴趣相似的用户也在看")
    
    if scores.get('fresh', 0) > 0.7:
        reasons.append("最新发布")
    
    if not reasons:
        return "精选优质内容推荐"
    
    return " · ".join(reasons[:2])