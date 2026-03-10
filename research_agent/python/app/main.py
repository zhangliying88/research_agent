from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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
# 添加CORS中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 允许所有源，生产环境应指定具体域名
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有HTTP方法
    allow_headers=["*"],  # 允许所有HTTP头
)

app.include_router(api_router)#注册api

