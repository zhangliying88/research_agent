// API接口封装
import axios from 'axios';
import type {
  ChatSession,
  SessionCreate,
  SessionUpdate,
  ChatMessage,
  MessageCreate
} from '@/types/chat';

const API_BASE_URL = 'http://localhost:8000/api/chat';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 会话管理 API
export const sessionApi = {
  // 获取所有会话
  async getSessions(): Promise<ChatSession[]> {
    const response = await apiClient.get('/sessions');
    return response.data;
  },

  // 获取单个会话
  async getSession(sessionId: string): Promise<ChatSession> {
    const response = await apiClient.get(`/sessions/${sessionId}`);
    return response.data;
  },

  // 创建会话
  async createSession(data: SessionCreate): Promise<ChatSession> {
    const response = await apiClient.post('/sessions', data);
    return response.data;
  },

  // 更新会话
  async updateSession(sessionId: string, data: SessionUpdate): Promise<ChatSession> {
    const response = await apiClient.put(`/sessions/${sessionId}`, data);
    return response.data;
  },

  // 删除会话
  async deleteSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/sessions/${sessionId}`);
  },
};

// 消息管理 API
export const messageApi = {
  // 获取会话的所有消息
  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const response = await apiClient.get(`/sessions/${sessionId}/messages`);
    return response.data;
  },

  // 创建消息
  async createMessage(data: MessageCreate): Promise<ChatMessage> {
    const response = await apiClient.post(`/sessions/${data.session_id}/messages`, data);
    return response.data;
  },

  // 删除会话的所有消息
  async deleteMessages(sessionId: string): Promise<void> {
    await apiClient.delete(`/sessions/${sessionId}/messages`);
  },
};