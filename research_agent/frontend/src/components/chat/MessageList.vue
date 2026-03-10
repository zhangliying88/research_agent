<!-- 消息列表组件 -->
<template>
  <div class="message-list">
    <div class="message-header">
      <h3>{{ currentSession?.title || "选择会话" }}</h3>
      <div v-if="currentSession" class="header-actions">
        <el-button type="danger" size="small" @click="handleClearMessages">
          清空消息
        </el-button>
      </div>
    </div>

    <el-scrollbar ref="scrollbarRef" max-height="calc(100vh - 200px)">
      <div v-if="!currentSession" class="empty-session">
        <el-empty description="请选择一个会话或新建会话" />
      </div>

      <div v-else-if="messages.length === 0" class="empty-messages">
        <el-empty description="暂无消息" />
      </div>

      <div v-else class="message-container">
        <div
          v-for="message in messages"
          :key="message.id"
          class="message-item"
          :class="message.role"
        >
          <div class="message-role">
            <el-tag :type="getRoleTagType(message.role)" size="small">
              {{ getRoleText(message.role) }}
            </el-tag>
          </div>
          <div class="message-content">
            <div class="content-text">{{ message.content }}</div>
            <div class="content-time">
              {{ formatTime(message.created_at) }}
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { ElScrollbar } from "element-plus";
import { useChatStore } from "@/stores/chat";
import type { ChatMessage } from "@/types/chat";

interface Emits {
  clear: [sessionId: string];
}

const emit = defineEmits<Emits>();

const chatStore = useChatStore();
const scrollbarRef = ref<InstanceType<typeof ElScrollbar>>();

const currentSession = computed(() => chatStore.currentSession);
const messages = computed(() => chatStore.sessionMessages);
const loading = computed(() => chatStore.loading);

const getRoleTagType = (role: string) => {
  switch (role) {
    case "user":
      return "primary";
    case "assistant":
      return "success";
    case "system":
      return "warning";
    case "tool":
      return "info";
    default:
      return "default";
  }
};

const getRoleText = (role: string) => {
  switch (role) {
    case "user":
      return "用户";
    case "assistant":
      return "助手";
    case "system":
      return "系统";
    case "tool":
      return "工具";
    default:
      return role;
  }
};

const formatTime = (timeString: string) => {
  const date = new Date(timeString);
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const handleClearMessages = async () => {
  if (!currentSession.value) return;

  try {
    await chatStore.deleteMessages(currentSession.value.id);
    emit("clear", currentSession.value.id);
  } catch (err) {
    // 错误已在 store 中处理
  }
};

// 自动滚动到底部
watch(
  messages,
  () => {
    nextTick(() => {
      if (scrollbarRef.value) {
        scrollbarRef.value.setScrollTop(
          scrollbarRef.value.wrapRef!.scrollHeight
        );
      }
    });
  },
  { deep: true }
);
</script>

<style scoped>
.message-list {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.message-header {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--el-border-color);
}

.message-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.empty-session,
.empty-messages {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-container {
  padding: 20px;
}

.message-item {
  display: flex;
  margin-bottom: 20px;
  animation: fadeIn 0.3s ease;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-role {
  flex-shrink: 0;
  margin: 0 12px;
}

.message-content {
  max-width: 70%;
  background-color: var(--el-fill-color-light);
  border-radius: 12px;
  padding: 12px;
  position: relative;
}

.message-item.user .message-content {
  background-color: var(--el-color-primary-light-9);
}

.content-text {
  word-break: break-word;
  line-height: 1.6;
}

.content-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>