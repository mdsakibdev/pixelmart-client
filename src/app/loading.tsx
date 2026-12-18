// Loading page: Next.js shows this automatically while a route
// is loading (requirement: Loading Page).
export default function Loading() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="grid grid-cols-2 gap-1.5">
        <span className="h-4 w-4 animate-pulse rounded bg-[rgb(67,56,202)]" />
        <span className="h-4 w-4 animate-pulse rounded bg-[rgb(245,158,11)] [animation-delay:150ms]" />
        <span className="h-4 w-4 animate-pulse rounded bg-[rgb(245,158,11)] [animation-delay:300ms]" />
        <span className="h-4 w-4 animate-pulse rounded bg-[rgb(67,56,202)] [animation-delay:450ms]" />
      </div>
      <p className="mt-5 font-semibold text-[rgb(87,83,78)]">
        Loading PixelMart...
      </p>
    </main>
  );
}
