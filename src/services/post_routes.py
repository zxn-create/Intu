from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form, BackgroundTasks
from typing import List, Optional, Dict, Any
import shutil
import os
from datetime import datetime, timedelta
import json
from bson import ObjectId
import hashlib
import uuid
from pathlib import Path

router = APIRouter()

# 配置
UPLOAD_DIR = "uploads"
VIDEO_DIR = "uploads/videos"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)
if not os.path.exists(VIDEO_DIR):
    os.makedirs(VIDEO_DIR)

# 模拟数据库
posts_db = []
users_db = {}
topics_db = {}
challenges_db = {}
drafts_db = {}
next_post_id = 1

# AI内容分析模拟
class ContentAnalyzer:
    @staticmethod
    def analyze_content(title: str, content: str, tags: List[str]) -> Dict:
        """AI内容质量分析"""
        score = 0
        suggestions = []
        
        # 标题分析
        if len(title) < 10:
            suggestions.append("标题过短，建议10-30字")
        elif len(title) > 30:
            suggestions.append("标题过长，建议精简")
        else:
            score += 20
        
        # 内容长度分析
        if len(content) < 100:
            suggestions.append("内容较少，建议充实内容")
        elif len(content) < 500:
            score += 15
            suggestions.append("内容还不错，再加点细节会更吸引人")
        else:
            score += 30
        
        # 关键词密度
        keywords = ["推荐", "测评", "攻略", "避坑", "省钱", "干货", "教程"]
        keyword_count = sum(1 for kw in keywords if kw in content)
        if keyword_count >= 2:
            score += 20
        
        # 标签相关性
        if len(tags) >= 3:
            score += 15
        elif len(tags) > 0:
            score += 5
        else:
            suggestions.append("添加3-5个相关标签提升曝光")
        
        # 情感分析模拟
        sentiment = "positive" if "好" in content or "推荐" in content else "neutral"
        
        return {
            "score": min(100, score),
            "level": "优秀" if score >= 80 else "良好" if score >= 60 else "待提升",
            "suggestions": suggestions,
            "sentiment": sentiment,
            "estimated_views": score * 100 + 500
        }
    
    @staticmethod
    def generate_tags(title: str, content: str) -> List[str]:
        """AI智能生成标签"""
        # 模拟AI生成标签
        common_tags = ["种草", "好物推荐", "真实测评", "购物分享"]
        extracted = []
        
        # 从标题提取
        for word in title.split():
            if len(word) > 1:
                extracted.append(word)
        
        # 返回前5个
        return (extracted + common_tags)[:5]

# 获取当前用户
def get_current_user(token: str = None):
    if not token:
        raise HTTPException(status_code=401, detail="未登录")
    if token not in users_db:
        users_db[token] = {
            "id": token,
            "username": f"user_{token[:8]}",
            "avatar": f"https://api.dicebear.com/7.x/avataaars/svg?seed={token}",
            "level": 3,
            "followers": 128,
            "following": 56
        }
    return users_db[token]

