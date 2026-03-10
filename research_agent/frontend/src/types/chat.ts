// 会话相关类型
export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface SessionCreate {
  title: string;
}

export interface SessionUpdate {
  title?: string;
}

// 消息相关类型
export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  created_at: string;
}

export interface MessageCreate {
  session_id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
}