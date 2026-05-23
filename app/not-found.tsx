import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center flex-1 px-4 text-center">
      <p className="text-8xl font-bold text-brand-primary mb-4">404</p>
      <h1 className="text-2xl font-semibold text-brand-text mb-2">
        Page not found
      </h1>
      <p className="text-brand-textMuted max-w-xs mb-6">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-lg bg-brand-primary text-white text-sm font-medium hover:bg-brand-primaryDark transition-colors"
      >
        Back to home
      </Link>
    </main>
  );
}
