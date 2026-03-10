<!-- 组件-->
<template>
  <div class="session-list">
    <div class="list-header">
      <h3>会话列表</h3>
      <el-button type="primary" size="small" @click="handleCreateSession">
        新建会话
      </el-button>
    </div>

    <el-scrollbar style="height: calc(100vh - 58px)">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>

      <div v-else-if="error" class="error-container">
        <el-alert type="error" :title="error" :closable="false" />
      </div>

      <div v-else-if="sessions.length === 0" class="empty-container">
        <el-empty description="暂无会话" />
      </div>

      <div v-else class="session-items">
        <div
          v-for="session in sessions"
          :key="session.id"
          class="session-item"
          :class="{ active: session.id === currentSessionId }"
          @click="handleSelectSession(session)"
        >
          <div class="session-content">
            <div class="session-title">{{ session.title }}</div>
            <div class="session-meta">
              <span class="message-count">
                消息: {{ session.messages?.length || 0 }}
              </span>
              <span class="updated-time">
                {{ formatTime(session.updated_at) }}
              </span>
            </div>
          </div>
          <div class="session-actions">
            <el-button
              type="danger"
              size="small"
              circle
              @click.stop="handleDeleteSession(session.id)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Delete } from "@element-plus/icons-vue";
import { useChatStore } from "@/stores/chat";
import type { ChatSession } from "@/types/chat";

interface Props {
  currentSessionId?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  select: [session: ChatSession];
  create: [];
  delete: [sessionId: string];
}>();

const chatStore = useChatStore();

const sessions = computed(() => chatStore.sortedSessions);
const loading = computed(() => chatStore.loading);
const error = computed(() => chatStore.error);

const formatTime = (timeString: string) => {
  const date = new Date(timeString);
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const handleSelectSession = (session: ChatSession) => {
  emit("select", session);
};

const handleCreateSession = () => {
  emit("create");
};

const handleDeleteSession = async (sessionId: string) => {
  try {
    await chatStore.deleteSession(sessionId);
    emit("delete", sessionId);
  } catch (err) {
    // 错误已在 store 中处理
  }
};
</script>

<style scoped>
.session-list {
  height: 100%;
  border-right: 1px solid var(--el-border-color);
}

.list-header {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--el-border-color);
}

.list-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.session-items {
  padding: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.session-item:hover {
  background-color: var(--el-fill-color-light);
  border-color: var(--el-border-color);
}

.session-item.active {
  background-color: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}

.session-content {
  flex: 1;
  min-width: 0;
}

.session-title {
  font-weight: 500;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.message-count,
.updated-time {
  display: inline-block;
}

.session-actions {
  margin-left: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.session-item:hover .session-actions {
  opacity: 1;
}

.loading-container,
.error-container,
.empty-container {
  padding: 20px;
}
</style>