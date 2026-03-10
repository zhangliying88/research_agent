全栈综合能力
前端技术栈
    1.html/css/js  # 语言
    2.vue vue-router vuex pinia # 框架
    3.element-ui    # 组件库
    4.axios         # 请求库
    5.vue-cli       # 脚手架
    6. git          # 版本控制
    7.vite          # 构建工具
     
后端技术栈
    1.fastapi   # 框架
    2.sqlalchemy # 数据库操作
    3.mysql     # 数据库
    4.redis     # 缓存
    5.nginx     # 负载均衡
    6.docker    # 容器化

综合练习：多会话智能体（学术问答智能体）全栈开发
后端环境搭建
1.搭建conda环境
Anaconda promt =>
conda create -n fastapi-project-agent python=3.14
conda activate fastapi-project-agent
2.工作目录
mkdir fastapi-project-agent
cd fastapi-project-agent
code . # 启动vscode

前置条件在Windows：
1.python3.7.2 
2.anaconda
3.node.js
4.git
conda create -n fastapi python=3.7.2 # 创建环境

安装包

pip install fastapi   #应用框架
pip install uvicorn   #运行框架

pip list    #查看已安装包
pip freeze>requirements.txt   #生成requirements.txt

启动后端
uvicorn main:app --reload --host 0.0.0.0 --port 8000
访问 localhost:8000
访问 localhost:8000/docs

安装数据库
pip install sqlalchemy
安装语言模型
pip install langchain langchain-community langchain-deepseek
安装arxiv 学术智能体
pip install arxiv langchain-arxiv

pip install -r requirements.txt


数据操作，后端api （endpoint）
api.py # 接口定义供前端调用
crud.py # 数据操作 封装所有数据库操作
schema.py # 定义接口数据结构（pydantic 类型验证）

============================================================================
通过三大件 html 、css 、js 构建前端页面

index.html # 静态页面
style.css # 样式
main.js # js逻辑

live server 启动前端项目

----------------------------------------------------------------------------

通过手动脚手架搭建前端项目

1.node.js 环境  node -v
2.npm 命令行工具 npm -v
3.npm init 创建项目 生成package.json
4.安装 ts支持 npm install -g typescript ts-node  生成两个工具 tsc(转换成.js) ts-node(转换成.js并运行js，node xx.js)   
    +-- ts-node@10.9.2
    `-- typescript@5.9.3

5.创建 ts 配置文件 tsconfig.json ，并适当修改  tsc --init   安装编译参数
    tsconfig.json 配置文件
    tsconfit.note.json 配置文件
6.安装vue 和 vite相关组件 
    npm install -D vue
    npm install -D vite
    npm install -D @vitejs/plugin-vue
    npm install -D @vue/tsconfig
npm list -g 
----------------------------------------------------------------------------

自动脚手架
1.cd frontend
2.npm create vite@latest . --template vue-ts
3.npm install
4.npm install pinia vue-router@4 axios
5.npm install element-plus @element-plus/icons-vue


==============================================================================

智能体开发
后端  创建 services.py/api.py/schemas.py/config.py/.env
前端  问答实现 ,问答/通话: 流式(一个字一个字展示,request/websocket,需要稳定链接)/非流式(容易request/response)
