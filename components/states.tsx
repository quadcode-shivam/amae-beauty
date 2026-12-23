import Link from "next/link";

export function EmptyState({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted">{text}</p>
      {href && action && <Link href={href} className="btn mt-6">{action}</Link>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md border border-crimson/30 bg-cream p-6 text-center">
      <h2 className="text-xl">Something <em>went wrong</em></h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn mt-4">Try again</button>}
    </div>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading products" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[10/11]" />
          <div className="skeleton mx-auto mt-3 h-4 w-2/3" />
          <div className="skeleton mx-auto mt-2 h-3 w-1/4" />
        </div>
      ))}
    </div>
  );
}
