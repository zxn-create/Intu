"""
兴趣演化算法模块
用于个性化推荐和内容分析
"""

from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import math
import random

class InterestEvolution:
    """兴趣演化算法核心类"""
    
    def __init__(self):
        # 预定义兴趣标签
        self.interest_tags = [
            "美妆", "护肤", "穿搭", "鞋包", "配饰",
            "美食", "探店", "烹饪", "烘焙", "饮品",
            "旅行", "酒店", "攻略", "摄影", "户外",
            "数码", "手机", "电脑", "相机", "智能家居",
            "家居", "装修", "收纳", "绿植", "DIY",
            "母婴", "育儿", "早教", "亲子", "儿童",
            "宠物", "猫咪", "狗狗", "萌宠", "宠物用品",
            "健身", "瑜伽", "跑步", "减脂", "增肌",
            "学习", "读书", "考研", "留学", "职场",
            "科技", "AI", "编程", "设计", "创业"
        ]
        
        # 模拟用户行为数据库
        self.user_behavior_db = {}
        self.user_interest_db = {}
        
    def predict_interest(self, user_id: str, behavior_seq: List[Dict]) -> Dict[str, Any]:
        """
        预测用户兴趣权重
        
        Args:
            user_id: 用户ID
            behavior_seq: 行为序列 [{"tag": "美妆", "action": "like", "duration": 10}, ...]
        
        Returns:
            兴趣权重和推荐结果
        """
        # 初始化兴趣权重
        weights = {tag: 0.0 for tag in self.interest_tags}
        
        # 行为权重映射
        action_weights = {
            "view": 1.0,
            "like": 3.0,
            "comment": 5.0,
            "share": 8.0,
            "favorite": 6.0,
            "click": 2.0,
            "purchase": 10.0,
            "duration": 0.5  # 每秒权重
        }
        
        # 时间衰减因子（越近的行为权重越高）
        for i, behavior in enumerate(behavior_seq):
            tag = behavior.get("tag", "")
            action = behavior.get("action", "view")
            duration = behavior.get("duration", 0)
            
            if not tag or tag not in weights:
                continue
            
            # 基础权重
            base_weight = action_weights.get(action, 1.0)
            
            # 时长加成
            duration_weight = duration * action_weights["duration"]
            
            # 时间衰减（指数衰减）
            time_decay = math.exp(-i * 0.1)  # 越新的行为权重越高
            
            # 总权重
            total_weight = (base_weight + duration_weight) * time_decay
            
            weights[tag] += total_weight
        
        # 归一化
        max_weight = max(weights.values()) if weights.values() else 1
        if max_weight > 0:
            weights = {k: v / max_weight * 100 for k, v in weights.items()}
        
        # 获取Top 5兴趣
        top_interests = sorted(weights.items(), key=lambda x: x[1], reverse=True)[:5]
        
        # 生成推荐内容
        recommendations = self._generate_recommendations(top_interests)
        
        # 保存到数据库
        self.user_interest_db[user_id] = {
            "weights": weights,
            "top_interests": top_interests,
            "updated_at": datetime.now().isoformat()
        }
        
        return {
            "success": True,
            "user_id": user_id,
            "interest_weights": {k: round(v, 2) for k, v in weights.items() if v > 0},
            "top_interests": [(k, round(v, 2)) for k, v in top_interests],
            "recommendations": recommendations,
            "analysis": {
                "total_behaviors": len(behavior_seq),
                "interest_diversity": self._calculate_diversity(weights),
                "engagement_score": self._calculate_engagement(behavior_seq)
            }
        }
    
    def _generate_recommendations(self, top_interests: List[tuple]) -> List[Dict]:
        """基于兴趣生成推荐内容"""
        recommendations = []
        
        for tag, weight in top_interests[:3]:
            # 模拟推荐内容
            recommendations.append({
                "tag": tag,
                "confidence": round(weight / 100, 2),
                "suggested_content": f"热门{tag}内容推荐",
                "sample_posts": [
                    f"【种草】{tag}好物分享",
                    f"【测评】{tag}红黑榜",
                    f"【攻略】{tag}必看指南"
                ]
            })
        
        return recommendations
    
    def _calculate_diversity(self, weights: Dict[str, float]) -> float:
        """计算兴趣多样性（熵）"""
        values = [v for v in weights.values() if v > 0]
        if not values:
            return 0.0
        
        total = sum(values)
        probs = [v / total for v in values]
        entropy = -sum(p * math.log(p) for p in probs if p > 0)
        
        # 归一化到0-100
        max_entropy = math.log(len(values)) if len(values) > 1 else 1
        diversity = (entropy / max_entropy * 100) if max_entropy > 0 else 0
        
        return round(diversity, 2)
    
    def _calculate_engagement(self, behavior_seq: List[Dict]) -> float:
        """计算用户参与度分数"""
        if not behavior_seq:
            return 0.0
        
        score = 0
        for behavior in behavior_seq:
            action = behavior.get("action", "view")
            if action == "like":
                score += 5
            elif action == "comment":
                score += 10
            elif action == "share":
                score += 15
            elif action == "favorite":
                score += 8
            else:
                score += 1
        
        # 归一化
        avg_score = score / len(behavior_seq)
        return min(100, avg_score)
    
    def get_evolution(self, user_id: str, days: int = 30) -> Dict[str, Any]:
        """
        获取兴趣演化历史
        
        Args:
            user_id: 用户ID
            days: 天数范围
        
        Returns:
            兴趣演化数据
        """
        # 模拟生成演化数据
        evolution_data = []
        
        # 生成过去days天的数据
        for i in range(days, 0, -1):
            date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
            
            # 模拟兴趣权重变化（正弦波 + 随机）
            weights = {}
            for tag in ["美妆", "穿搭", "美食", "数码", "旅行"]:
                base = random.uniform(20, 80)
                trend = math.sin(i / 7 * math.pi) * 15  # 周期性变化
                noise = random.uniform(-10, 10)
                weight = max(0, min(100, base + trend + noise))
                weights[tag] = round(weight, 2)
            
            evolution_data.append({
                "date": date,
                "weights": weights,
                "dominant": max(weights, key=weights.get)
            })
        
        # 计算趋势
        current = evolution_data[-1]["weights"] if evolution_data else {}
        previous = evolution_data[0]["weights"] if evolution_data else {}
        
        trends = {}
        for tag in current:
            change = current.get(tag, 0) - previous.get(tag, 0)
            trends[tag] = {
                "change": round(change, 2),
                "trend": "上升" if change > 5 else "下降" if change < -5 else "稳定",
                "percentage": round(abs(change) / max(previous.get(tag, 1), 1) * 100, 2)
            }
        
        return {
            "success": True,
            "user_id": user_id,
            "days": days,
            "evolution": evolution_data,
            "trends": trends,
            "insights": self._generate_insights(trends)
        }
    
    def _generate_insights(self, trends: Dict) -> List[str]:
        """生成兴趣洞察"""
        insights = []
        
        # 找出增长最快的兴趣
        growing = [(tag, data) for tag, data in trends.items() if data["trend"] == "上升"]
        if growing:
            growing.sort(key=lambda x: x[1]["change"], reverse=True)
            insights.append(f"📈 你对{growing[0][0]}的兴趣增长最快 (+{growing[0][1]['change']:.1f}%)")
        
        # 找出下降的兴趣
        declining = [(tag, data) for tag, data in trends.items() if data["trend"] == "下降"]
        if declining:
            declining.sort(key=lambda x: x[1]["change"])
            insights.append(f"📉 你对{declining[0][0]}的兴趣有所下降 ({declining[0][1]['change']:.1f}%)")
        
        # 添加通用建议
        insights.append("💡 根据你的兴趣变化，我们优化了推荐算法")
        insights.append("🎯 试试浏览新话题，发现更多精彩内容")
        
        return insights
    
    def get_shap(self, item_id: int, score: float) -> Dict[str, Any]:
        """
        获取SHAP可解释性分析
        
        Args:
            item_id: 内容ID
            score: 推荐分数
        
        Returns:
            SHAP分析结果
        """
        # 模拟SHAP值
        shap_values = {
            "美妆": random.uniform(-0.3, 0.5),
            "穿搭": random.uniform(-0.2, 0.4),
            "美食": random.uniform(-0.1, 0.3),
            "数码": random.uniform(-0.4, 0.2),
            "旅行": random.uniform(-0.2, 0.4)
        }
        
        # 排序
        sorted_shap = sorted(shap_values.items(), key=lambda x: x[1], reverse=True)
        
        return {
            "success": True,
            "item_id": item_id,
            "score": score,
            "shap_values": shap_values,
            "top_contributors": [(k, round(v, 3)) for k, v in sorted_shap[:3]],
            "negative_contributors": [(k, round(v, 3)) for k, v in sorted_shap[-2:] if v < 0],
            "explanation": f"推荐分数 {score:.2f}，主要受{sorted_shap[0][0]}和{sorted_shap[1][0]}影响"
        }


