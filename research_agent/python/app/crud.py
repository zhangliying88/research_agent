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