from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

# 自定义ObjectId转换
class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

# 用户模型
class User(BaseModel):
    id: Optional[PyObjectId] = None
    username: str
    email: str
    password: str
    avatar: Optional[str] = ""
    created_at: datetime = datetime.now()

# 帖子模型
class Post(BaseModel):
    id: Optional[PyObjectId] = None
    user_id: str
    title: str
    content: str
    images: List[str] = []
    tags: List[str] = []
    category: str = "其他"
    likes: List[str] = []
    favorites: List[str] = []
    views: int = 0
    status: str = "published"  # draft, published
    created_at: datetime = datetime.now()
    updated_at: datetime = datetime.now()

# 发布请求模型
class PublishRequest(BaseModel):
    title: str
    content: str
    images: List[str] = []
    tags: List[str] = []
    category: str = "其他"

# 响应模型
class PostResponse(BaseModel):
    success: bool
    message: str
    post: Optional[dict] = None