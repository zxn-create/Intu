// API客户端 - 统一处理所有后端请求

const API_BASE_URL = 'http://localhost:8000';

class APIClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['x-auth-token'] = this.token;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || error.msg || '请求失败');
    }

    return response.json();
  }

  private async uploadRequest<T>(
    endpoint: string,
    formData: FormData
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: HeadersInit = {};

    if (this.token) {
      headers['x-auth-token'] = this.token;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || error.msg || '上传失败');
    }

    return response.json();
  }

  // ============ 兴趣算法相关 ============
  async predictInterest(userId: string, behaviorSeq: any[]) {
    return this.request('/api/interest/predict', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, behavior_seq: behaviorSeq }),
    });
  }

  async getEvolution(userId: string, days: number = 30) {
    return this.request(`/api/interest/evolution/${userId}?days=${days}`);
  }

  async getShap(itemId: number, score: number) {
    return this.request(`/api/interest/shap/${itemId}/${score}`);
  }

  // ============ 帖子相关 ============
  async publishPost(data: any) {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        if (Array.isArray(data[key])) {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, String(data[key]));
        }
      }
    });
    return this.uploadRequest('/api/posts/advanced', formData);
  }

  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.uploadRequest('/api/upload/image', formData);
  }

  async uploadImages(files: File[]) {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    return this.uploadRequest('/api/upload/images', formData);
  }

  async getMyPosts(page: number = 1) {
    return this.request(`/api/posts/my?page=${page}`);
  }

  async getPostDetail(postId: string) {
    return this.request(`/api/posts/${postId}`);
  }

  async likePost(postId: string) {
    return this.request(`/api/posts/${postId}/like`, { method: 'POST' });
  }

  async deletePost(postId: string) {
    return this.request(`/api/posts/${postId}`, { method: 'DELETE' });
  }

  // ============ AI功能 ============
  async analyzeContent(title: string, content: string, tags: string[]) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('tags', JSON.stringify(tags));
    return this.uploadRequest('/api/ai/analyze', formData);
  }

  async suggestTags(title: string, content: string) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    return this.uploadRequest('/api/ai/suggest-tags', formData);
  }

  async optimizeTitle(content: string) {
    const formData = new FormData();
    formData.append('content', content);
    return this.uploadRequest('/api/ai/optimize-title', formData);
  }

  // ============ 话题/挑战 ============
  async getHotTopics() {
    return this.request('/api/topics/hot');
  }

  async getActiveChallenges() {
    return this.request('/api/challenges/active');
  }

  // ============ 草稿箱 ============
  async saveDraft(data: any) {
    return this.request('/api/drafts/save', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getDrafts() {
    return this.request('/api/drafts/list');
  }

  async deleteDraft(draftId: string) {
    return this.request(`/api/drafts/${draftId}`, { method: 'DELETE' });
  }

  // ============ 数据分析 ============
  async getAnalyticsPreview(title: string, content: string, tags: string[]) {
    const params = new URLSearchParams({
      title,
      content,
      tags: JSON.stringify(tags),
    });
    return this.request(`/api/analytics/preview?${params}`);
  }

  // ============ 辅助功能 ============
  async searchLocations(keyword: string) {
    return this.request(`/api/locations/search?keyword=${keyword}`);
  }

  async searchUsers(keyword: string) {
    return this.request(`/api/users/search?keyword=${keyword}`);
  }
}

export const api = new APIClient();
export default api;