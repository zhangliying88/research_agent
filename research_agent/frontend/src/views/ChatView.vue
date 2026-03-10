#主页面<template>
  <div class="chat-view">
    <el-container class="main-container">
      <!-- 侧边栏 - 会话列表 -->
      <el-aside width="300px">
        <SessionList
          :current-session-id="currentSession?.id"
          @select="handleSelectSession"
          @create="handleShowCreateDialog"
          @delete="handleSessionDeleted"
        />
      </el-aside>
      
      <!-- 主内容区 -->
      <el-container>
        <el-header class="main-header">
          <div class="header-title">
            <h2>FastAPI ChatGPT 会话管理</h2>
            <div v-if="currentSession" class="session-info">
              <el-tag type="info">
                会话ID: {{ currentSession.id }}
              </el-tag>
              <el-button
                type="text"
                @click="handleShowEditDialog"
              >
                编辑标题
              </el-button>
            </div>
          </div>
          <div class="header-status">
            <el-button
              type="text"
              :loading="loading"
              @click="refreshSessions"
            >
              刷新
            </el-button>
            <el-tag :type="apiStatus.type">
              {{ apiStatus.text }}
            </el-tag>
          </div>
        </el-header>
        
        <el-main class="main-content">
          <!-- 消息列表 -->
          <MessageList
            v-if="currentSession"
            @clear="handleMessagesCleared"
          />
          
          <!-- 消息输入框 -->
          <MessageForm
            v-if="currentSession"
            :session-id="currentSession.id"
            @success="handleMessageSent"
          />
          
          <!-- 引导信息 -->
          <div v-else class="welcome-guide">
            <h3>欢迎使用会话管理系统</h3>
            <p>请从左侧选择一个会话或创建新的会话来开始聊天</p>
            <el-button
              type="primary"
              size="large"
              @click="handleShowCreateDialog"
            >
              创建新会话
            </el-button>
          </div>
        </el-main>
      </el-container>
    </el-container>
    
    <!-- 会话表单对话框 -->
    <SessionForm
      v-model="showSessionDialog"
      :session="editingSession"
      @success="handleSessionSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import SessionList from '@/components/chat/SessionList.vue';
import SessionForm from '@/components/chat/SessionForm.vue';
import MessageList from '@/components/chat/MessageList.vue';
import MessageForm from '@/components/chat/MessageForm.vue';
import { useChatStore } from '@/stores/chat';
import type { ChatSession } from '@/types/chat';

const chatStore = useChatStore();

// 状态
const showSessionDialog = ref(false);
const editingSession = ref<ChatSession | undefined>();

// 计算属性
const currentSession = computed(() => chatStore.currentSession);
const loading = computed(() => chatStore.loading);
const apiStatus = computed(() => ({
  type: chatStore.error ? 'danger' : 'success',
  text: chatStore.error ? 'API 连接失败' : 'API 连接正常'
}));

// 生命周期
onMounted(() => {
  refreshSessions();
});

// 方法
const refreshSessions = async () => {
  await chatStore.fetchSessions();
  if (!chatStore.error) {
    ElMessage.success('刷新成功');
  }
};

const handleSelectSession = async (session: ChatSession) => {
  await chatStore.fetchSession(session.id);
};

const handleShowCreateDialog = () => {
  editingSession.value = undefined;
  showSessionDialog.value = true;
};

const handleShowEditDialog = () => {
  if (currentSession.value) {
    editingSession.value = currentSession.value;
    showSessionDialog.value = true;
  }
};

const handleSessionSuccess = () => {
  ElMessage.success(editingSession.value ? '更新成功' : '创建成功');
  refreshSessions();
};

const handleSessionDeleted = (sessionId: string) => {
  ElMessage.success('删除成功');
  if (sessionId === currentSession.value?.id) {
    chatStore.clearCurrentSession();
  }
};

const handleMessagesCleared = (sessionId: string) => {
  ElMessage.success('消息已清空');
};

const handleMessageSent = () => {
  // 消息发送成功的回调
};
</script>

<style scoped>
.chat-view {
  height: 100vh;
  background-color: var(--el-fill-color-lighter);
}

.main-container {
  height: 100%;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.el-aside {
  border-right: 1px solid var(--el-border-color);
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  border-bottom: 1px solid var(--el-border-color);
  background-color: white;
}

.header-title h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.session-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.header-status {
  display: flex;
  align-items: center;
  gap: 16px;
}

.main-content {
  padding: 0;
  display: flex;
  flex-direction: column;
  background-color: var(--el-fill-color-lighter);
}

.welcome-guide {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: var(--el-text-color-secondary);
}

.welcome-guide h3 {
  margin-bottom: 12px;
  color: var(--el-text-color-primary);
}

.welcome-guide p {
  margin-bottom: 24px;
}
</style>