# 单例实例
_algorithm_instance = InterestEvolution()

def predict_interest(user_id: str, behavior_seq: List[Dict]) -> Dict[str, Any]:
    """预测用户兴趣"""
    return _algorithm_instance.predict_interest(user_id, behavior_seq)

def get_evolution(user_id: str, days: int = 30) -> Dict[str, Any]:
    """获取兴趣演化"""
    return _algorithm_instance.get_evolution(user_id, days)

def get_shap(item_id: int, score: float) -> Dict[str, Any]:
    """获取SHAP分析"""
    return _algorithm_instance.get_shap(item_id, score)

def update_user_interest(user_id: str, tags: List[str], category: str) -> None:
    """更新用户兴趣（发布内容时调用）"""
    if user_id not in _algorithm_instance.user_behavior_db:
        _algorithm_instance.user_behavior_db[user_id] = []
    
    # 添加发布行为
    behavior = {
        "tag": category,
        "action": "publish",
        "duration": 0,
        "timestamp": datetime.now().isoformat()
    }
    _algorithm_instance.user_behavior_db[user_id].append(behavior)
    
    # 为每个标签添加浏览行为
    for tag in tags[:3]:
        behavior = {
            "tag": tag,
            "action": "publish",
            "duration": 0,
            "timestamp": datetime.now().isoformat()
        }
        _algorithm_instance.user_behavior_db[user_id].append(behavior)
    
    # 保留最近1000条行为
    if len(_algorithm_instance.user_behavior_db[user_id]) > 1000:
        _algorithm_instance.user_behavior_db[user_id] = _algorithm_instance.user_behavior_db[user_id][-1000:]