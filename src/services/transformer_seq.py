# services/transformer_seq.py
import torch
import torch.nn as nn
import math
from typing import Tuple, List  # 添加这行导入


class PositionalEncoding(nn.Module):
    """位置编码"""

    def __init__(self, d_model: int, max_len: int = 5000):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer('pe', pe)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.pe[:x.size(1), :]


class TransformerInterestEncoder(nn.Module):
    """Transformer兴趣编码器 - 长短期兴趣分离"""

    def __init__(self, feature_dim: int = 64, num_heads: int = 4, num_layers: int = 2):
        super().__init__()
        self.feature_dim = feature_dim
        self.pos_encoder = PositionalEncoding(feature_dim)

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=feature_dim,
            nhead=num_heads,
            dim_feedforward=feature_dim * 4,
            dropout=0.1,
            batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)

        # 长短期兴趣分离头
        self.long_term_head = nn.Linear(feature_dim, feature_dim)
        self.short_term_head = nn.Linear(feature_dim, feature_dim)

    def forward(self, sequence: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        """
        Args:
            sequence: 行为序列 [batch_size, seq_len, feature_dim]

        Returns:
            long_term: 长期兴趣表征
            short_term: 短期兴趣表征
            all_states: 所有隐状态
        """
        # 位置编码
        seq_encoded = self.pos_encoder(sequence)

        # Transformer编码
        all_states = self.transformer(seq_encoded)  # [batch, seq_len, dim]

        # 短期兴趣：最后N个位置的平均
        short_term = self.short_term_head(all_states[:, -3:, :].mean(dim=1))

        # 长期兴趣：全局平均池化
        long_term = self.long_term_head(all_states.mean(dim=1))

        return long_term, short_term, all_states

    def get_attention_weights(self, sequence: torch.Tensor) -> torch.Tensor:
        """获取注意力权重，用于可解释性"""
        # 简化实现：返回最后一层的注意力
        seq_encoded = self.pos_encoder(sequence)
        for layer in self.transformer.layers:
            seq_encoded, attn = layer.self_attn(seq_encoded, seq_encoded, seq_encoded,
                                                need_weights=True, average_attn_weights=True)
        return attn  # [batch, seq_len, seq_len]
