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