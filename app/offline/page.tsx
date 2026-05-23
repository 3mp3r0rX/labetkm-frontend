"use client";

export default function OfflinePage() {
  return (
    <main className="flex flex-col items-center justify-center flex-1 px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-brand-primary/10 flex items-center justify-center mb-6">
        <svg
          className="w-10 h-10 text-brand-primary"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M18.364 5.636a9 9 0 010 12.728M5.636 5.636a9 9 0 000 12.728M12 12h.01M8.464 8.464a5 5 0 000 7.072M15.536 8.464a5 5 0 010 7.072"
          />
        </svg>
      </div>
      <h1 className="text-2xl font-semibold text-brand-text mb-2">You're offline</h1>
      <p className="text-brand-textMuted max-w-xs">
        Check your internet connection and try again. Pages you've already visited are still available.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="mt-6 px-5 py-2.5 rounded-lg bg-brand-primary text-white text-sm font-medium hover:bg-brand-primaryDark transition-colors"
      >
        Try again
      </button>
    </main>
  );
}
