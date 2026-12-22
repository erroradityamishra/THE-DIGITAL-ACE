import { AppRoutes } from './routes';

export function App() {
  return (
    <div className="min-h-screen bg-bg font-body text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-text focus-visible:ring-2 focus-visible:ring-text"
      >
        Skip to content
      </a>
      <AppRoutes />
    </div>
  );
}
