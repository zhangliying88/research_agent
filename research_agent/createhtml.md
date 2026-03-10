请输入要搜索的目录路径（留空使用当前目录）：请输入文件扩展名（多个扩展名请用英文逗号隔开，留空使用所有文件如：py,txt,md）:在目录"python"下搜索文件扩展名为"py"的文件"...忽略node_modules目录

文件1：python/api.py
-------------------------------------------------------------------
from fastapi  import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app import  crud #数据库操作接口
from app.database import get_db #数据库连接
from app.schemas import SessionCreate,SessionUpdate,MessageCreate,MessageResponse,SessionResponse #数据模型

router = APIRouter(prefix="/api/chat",tags=["chat"])
@router.post("/sessions",response_model=SessionResponse)
async def create_session(session: SessionCreate, db: Session = Depends(get_db)):
    """创建一个新的聊天会话"""
    return crud.create_session(db, session)
@router.get("/sessions",response_model=List[SessionResponse])
async def get_sessions(db: Session = Depends(get_db)):
    """获取所有聊天会话"""
    return crud.get_sessions(db)
@router.get("/sessions/{session_id}",response_model=SessionResponse)
async def get_session(session_id: str, db: Session = Depends(get_db)):
    """获取一个特定的聊天会话"""
    session = crud.get_session(db, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="会话不存在")
    """获取会话消息"""
    messages = crud.get_messages(db, session_id)
    session.messages = messages
    return session

#put 更新会话
@router.put("/sessions/{session_id}",response_model=SessionResponse)
async def update_session(
    session_id: str,
    session: SessionUpdate, # 更新会话数据参数
    db: Session = Depends(get_db) # 数据库连接
):
    """更新一个特定的聊天会话"""
    update_session = crud.update_session(db, session_id, session)
    if update_session is None:
        raise HTTPException(status_code=500, detail="会话不存在")
    #获取会话消息
    message = crud.get_messages(db, session_id)
    update_session.messages = message
    return update_session

@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, db: Session = Depends(get_db)):
    """删除一个特定的聊天会话"""
    result = crud.delete_session(db, session_id)
    if result == 0:
        raise HTTPException(status_code=500, detail="会话不存在")
    return {"message": "会话已删除"}

@router.get("/sessions/{session_id}/messages",response_model=List[MessageResponse])
async def get_messages(session_id: str, db: Session = Depends(get_db)):
    """获取一个特定的聊天会话的所有消息"""
    messages = crud.get_messages(db, session_id)
    return messages

@router.post("/sessions/{session_id}/messages",response_model=MessageResponse)
async def create_message(session_id: str, message: MessageCreate, db: Session = Depends(get_db)):
    """创建一个新的消息"""
    return crud.create_message(db, message)
@router.delete("/sessions/{session_id}/messages")
async def delete_messages(session_id: str, db: Session = Depends(get_db)):
    """删除一个特定的聊天会话的所有消息"""
    result = crud.delete_messsages(db, session_id)
    if result == 0:
        raise HTTPException(status_code=500, detail="会话不存在")
    return {"message": "消息已删除"}
======================================================================
文件2：python/main.py
----------------------------------------------------------------------
from fastapi import FastAPI
from contextlib import asynccontextmanager # 上下文管理器 安全清理资源
import logging
from app.database import create_tables
from app.api import router as api_router

logging.basicConfig(
    level=logging.INFO, # 日志级别
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s", # 日志格式
)

logger = logging.getLogger(__name__)  # 日志记录器

@asynccontextmanager
async def lifespan(app: FastAPI): # 启动时执行
    logger.info("Starting up...启动") # 启动时执行
    create_tables()
    yield
    logger.info("Shutting down...关闭") # 关闭时执行

app = FastAPI(
    title="FastAPI ChatGPT",
    description="A FastAPI app for ChatGPT",
    version="0.1.0",
    lifespan=lifespan, # 注册启动时执行
)

app.include_router(api_router)#注册api
=======================================================================
文件3：python/crud.py
----------------------------------------------------------------------
# 数据库操作接口 增删改查
from typing import List, Optional  # 引入类型提示支持
from sqlalchemy.orm import Session  # 引入 SQLAlchemy 的 Session 类型
from datetime import datetime       # 引入时间处理模块
from app.models import ChatSession, ChatMessage  # 导入模型类
from app.schemas import SessionCreate, SessionUpdate, MessageCreate # 导入 Pydantic 模型


# 创建一个新的聊天会话
def create_session(db: Session, session: SessionCreate) -> ChatSession:
    title = session.title or "新的会话"  # 如果没有提供标题，则使用默认值
    db_session = ChatSession(title=title)  # 实例化 ChatSession 对象
    db.add(db_session)      # 将新会话加入数据库事务
    db.commit()             # 提交更改到数据库
    db.refresh(db_session)  # 刷新对象以获取最新状态（包括自动生成的字段）
    return db_session       # 返回创建好的会话对象


# 根据 ID 查询单个会话
def get_session(db: Session, session_id: str) -> Optional[ChatSession]:
    return db.query(ChatSession).filter(ChatSession.id == session_id).first()  # 查询并返回第一个匹配项或 None

# 获取所有会话，并按更新时间降序排列
def get_sessions(db: Session) -> List[ChatSession]:
    return db.query(ChatSession).order_by(ChatSession.updated_at.desc()).all()  # 返回排序后所有会话列表

# 更新指定会话的信息
def update_session(db: Session, session_id: str, session: SessionUpdate) -> ChatSession:
    db_session = db.query(ChatSession).filter(ChatSession.id == session_id).first()  # 查找目标会话
    if db_session:  # 若存在该会话
        update_data = {k: v for k, v in session.model_dump().items() if v is not None}  # 只提取非空字段
        
        for key, value in update_data.items():  # 遍历需要更新的数据
            setattr(db_session, key, value)     # 动态设置属性
        
        db.commit()         # 提交修改
        db.refresh(db_session)  # 刷新对象获取最新数据
    return db_session       # 返回更新后的会话对象

