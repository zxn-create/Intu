# services/cross_domain_learning.py
import torch
import torch.nn as nn
import torch.nn.functional as F
import math
from typing import List, Tuple, Optional

class CrossDomainContrastiveLoss(nn.Module):
    """跨域对比学习损失函数 (SimCLR/COLD双引擎)"""
    
    def __init__(self, temperature: float = 0.07, use_cold: bool = True):
        super().__init__()
        self.temperature = temperature
        self.use_cold = use_cold  # COLD: 跨域标签蒸馏
        
    def forward(self, content_embeds: torch.Tensor, product_embeds: torch.Tensor, 
                labels: Optional[torch.Tensor] = None) -> torch.Tensor:
        """
        Args:
            content_embeds: 内容特征 [batch_size, dim]
            product_embeds: 商品特征 [batch_size, dim]
            labels: 转化标签 [batch_size] 1表示有转化关系
        """
        batch_size = content_embeds.shape[0]
        
        # L2归一化
        content_embeds = F.normalize(content_embeds, p=2, dim=1)
        product_embeds = F.normalize(product_embeds, p=2, dim=1)
        
        # 计算相似度矩阵
        sim_matrix = content_embeds @ product_embeds.T / self.temperature
        
        # InfoNCE损失
        if labels is None:
            # 自监督：对角线为正样本
            labels = torch.arange(batch_size, device=content_embeds.device)
        
        loss = F.cross_entropy(sim_matrix, labels)
        
        if self.use_cold:
            # COLD额外损失：保持域特有信息
            content_std = content_embeds.std(dim=0).mean()
            product_std = product_embeds.std(dim=0).mean()
            cold_loss = -torch.min(content_std, product_std)  # 鼓励域特有信息
            loss = loss + 0.1 * cold_loss
        
        return loss


class ContentProductAligner(nn.Module):
    """内容-商品特征对齐网络"""
    
    def __init__(self, input_dim: int = 256, hidden_dim: int = 128, output_dim: int = 64):
        super().__init__()
        self.content_projection = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(hidden_dim, output_dim)
        )
        self.product_projection = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(hidden_dim, output_dim)
        )
        self.contrastive_loss = CrossDomainContrastiveLoss()
        
    def forward(self, content_feat: torch.Tensor, product_feat: torch.Tensor,
                labels: Optional[torch.Tensor] = None) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        """
        Returns:
            content_aligned: 对齐后的内容特征
            product_aligned: 对齐后的商品特征
            loss: 对比损失
        """
        content_aligned = self.content_projection(content_feat)
        product_aligned = self.product_projection(product_feat)
        loss = self.contrastive_loss(content_aligned, product_aligned, labels)
        return content_aligned, product_aligned, loss