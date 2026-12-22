import { useEffect, useState } from 'react';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { MentorChat } from './MentorChat';
import { MentorSidebar } from './MentorSidebar';
import type { Conversation, MentorResponse, Message } from './mentor.types';
import type { RoadmapResponse } from './roadmap.types';
import { FALLBACK_SOURCES, localAnswer } from './mentorRules';

const STORAGE_KEY = 'digital-ace:mentor-conversations';

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadConversations(): Conversation[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is Conversation =>
          Boolean(item && typeof item === 'object' && 'id' in item && 'messages' in item),
        );
      }
    }
  } catch {
    // Ignore corrupted storage and seed a fresh welcome session.
  }
  const now = Date.now();
  return [{
    id: createId(),
    title: 'Welcome to AI Mentor',
    context: 'Getting started',
    createdAt: now,
    updatedAt: now,
    messages: [{
      id: createId(),
      role: 'assistant',
      timestamp: now,
      content: 'Hi! I am your AI academic mentor. Ask me about SQL, Python, dashboards, or your learning roadmap, and I will point you to approved resources.',
      sources: FALLBACK_SOURCES,
    }],
  }];
}

export function AIMentorPage() {
  const { getAccessToken } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    () => conversations[0]?.id ?? null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [pathStage, setPathStage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<RoadmapResponse>('/api/roadmap', getAccessToken)
      .then((roadmap) => {
        if (active) setPathStage(roadmap.next_action?.title ?? roadmap.steps[0]?.title ?? null);
      })
      .catch(() => {
        // Mentor still works without a loaded roadmap.
      });
    return () => { active = false; };
  }, [getAccessToken]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage failures in private browsing.
    }
  }, [conversations]);

  const activeConversation = conversations.find((item) => item.id === activeConversationId) ?? null;

  const appendMessage = (conversationId: string, message: Message) => {
    setConversations((current) => current.map((item) =>
      item.id === conversationId
        ? { ...item, messages: [...item.messages, message], updatedAt: Date.now() }
        : item,
    ));
  };

  const sendMessage = async (content: string, targetId?: string | null) => {
    const conversationId = targetId ?? activeConversationId;
    if (!conversationId) return;

    const userMessage: Message = {
      id: createId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    appendMessage(conversationId, userMessage);
    setLastQuestion(content);
    setIsLoading(true);
    setError(null);

    let response: MentorResponse;
    try {
      response = await apiFetch<MentorResponse>('/api/mentor/chat', getAccessToken, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, path_stage: pathStage }),
      });
    } catch {
      // Frontend-only fallback keeps the study session useful without a backend.
      response = localAnswer(content, pathStage);
    }

    appendMessage(conversationId, {
      id: createId(),
      role: 'assistant',
      content: response.answer,
      timestamp: Date.now(),
      sources: response.sources,
    });
    setIsLoading(false);
  };

  const handleNewConversation = () => {
    const now = Date.now();
    const conversation: Conversation = {
      id: createId(),
      title: 'New study session',
      context: 'General',
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((current) => [conversation, ...current]);
    setActiveConversationId(conversation.id);
    setError(null);
  };

  const handleDeleteConversation = (id: string) => {
    const next = conversations.filter((item) => item.id !== id);
    setConversations(next);
    if (activeConversationId === id) setActiveConversationId(next[0]?.id ?? null);
  };

  const handleRenameConversation = (id: string, title: string) => {
    setConversations((current) => current.map((item) => item.id === id ? { ...item, title } : item));
  };

  const handleUseSuggestedPrompt = (prompt: string) => {
    if (!activeConversation) handleNewConversation();
    setConversations((current) => current.map((item) =>
      item.id === activeConversationId
        ? { ...item, context: prompt.replace(/^(Explain|Help me understand|Suggest|Explain my)\s+/i, '').slice(0, 32) }
        : item,
    ));
  };

  return (
    <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-5">
      <MentorSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewConversation={handleNewConversation}
        onSelectConversation={(id) => { setActiveConversationId(id); setError(null); }}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
      />
      <MentorChat
        conversation={activeConversation}
        isLoading={isLoading}
        error={error}
        onSendMessage={(content) => {
          if (activeConversation) void sendMessage(content);
          else {
            const now = Date.now();
            const fresh: Conversation = {
              id: createId(), title: content.slice(0, 40), createdAt: now, updatedAt: now, messages: [],
            };
            setConversations((current) => [fresh, ...current]);
            setActiveConversationId(fresh.id);
            void sendMessage(content, fresh.id);
          }
        }}
        onRetry={() => { if (lastQuestion) void sendMessage(lastQuestion); }}
        onUseSuggestedPrompt={handleUseSuggestedPrompt}
      />
    </div>
  );
}
