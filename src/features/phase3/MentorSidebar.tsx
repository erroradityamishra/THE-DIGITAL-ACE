import { useState, useRef, type KeyboardEvent } from 'react';
import { Button } from '../../components/ui';
import type { Conversation } from './mentor.types';
import { MENTOR_RULES } from './mentorRules';

interface MentorSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
}

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
}: {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(conversation.title);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      if (editTitle.trim() && editTitle.trim() !== conversation.title) {
        onRename(conversation.id, editTitle.trim());
      }
      setIsEditing(false);
    } else if (event.key === 'Escape') {
      setEditTitle(conversation.title);
      setIsEditing(false);
    }
  };

  const handleBlur = () => {
    if (isEditing) {
      if (editTitle.trim() && editTitle.trim() !== conversation.title) {
        onRename(conversation.id, editTitle.trim());
      }
      setIsEditing(false);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today${conversation.context ? ` · ${conversation.context}` : ''}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday${conversation.context ? ` · ${conversation.context}` : ''}`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div
      className={`flex items-center gap-1 rounded-full transition-colors duration-state-change ${
        isActive ? 'bg-emerald-primary/10 text-emerald-primary' : 'hover:bg-surface-variant'
      }`}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          autoFocus
          className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-transparent border border-emerald-primary rounded focus:outline-none focus:ring-1 focus:ring-emerald-primary"
          aria-label="Edit conversation title"
          maxLength={80}
        />
      ) : (
        <button
          type="button"
          onClick={onSelect}
          className="flex-1 min-w-0 text-left px-3.5 py-2.5 flex flex-col gap-0.5"
          aria-current={isActive ? 'true' : 'false'}
          aria-label={isActive ? `${conversation.title}, current conversation` : conversation.title}
        >
          <span className="font-label text-label-md truncate">{conversation.title}</span>
          <span className="font-label text-label-sm opacity-70 truncate">{formatDate(conversation.updatedAt)}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setIsEditing(true);
          setEditTitle(conversation.title);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className="p-1.5 rounded hover:bg-surface-variant text-muted shrink-0"
        aria-label={`Rename ${conversation.title}`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => onDelete(conversation.id)}
        className="p-1.5 rounded hover:bg-danger-red/10 text-danger-red shrink-0"
        aria-label={`Delete ${conversation.title}`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      </button>
    </div>
  );
}

export function MentorSidebar({
  conversations,
  activeConversationId,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
  onRenameConversation,
}: MentorSidebarProps) {
  return (
    <aside className="lg:col-span-4 bg-surface border border-border rounded-lg p-4 flex flex-col gap-4 min-h-[640px]">
      <Button
        variant="primary"
        fullWidth
        leftIcon={<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>}
        onClick={onNewConversation}
        className="h-12"
      >
        New study session
      </Button>

      <div className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-muted px-2 py-1">Recent conversations</span>
        {conversations.length === 0 ? (
          <p className="px-3.5 py-4 text-center text-muted text-body-sm">
            No conversations yet. Start a new study session!
          </p>
        ) : (
          conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === activeConversationId}
              onSelect={() => onSelectConversation(conversation.id)}
              onDelete={() => onDeleteConversation(conversation.id)}
              onRename={(newTitle: string) => onRenameConversation(conversation.id, newTitle)}
            />
          ))
        )}
      </div>

      <details className="mt-auto rounded-card border border-border bg-bg px-4 py-3 text-body-sm text-muted">
        <summary className="cursor-pointer font-label text-label-md text-text">Mentor rules</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          {MENTOR_RULES.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
      </details>
    </aside>
  );
}