# 删除一个会话及其关联的消息
def delete_session(db: Session, session_id: str) -> None:
    db_session = get_session(db, session_id)  # 先查询是否存在该会话
    if db_session is None:
        raise ValueError("会话不存在")  # 抛出异常表示未找到会话
    
    db.delete(db_session)   # 执行删除操作
    db.commit()             # 提交事务完成删除

# =====================消息操作函数=====================

# 创建一条新的消息记录
def create_message(db: Session, message: MessageCreate) -> ChatMessage:
    session = get_session(db, message.session_id)  # 确保所属会话存在
    if session is None:
        raise ValueError("会话不存在")
    
    db_message = ChatMessage(
        session_id=message.session_id,
        role=message.role,
        content=message.content
    )
    db.add(db_message)              # 添加新消息至数据库
    session.updated_at = datetime.now()  # 更新对应会话的时间戳
    db.commit()                     # 提交事务
    db.refresh(db_message)          # 刷新获取完整数据
    return db_message               # 返回新建的消息对象

# 获取某个会话下的全部消息
def get_messages(db: Session, session_id: str) -> List[ChatMessage]:
    session = get_session(db, session_id)  # 确认会话存在
    if session is None:
        raise ValueError("会话不存在")
    
    return db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()  # 按创建时间升序返回消息列表

# 获取某条具体消息的内容
def get_message(db: Session, message_id: str) -> Optional[ChatMessage]:
    return db.query(ChatMessage).filter(ChatMessage.id == message_id).first()  # 查询并返回消息

# 删除某一聊天会话的所有消息
def delete_messsages(db: Session, session_id: str) -> int:
    result = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).delete()  # 执行批量删除
    db.commit()  # 提交事务
    return result  # 返回被删除的消息数量
========================================================================
文件4：python/models.py
-------------------------------------------------------------------------
from sqlalchemy import Column, Integer, String,ForeignKey,DateTime # 数据库字段
from sqlalchemy.orm import relationship # 关系映射
from sqlalchemy.sql import func    # 时间函数
from sqlalchemy.ext.declarative import declarative_base # 类型定义
import uuid
def generate_uuid():
    return str(uuid.uuid4())


Base = declarative_base() #类型定义
class ChatSession(Base):
    __tablename__ = 'chat_session'

    id = Column(String(36), primary_key=True,index=True, default=generate_uuid)
    title = Column(String(250),nullable=False,default="新的会话")
    created_at = Column(DateTime(50),nullable=False,default=func.now())
    updated_at = Column(DateTime(50),nullable=False,default=func.now(),onupdate=func.now())

    # 定义与 ChatMessage 模型的一对多关系
    messages = relationship(
        # 指定关联的模型类为 ChatMessage
        "ChatMessage", 
        # 指定反向关联的属性名为 session
        back_populates="session",
        # 设置级联操作：当会话被删除时，同时删除所有关联的消息
        cascade="all,delete-orphan"
    )


class ChatMessage(Base):
    __tablename__ = 'chat_message'

    id = Column(String(36), primary_key=True,index=True, default=generate_uuid)
    session_id = Column(String(36), ForeignKey('chat_session.id',ondelete="CASCADE"),nullable=False,index=True)
    role = Column(String(50),nullable=False) #user  assistant system tool
    content = Column(String(500),nullable=False)
    created_at = Column(DateTime(50),nullable=False,default=func.now()) 

    session=relationship("ChatSession",back_populates="messages")   

========================================================================
文件5：python/database.py
-------------------------------------------------------------------------

from sqlalchemy import create_engine
# 导入SQLAlchemy的create_engine函数，用于创建数据库引擎

from sqlalchemy.orm import sessionmaker

from .models import Base
# 导入SQLAlchemy的sessionmaker类，用于创建会话工厂

engine = create_engine(
    # 使用create_engine函数创建数据库引擎实例
    'sqlite:///database.db',
    # 指定SQLite数据库文件路径，创建名为database.db的SQLite数据库
    connect_args={'check_same_thread': False}, 
    # 设置连接参数，允许在不同线程间共享数据库连接
)

SessionLocal = sessionmaker(
    # 创建会话工厂实例，用于生成数据库会话
    autocommit=False, 
    # 禁用自动提交，需要手动调用commit()提交事务
    autoflush=False, 
    # 禁用自动刷新，需要手动调用flush()同步数据到数据库
    bind=engine
    # 将会话工厂绑定到之前创建的数据库引擎
)

# 这段代码定义了一个数据库会话管理的生成器函数 get_db，主要作用是提供安全的数据库会话管理机制。

def get_db():
    # 定义一个获取数据库会话的生成器函数
    db = SessionLocal()
    # 创建一个新的数据库会话实例
    try:
        # 尝试执行以下代码块
        yield db
        # 产生数据库会话对象供外部使用
    finally:
        # 无论是否发生异常都会执行的清理代码
        db.close()
        # 关闭数据库会话，释放相关资源
# 创建数据库
def create_tables(): # 启动时调用一次创建了数据库
    Base.metadata.create_all(bind=engine)              
========================================================================

文件6：python/schemas.py
-------------------------------------------------------------------------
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
==========================================================================
根据上述六个后端python文件，
根据后端api定义，生成前端会话管理的代码，纯三大件，包括三个文件index.html,main.js,style.css
界面美观 排版合理 
后端启动脚本 uvicorn app.main:app --reload --host 0.0.0.0 --port 8000


