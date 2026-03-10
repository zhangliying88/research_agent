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
