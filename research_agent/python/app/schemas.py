from pydantic import BaseModel,ConfigDict
from typing import List, Optional
from datetime import datetime

#消息基类
class MessageBase(BaseModel):
    """消息基类"""
    session_id: str # 会话id
    role: str # 消息角色
    content: str # 消息内容

    model_config = ConfigDict(from_attributes=True) # 允许从orm模型属性创建pydantic模型

# 消息创建请求
class MessageCreate(MessageBase):
    """消息创建请求"""
    pass

# 消息响应
class MessageResponse(MessageBase):
    """消息响应"""
    id: str
    created_at: datetime

# 会话基类
class SessionBase(BaseModel):
    """会话基类"""
    title: str # 会话标题

    model_config = ConfigDict(from_attributes=True) # 允许从orm模型属性创建pydantic模型

# 会话创建请求
class SessionCreate(SessionBase):
    """会话创建请求"""
    pass

# 会话更新请求
class SessionUpdate(SessionBase):
    """会话更新请求"""
    pass
#会话响应
class SessionResponse(SessionBase):
    """会话响应"""
    id: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []