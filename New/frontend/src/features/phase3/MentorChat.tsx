// shortcut: uses legacy light-/dark- palette pairs instead of semantic CSS-var tokens; migrate when the static palette is retired
import { useRef, useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button, Textarea } from '../../components/ui';
import { Chip } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import type { Conversation, Message } from './mentor.types';
import { SUGGESTED_PROMPTS, MAX_MENTOR_MESSAGE_LENGTH } from './mentor.types';
import { validateMentorMessage, isApprovedResourceUrl } from './presentation';
import { AsyncErrorState } from './AsyncErrorState';

interface MentorChatProps {
  conversation: Conversation | null;
  isLoading: boolean;
  error: string | null;
  onSendMessage: (content: string) => void;
  onRetry: () => void;
  onUseSuggestedPrompt: (prompt: string) => void;
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  const renderContent = (content: string) => {
    const parts = content.split(/(`{3}[\s\S]*?`{3}|`[^`]+`)/g);
    return (
      <div className="text-pretty">
        {parts.map((part, index) => {
          if (part.startsWith('```') && part.endsWith('```')) {
            const code = part.slice(3, -3).trim();
            const languageMatch = code.match(/^(\w+)\n/);
            const language = languageMatch ? languageMatch[1] : '';
            const codeContent = language ? code.slice(language.length + 1) : code;
            return (
              <pre key={index} className="p-3.5 rounded-md bg-navy text-light-on-secondary font-mono text-mono-sm overflow-x-auto mt-2">
                <code className={`language-${language}`}>{codeContent}</code>
              </pre>
            );
          } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
              <code key={index} className="font-mono text-mono-md text-light-primary dark:text-dark-primary bg-light-surface-container-high dark:bg-dark-surface-container-high px-1.5 py-0.5 rounded">
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </div>
    );
  };

  if (isUser) {
    return (
      <div className="self-end max-w-xl bg-navy text-light-on-secondary rounded-lg px-4 py-3">
        <p className="font-body text-body-md">{message.content}</p>
      </div>
    );
  }

  return (
    <div className="self-start max-w-2xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-3">
      <div className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
        {renderContent(message.content)}
      </div>
      {message.sources && message.sources.length > 0 && (
        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
          <h4 className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface mb-2">Approved sources</h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {message.sources.map((source, index) => (
              <Card key={`${source.url}-${index}`} variant="elevated" padding="sm" className="h-full">
                <h5 className="font-semibold text-body-md">{source.title}</h5>
                {source.provider && <p className="mt-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{source.provider}</p>}
                {isApprovedResourceUrl(source.url) ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block break-all text-body-sm font-semibold underline text-light-primary dark:text-dark-primary hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focal"
                  >
                    Open approved source
                    <span className="sr-only">: {source.title} (opens in a new tab)</span>
                  </a>
                ) : (
                  <p className="mt-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No approved link is available for this source.</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SuggestedPrompts({ onUsePrompt }: { onUsePrompt: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Suggested prompts">
      {SUGGESTED_PROMPTS.map((prompt) => (
        <Chip
          key={prompt}
          variant="filter"
          onClick={() => onUsePrompt(prompt)}
          className="px-3.5 py-1.5"
          role="listitem"
        >
          {prompt}
        </Chip>
      ))}
    </div>
  );
}

function Composer({
  value,
  onChange,
  onSubmit,
  isLoading,
  error,
  disabled,
  charCount,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event?: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  error: string | null;
  disabled: boolean;
  charCount: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && !disabled && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex items-end gap-2 min-w-0">
      <div className="flex-1 min-w-0 relative">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about SQL, Python, projects, or your roadmap..."
          rows={1}
          disabled={disabled || isLoading}
          className="rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container px-4 py-2.5 text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 dark:focus:ring-dark-primary/20 focus:outline-none resize-none min-h-[52px] max-h-48 pr-16"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'composer-error' : 'composer-char-count'}
        />
        <div className="absolute bottom-2 right-3 flex items-center gap-2 pointer-events-none">
          <span id="composer-char-count" className="text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-live="polite">
            {charCount}/{MAX_MENTOR_MESSAGE_LENGTH}
          </span>
        </div>
      </div>
      <Button
        type="submit"
        variant="primary"
        size="md"
        isLoading={isLoading}
        disabled={disabled || isLoading || !value.trim()}
        rightIcon={<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>}
        className="h-12 shrink-0"
      >
        Send
      </Button>
    </form>
  );
}

export function MentorChat({
  conversation,
  isLoading,
  error,
  onSendMessage,
  onRetry,
  onUseSuggestedPrompt,
}: MentorChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [composerValue, setComposerValue] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages.length, isLoading]);

  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const validationError = validateMentorMessage(composerValue);
    setComposerError(validationError);
    if (validationError) return;
    onSendMessage(composerValue.trim());
    setComposerValue('');
    setComposerError(null);
  };

  const handleUseSuggestedPrompt = (prompt: string) => {
    setComposerValue(prompt);
    onUseSuggestedPrompt(prompt);
  };

  const charCount = composerValue.length;

  if (!conversation) {
    return (
      <section className="lg:col-span-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg flex flex-col justify-between min-h-[640px]">
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center mx-auto mb-4">
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <h2 className="text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface">Welcome to AI Mentor</h2>
          <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
            Start a new study session from the sidebar to begin chatting with your AI academic mentor.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="lg:col-span-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg flex flex-col justify-between min-h-[640px]" aria-label="AI Mentor chat">
      <header className="px-6 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div>
            <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">AI Academic Mentor</h1>
            <span className="font-body text-body-sm text-light-outline dark:text-dark-outline">
              {conversation.context ? `Context: ${conversation.context}` : 'Ready to help you learn'}
            </span>
          </div>
        </div>
      </header>

      <div ref={messagesEndRef} className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto" role="log" aria-live="polite" aria-label="Conversation messages">
        {conversation.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p className="text-body-md">No messages yet. Ask a question or try a suggested prompt below.</p>
          </div>
        ) : (
          conversation.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}
        {isLoading && (
          <div className="self-start max-w-2xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex items-center gap-3 animate-pulse">
            <div className="w-6 h-6 rounded-full bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center">
              <svg className="h-4 w-4 text-light-primary dark:text-dark-primary animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" strokeOpacity="0.75" />
              </svg>
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">AI Mentor is thinking…</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <SuggestedPrompts onUsePrompt={handleUseSuggestedPrompt} />
        <Composer
          value={composerValue}
          onChange={setComposerValue}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={composerError}
          disabled={false}
          charCount={charCount}
        />
        {composerError && (
          <p id="composer-error" role="alert" className="text-body-sm text-light-error dark:text-dark-error">
            {composerError}
          </p>
        )}
      </div>

      {error && !isLoading && (
        <AsyncErrorState title="The AI Mentor could not respond" message={error} onRetry={onRetry} />
      )}
    </section>
  );
}