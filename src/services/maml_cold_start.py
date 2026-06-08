# services/maml_cold_start.py
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import List, Dict, Tuple
import copy

class MAMLRecommender(nn.Module):
    """MAML元学习推荐器 - 快速冷启动适配"""
    
    def __init__(self, feature_dim: int = 64, hidden_dim: int = 128, num_users: int = 10000):
        super().__init__()
        self.user_embedding = nn.Embedding(num_users, feature_dim)
        self.item_embedding = nn.Embedding(num_users, feature_dim)  # 复用
        self.predictor = nn.Sequential(
            nn.Linear(feature_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Linear(hidden_dim // 2, 1),
            nn.Sigmoid()
        )
        
    def forward(self, user_id: torch.Tensor, item_id: torch.Tensor) -> torch.Tensor:
        user_emb = self.user_embedding(user_id)
        item_emb = self.item_embedding(item_id)
        concat = torch.cat([user_emb, item_emb], dim=1)
        return self.predictor(concat).squeeze()


class MAMLTrainer:
    """MAML训练器"""
    
    def __init__(self, model: MAMLRecommender, inner_lr: float = 0.01, outer_lr: float = 0.001):
        self.model = model
        self.inner_lr = inner_lr
        self.outer_lr = outer_lr
        self.meta_optimizer = torch.optim.Adam(model.parameters(), lr=outer_lr)
        
    def inner_update(self, model: nn.Module, support_x: torch.Tensor, 
                     support_y: torch.Tensor, user_ids: torch.Tensor) -> nn.Module:
        """内层更新：快速适应用户"""
        cloned_model = copy.deepcopy(model)
        optimizer = torch.optim.SGD(cloned_model.parameters(), lr=self.inner_lr)
        
        for _ in range(5):  # 5次快速迭代
            pred = cloned_model(user_ids, support_x)
            loss = F.binary_cross_entropy(pred, support_y)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
        
        return cloned_model
    
    def meta_train_step(self, tasks: List[Dict]) -> float:
        """元训练步骤"""
        meta_loss = 0.0
        
        for task in tasks:
            support_x = task['support_x']
            support_y = task['support_y']
            query_x = task['query_x']
            query_y = task['query_y']
            user_ids = task['user_ids']
            
            # 内层更新
            adapted_model = self.inner_update(self.model, support_x, support_y, user_ids)
            
            # 在查询集上评估
            pred = adapted_model(user_ids, query_x)
            loss = F.binary_cross_entropy(pred, query_y)
            meta_loss += loss
        
        meta_loss /= len(tasks)
        
        # 外层更新
        self.meta_optimizer.zero_grad()
        meta_loss.backward()
        self.meta_optimizer.step()
        
        return meta_loss.item()


def cold_start_predict(user_id: int, interaction_count: int, 
                       prior_interests: List[str]) -> float:
    """
    冷启动预测（带混合先验）
    
    Args:
        user_id: 用户ID
        interaction_count: 已有交互次数
        prior_interests: 注册时选择的兴趣标签
    
    Returns:
        lambda: MAML权重与先验权重的融合系数
    """
    # 随交互次数增加，MAML权重增加
    lambda_maml = 1 - math.exp(-0.3 * interaction_count)
    return lambda_maml