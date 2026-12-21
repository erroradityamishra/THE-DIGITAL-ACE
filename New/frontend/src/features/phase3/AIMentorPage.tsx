import { useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import { AsyncErrorState } from './AsyncErrorState';
import { isApprovedResourceUrl, MAX_MENTOR_MESSAGE_LENGTH, validateMentorMessage } from './presentation';
import type { MentorResponse } from './mentor.types';

export function AIMentorPage() {
  const { getAccessToken } = useAuth();
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState<MentorResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  const askMentor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateMentorMessage(message);
    setValidationError(error);
    setRequestError(null);
    if (error) {
      questionRef.current?.focus();
      return;
    }

    setAnswer(null);
    setLoading(true);
    try {
      const result = await apiFetch<MentorResponse>('/api/mentor/chat', getAccessToken, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message.trim() }),
      });
      setAnswer(result);
    } catch (requestFailure: unknown) {
      setRequestError(requestFailure instanceof Error ? requestFailure.message : 'The AI Mentor is unavailable right now. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Grounded learning support</p>
        <h1 className="text-3xl font-bold sm:text-4xl">AI Mentor</h1>
        <p className="max-w-2xl text-sm text-muted">Ask a learning question. Answers and source links come from the approved resource catalogue.</p>
      </header>

      <form onSubmit={askMentor} className="space-y-4 rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby="mentor-question-title">
        <h2 id="mentor-question-title" className="text-xl font-semibold">What are you working through?</h2>
        <label htmlFor="mentor-question" className="block text-sm font-semibold">Your question</label>
        <textarea
          id="mentor-question"
          ref={questionRef}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setValidationError(null);
          }}
          maxLength={MAX_MENTOR_MESSAGE_LENGTH}
          rows={5}
          aria-invalid={Boolean(validationError)}
          aria-describedby={`mentor-question-help${validationError ? ' mentor-question-error' : ''}`}
          className="block w-full resize-y rounded-card border border-border bg-surface p-4 text-sm focus-visible:ring-2 focus-visible:ring-focal"
          placeholder="For example: When should I use a LEFT JOIN?"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p id="mentor-question-help" className="text-xs text-muted">Do not include private or sensitive information. Maximum {MAX_MENTOR_MESSAGE_LENGTH} characters.</p>
          <span className="text-xs tabular-nums text-muted" aria-live="polite">{message.length}/{MAX_MENTOR_MESSAGE_LENGTH}</span>
        </div>
        {validationError ? <p id="mentor-question-error" role="alert" className="text-sm text-danger">{validationError}</p> : null}
        <button type="submit" disabled={loading} className="h-11 rounded-control bg-mint px-5 font-semibold text-text disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-focal">
          {loading ? 'Asking…' : 'Ask AI Mentor'}
        </button>
      </form>

      {loading ? <p role="status" aria-live="polite" aria-busy="true" className="py-4 text-muted">Preparing an answer from approved learning sources…</p> : null}
      {!loading && requestError ? <AsyncErrorState title="The AI Mentor could not respond" message={requestError} /> : null}
      {!loading && !requestError && answer ? (
        <article className="rounded-card border border-border bg-surface p-5 sm:p-6" aria-labelledby="mentor-answer-title">
          <h2 id="mentor-answer-title" className="text-xl font-semibold">Mentor response</h2>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-7">{answer.answer}</p>
          <section className="mt-6 border-t border-border pt-5" aria-labelledby="mentor-sources-title">
            <h3 id="mentor-sources-title" className="text-lg font-semibold">Approved sources</h3>
            {answer.sources.length > 0 ? (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {answer.sources.map((source, index) => (
                  <li key={`${source.url}-${index}`}>
                    <article className="h-full rounded-card border border-border p-4">
                      <h4 className="font-semibold">{source.title}</h4>
                      {source.provider ? <p className="mt-1 text-sm text-muted">{source.provider}</p> : null}
                      {isApprovedResourceUrl(source.url) ? (
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block break-all text-sm font-semibold underline focus-visible:ring-2 focus-visible:ring-focal">
                          Open approved source<span className="sr-only">: {source.title} (opens in a new tab)</span>
                        </a>
                      ) : (
                        <p className="mt-3 text-sm text-muted">No approved link is available for this source.</p>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No approved sources were returned with this answer.</p>
            )}
          </section>
        </article>
      ) : null}
      {!loading && !requestError && !answer ? (
        <section className="rounded-card border border-border bg-surface p-5" aria-labelledby="mentor-empty-title">
          <h2 id="mentor-empty-title" className="text-lg font-semibold">Your answer will appear here</h2>
          <p className="mt-2 text-sm text-muted">Ask a question to receive an explanation and any matching approved sources.</p>
        </section>
      ) : null}
    </div>
  );
}
