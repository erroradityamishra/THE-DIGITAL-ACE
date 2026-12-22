export interface MentorSource {
  title: string;
  provider?: string;
  url: string;
}

export interface MentorResponse {
  answer: string;
  sources: MentorSource[];
  confidence: string | number;
}

export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  sources?: MentorSource[];
}

export interface Conversation {
  id: string;
  title: string;
  context?: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface MentorChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  error: string | null;
}

export const SUGGESTED_PROMPTS = [
  'Explain Python functions',
  'Help me understand SQL joins',
  'Suggest a project for my skill level',
  'Explain my learning roadmap',
] as const;

export const MAX_MENTOR_MESSAGE_LENGTH = 1000;