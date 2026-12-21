import { useEffect, useRef } from 'react';

interface AsyncErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export function AsyncErrorState({ title, message, onRetry }: AsyncErrorStateProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    sectionRef.current?.focus();
  }, [message]);

  return (
    <section ref={sectionRef} tabIndex={-1} className="rounded-card border border-border bg-surface p-6" aria-labelledby="async-error-title">
      <h2 id="async-error-title" className="text-xl font-semibold">{title}</h2>
      <p role="alert" className="mt-2 text-sm text-danger">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-5 h-11 rounded-control bg-mint px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal">Try again</button>
      ) : null}
    </section>
  );
}