# ============ 图片/视频上传 ============
@router.post("/api/upload/image")
async def upload_image(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):
    """上传图片"""
    try:
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg']
        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="不支持的图片格式")
        
        # 压缩图片（模拟）
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{uuid.uuid4().hex[:8]}.{file.filename.split('.')[-1]}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        file_url = f"/uploads/{filename}"
        return {"success": True, "url": file_url, "filename": filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")

@router.post("/api/upload/video")
async def upload_video(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):
    """上传视频"""
    try:
        allowed_types = ['video/mp4', 'video/quicktime', 'video/x-msvideo']
        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="不支持的视频格式")
        
        if file.size > 100 * 1024 * 1024:  # 100MB限制
            raise HTTPException(status_code=400, detail="视频不能超过100MB")
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{uuid.uuid4().hex[:8]}.mp4"
        file_path = os.path.join(VIDEO_DIR, filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        file_url = f"/uploads/videos/{filename}"
        return {"success": True, "url": file_url, "filename": filename, "duration": 0}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")

# ============ 话题和挑战 ============
@router.get("/api/topics/hot")
async def get_hot_topics():
    """获取热门话题"""
    hot_topics = [
        {"id": "1", "name": "夏日美妆挑战", "participants": 12345, "icon": "🌞"},
        {"id": "2", "name": "平价好物测评", "participants": 8923, "icon": "💰"},
        {"id": "3", "name": "旅行Vlog", "participants": 6721, "icon": "✈️"},
        {"id": "4", "name": "宅家好物", "participants": 5432, "icon": "🏠"},
        {"id": "5", "name": "数码开箱", "participants": 4321, "icon": "📱"},
    ]
    return {"success": True, "topics": hot_topics}

@router.get("/api/challenges/active")
async def get_active_challenges():
    """获取进行中的挑战"""
    challenges = [
        {
            "id": "1",
            "title": "30天穿搭挑战",
            "prize": "¥5000元现金",
            "deadline": (datetime.now() + timedelta(days=15)).isoformat(),
            "participants": 2345,
            "reward_points": 500
        },
        {
            "id": "2",
            "title": "美食探店达人",
            "prize": "霸王餐券",
            "deadline": (datetime.now() + timedelta(days=7)).isoformat(),
            "participants": 1234,
            "reward_points": 300
        }
    ]
    return {"success": True, "challenges": challenges}

# ============ AI辅助功能 ============
@router.post("/api/ai/analyze")
async def ai_analyze_content(
    title: str = Form(""),
    content: str = Form(""),
    tags: str = Form("[]")
):
    """AI内容分析"""
    try:
        tags_list = json.loads(tags) if isinstance(tags, str) else tags
        analysis = ContentAnalyzer.analyze_content(title, content, tags_list)
        return {"success": True, "analysis": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/ai/suggest-tags")
async def ai_suggest_tags(
    title: str = Form(""),
    content: str = Form("")
):
    """AI智能生成标签"""
    try:
        tags = ContentAnalyzer.generate_tags(title, content)
        return {"success": True, "tags": tags}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/ai/optimize-title")
async def ai_optimize_title(content: str = Form("")):
    """AI优化标题"""
    # 模拟AI优化
    suggestions = [
        f"🔥 必看！{content[:20]}...",
        f"💥 干货满满！{content[:15]}...",
        f"✨ 亲测有效！{content[:18]}..."
    ]
    return {"success": True, "suggestions": suggestions}

# ============ 发布功能 ============
class PublishData(BaseModel):
    title: str
    content: str
    content_type: str = "normal"  # normal, video, long
    images: List[str] = []
    videos: List[str] = []
    tags: List[str] = []
    topics: List[str] = []
    challenge_id: Optional[str] = None
    category: str = "其他"
    location: Optional[str] = None
    location_coords: Optional[str] = None
    at_users: List[str] = []
    is_original: bool = True
    allow_comment: bool = True
    allow_share: bool = True
    schedule_time: Optional[str] = None
    visibility: str = "public"  # public, friends, private
    rich_content: Optional[str] = None  # HTML格式的富文本

@router.post("/api/posts/advanced")
async def publish_advanced(
    background_tasks: BackgroundTasks,
    publish_data: PublishData,
    user: dict = Depends(get_current_user)
):
    """高级发布功能"""
    global next_post_id
    
    # 验证
    if not publish_data.title.strip():
        raise HTTPException(status_code=400, detail="标题不能为空")
    if not publish_data.content.strip() and not publish_data.rich_content:
        raise HTTPException(status_code=400, detail="内容不能为空")
    
    # AI内容分析（后台任务）
    background_tasks.add_task(
        ContentAnalyzer.analyze_content,
        publish_data.title,
        publish_data.content,
        publish_data.tags
    )
    
    # 处理定时发布
    schedule_time = None
    if publish_data.schedule_time:
        schedule_time = datetime.fromisoformat(publish_data.schedule_time)
        status = "scheduled"
    else:
        status = "published"
    
    # 创建帖子
    post = {
        "id": str(next_post_id),
        "user_id": user["id"],
        "username": user["username"],
        "user_avatar": user["avatar"],
        "user_level": user["level"],
        "title": publish_data.title.strip(),
        "content": publish_data.content.strip(),
        "rich_content": publish_data.rich_content,
        "content_type": publish_data.content_type,
        "images": publish_data.images[:20],
        "videos": publish_data.videos[:3],
        "tags": publish_data.tags[:10],
        "topics": publish_data.topics[:3],
        "challenge_id": publish_data.challenge_id,
        "category": publish_data.category,
        "location": publish_data.location,
        "location_coords": publish_data.location_coords,
        "at_users": publish_data.at_users[:10],
        "is_original": publish_data.is_original,
        "allow_comment": publish_data.allow_comment,
        "allow_share": publish_data.allow_share,
        "visibility": publish_data.visibility,
        "likes": [],
        "likes_count": 0,
        "favorites": [],
        "favorites_count": 0,
        "comments": [],
        "comments_count": 0,
        "shares": 0,
        "views": 0,
        "status": status,
        "schedule_time": schedule_time,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
        
        # 数据统计
        "stats": {
            "read_time": max(1, len(publish_data.content) // 300),  # 阅读时长（分钟）
            "interaction_rate": 0,
            "quality_score": 75  # 初始质量分
        },
        
        # SEO优化
        "seo": {
            "keywords": publish_data.tags[:5],
            "description": publish_data.content[:150] + "..."
        }
    }
    
    posts_db.append(post)
    next_post_id += 1
    
    # 如果是挑战赛，增加参与数
    if publish_data.challenge_id:
        for challenge in challenges_db.values():
            if challenge["id"] == publish_data.challenge_id:
                challenge["participants"] += 1
    
    return {
        "success": True,
        "message": "发布成功" if status == "published" else "已定时发布",
        "post": post,
        "share_url": f"/post/{post['id']}"
    }

# ============ 草稿箱 ============
@router.post("/api/drafts/save")
async def save_draft(
    draft_data: dict,
    user: dict = Depends(get_current_user)
):
    """保存草稿"""
    draft_id = draft_data.get("id")
    
    if draft_id and draft_id in drafts_db:
        drafts_db[draft_id].update({
            **draft_data,
            "updated_at": datetime.now().isoformat()
        })
    else:
        draft_id = str(uuid.uuid4())
        drafts_db[draft_id] = {
            "id": draft_id,
            "user_id": user["id"],
            **draft_data,
            "created_at": datetime.now().isoformat(),
            "updated_at": datetime.now().isoformat()
        }
    
    return {"success": True, "draft_id": draft_id}

@router.get("/api/drafts/list")
async def get_drafts(user: dict = Depends(get_current_user)):
    """获取草稿列表"""
    user_drafts = [d for d in drafts_db.values() if d["user_id"] == user["id"]]
    user_drafts.sort(key=lambda x: x["updated_at"], reverse=True)
    return {"success": True, "drafts": user_drafts}

@router.delete("/api/drafts/{draft_id}")
async def delete_draft(draft_id: str, user: dict = Depends(get_current_user)):
    """删除草稿"""
    if draft_id in drafts_db and drafts_db[draft_id]["user_id"] == user["id"]:
        del drafts_db[draft_id]
        return {"success": True, "message": "草稿已删除"}
    raise HTTPException(status_code=404, detail="草稿不存在")

# ============ 数据分析 ============
@router.get("/api/analytics/preview")
async def get_analytics_preview(
    title: str = "",
    content: str = "",
    tags: str = ""
):
    """获取内容预测数据"""
    tags_list = json.loads(tags) if tags else []
    analysis = ContentAnalyzer.analyze_content(title, content, tags_list)
    
    # 模拟历史数据对比
    preview_data = {
        "estimated_reach": analysis["estimated_views"],
        "estimated_likes": int(analysis["estimated_views"] * 0.1),
        "estimated_comments": int(analysis["estimated_views"] * 0.03),
        "estimated_shares": int(analysis["estimated_views"] * 0.02),
        "quality_score": analysis["score"],
        "trend_score": min(100, analysis["score"] + 10),
        "competition_level": "中" if analysis["score"] > 60 else "低",
        "best_post_time": "20:00-22:00",
        "target_audience": ["18-25岁", "一线城市", "女性为主"],
        "analysis": analysis
    }
    
    return {"success": True, "preview": preview_data}

# ============ 其他辅助功能 ============
@router.get("/api/locations/search")
async def search_locations(keyword: str = ""):
    """搜索地理位置"""
    # 模拟位置搜索
    locations = [
        {"name": "三里屯太古里", "address": "北京市朝阳区", "coords": "116.455,39.935"},
        {"name": "迪士尼乐园", "address": "上海市浦东新区", "coords": "121.663,31.144"},
        {"name": "广州塔", "address": "广州市海珠区", "coords": "113.319,23.109"},
    ]
    if keyword:
        locations = [loc for loc in locations if keyword in loc["name"]]
    return {"success": True, "locations": locations[:5]}

@router.get("/api/users/search")
async def search_users(keyword: str = ""):
    """搜索用户（@功能）"""
    # 模拟用户搜索
    users = [
        {"id": "user1", "username": "美妆博主小A", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user1"},
        {"id": "user2", "username": "穿搭达人B", "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=user2"},
    ]
    if keyword:
        users = [u for u in users if keyword in u["username"]]
    return {"success": True, "users": users}