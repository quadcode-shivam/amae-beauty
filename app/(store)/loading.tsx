export default function Loading() {
  return (
    <div className="grid place-items-center py-32" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-crimson" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
