# services/faiss_index.py
import faiss
import numpy as np
import pickle
from pathlib import Path
from typing import List, Tuple, Optional


class FaissVectorIndex:
    """Faiss向量检索索引"""
    
    def __init__(self, dimension: int = 64, index_path: Optional[Path] = None):
        self.dimension = dimension
        self.index = faiss.IndexFlatIP(dimension)  # 内积相似度
        self.id_to_index = {}
        self.index_to_id = {}
        
        if index_path and index_path.exists():
            self.load(index_path)
    
    def add_vectors(self, ids: List[str], vectors: np.ndarray):
        """添加向量到索引"""
        if vectors.shape[1] != self.dimension:
            raise ValueError(f"向量维度错误: {vectors.shape[1]} != {self.dimension}")
        
        # 归一化（用于内积相似度）
        faiss.normalize_L2(vectors)
        
        start_idx = self.index.ntotal
        self.index.add(vectors)
        
        for i, item_id in enumerate(ids):
            self.id_to_index[item_id] = start_idx + i
            self.index_to_id[start_idx + i] = item_id
    
    def search(self, query_vector: np.ndarray, k: int = 50) -> List[Tuple[str, float]]:
        """搜索最相似的k个向量"""
        if query_vector.ndim == 1:
            query_vector = query_vector.reshape(1, -1)
        
        faiss.normalize_L2(query_vector)
        scores, indices = self.index.search(query_vector, k)
        
        results = []
        for idx, score in zip(indices[0], scores[0]):
            if idx != -1 and idx in self.index_to_id:
                results.append((self.index_to_id[idx], float(score)))
        
        return results
    
    def save(self, path: Path):
        """保存索引"""
        faiss.write_index(self.index, str(path.with_suffix('.faiss')))
        with open(path.with_suffix('.pkl'), 'wb') as f:
            pickle.dump({'id_to_index': self.id_to_index, 'index_to_id': self.index_to_id}, f)
    
    def load(self, path: Path):
        """加载索引"""
        self.index = faiss.read_index(str(path.with_suffix('.faiss')))
        with open(path.with_suffix('.pkl'), 'rb') as f:
            data = pickle.load(f)
            self.id_to_index = data['id_to_index']
            self.index_to_id = data['index_to_id']


class MultiStageRecall:
    """多级召回器"""
    
    def __init__(self, user_dim: int = 64, item_dim: int = 64):
        self.user_index = FaissVectorIndex(user_dim)
        self.item_index = FaissVectorIndex(item_dim)
        
    def u2i_recall(self, user_vector: np.ndarray, k: int = 100) -> List[str]:
        """用户到商品召回"""
        results = self.user_index.search(user_vector, k)
        return [item_id for item_id, _ in results]
    
    def i2i_recall(self, item_id: str, item_vectors: dict, k: int = 50) -> List[str]:
        """商品到商品召回"""
        if item_id not in item_vectors:
            return []
        query = item_vectors[item_id]
        return [iid for iid, _ in self.item_index.search(query, k)]
    
    def u2c2i_recall(self, user_history_items: List[str], item_vectors: dict, k: int = 100) -> List[str]:
        """用户历史商品到新商品召回（U2C2I）"""
        if not user_history_items:
            return []
        
        # 聚合历史商品向量
        hist_vectors = [item_vectors[iid] for iid in user_history_items if iid in item_vectors]
        if not hist_vectors:
            return []
        
        agg_vector = np.mean(hist_vectors, axis=0)
        return [iid for iid, _ in self.item_index.search(agg_vector, k)]