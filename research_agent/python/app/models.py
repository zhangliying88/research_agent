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
