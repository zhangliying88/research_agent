import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  ChatSession,
  SessionCreate,
  SessionUpdate,
  ChatMessage,
  MessageCreate
} from '@/types/chat';
import { sessionApi, messageApi } from '@/api/chat';

export const useChatStore = defineStore('chat', () => {
  // 状态
  const sessions = ref<ChatSession[]>([]);
  const currentSession = ref<ChatSession | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const sortedSessions = computed(() => {
    return [...sessions.value].sort((a, b) => 
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  });

  const sessionMessages = computed(() => {
    return currentSession.value?.messages || [];
  });

  // Actions - 会话相关
  const fetchSessions = async () => {
    loading.value = true;
    error.value = null;
    try {
      sessions.value = await sessionApi.getSessions();
    } catch (err: any) {
      error.value = err.message || '获取会话列表失败';
      console.error('Failed to fetch sessions:', err);
    } finally {
      loading.value = false;
    }
  };

  const fetchSession = async (sessionId: string) => {
    loading.value = true;
    error.value = null;
    try {
      currentSession.value = await sessionApi.getSession(sessionId);
    } catch (err: any) {
      error.value = err.message || '获取会话详情失败';
      console.error('Failed to fetch session:', err);
    } finally {
      loading.value = false;
    }
  };

  const createSession = async (data: SessionCreate) => {
    loading.value = true;
    error.value = null;
    try {
      const newSession = await sessionApi.createSession(data);
      sessions.value.push(newSession);
      currentSession.value = newSession;
      return newSession;
    } catch (err: any) {
      error.value = err.message || '创建会话失败';
      console.error('Failed to create session:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateSession = async (sessionId: string, data: SessionUpdate) => {
    loading.value = true;
    error.value = null;
    try {
      const updatedSession = await sessionApi.updateSession(sessionId, data);
      
      // 更新会话列表
      const index = sessions.value.findIndex(s => s.id === sessionId);
      if (index !== -1) {
        sessions.value[index] = updatedSession;
      }
      
      // 更新当前会话
      if (currentSession.value?.id === sessionId) {
        currentSession.value = updatedSession;
      }
      
      return updatedSession;
    } catch (err: any) {
      error.value = err.message || '更新会话失败';
      console.error('Failed to update session:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteSession = async (sessionId: string) => {
    loading.value = true;
    error.value = null;
    try {
      await sessionApi.deleteSession(sessionId);
      
      // 从列表中移除
      sessions.value = sessions.value.filter(s => s.id !== sessionId);
      
      // 如果删除的是当前会话，清空当前会话
      if (currentSession.value?.id === sessionId) {
        currentSession.value = null;
      }
    } catch (err: any) {
      error.value = err.message || '删除会话失败';
      console.error('Failed to delete session:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Actions - 消息相关
  const createMessage = async (data: MessageCreate) => {
    loading.value = true;
    error.value = null;
    try {
      const newMessage = await messageApi.createMessage(data);
      
      // 添加到当前会话的消息列表
      if (currentSession.value && currentSession.value.id === data.session_id) {
        if (!currentSession.value.messages) {
          currentSession.value.messages = [];
        }
        currentSession.value.messages.push(newMessage);
      }
      
      return newMessage;
    } catch (err: any) {
      error.value = err.message || '发送消息失败';
      console.error('Failed to create message:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteMessages = async (sessionId: string) => {
    loading.value = true;
    error.value = null;
    try {
      await messageApi.deleteMessages(sessionId);
      
      // 清空当前会话的消息
      if (currentSession.value?.id === sessionId) {
        currentSession.value.messages = [];
      }
    } catch (err: any) {
      error.value = err.message || '清空消息失败';
      console.error('Failed to delete messages:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // 清空状态
  const clearCurrentSession = () => {
    currentSession.value = null;
  };

  return {
    // 状态
    sessions,
    currentSession,
    loading,
    error,
    
    // Getters
    sortedSessions,
    sessionMessages,
    
    // Actions
    fetchSessions,
    fetchSession,
    createSession,
    updateSession,
    deleteSession,
    createMessage,
    deleteMessages,
    clearCurrentSession,
  };
});