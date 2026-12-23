export default function Loading() {
  return (
    <div className="wrap grid gap-10 py-10 md:grid-cols-2" aria-busy="true">
      <div className="skeleton aspect-square" />
      <div className="space-y-4"><div className="skeleton h-10 w-2/3" /><div className="skeleton h-6 w-24" /><div className="skeleton h-24" /><div className="skeleton h-11" /></div>
    </div>
  );
}
