import { GridSkeleton } from "@/components/states";

export default function Loading() {
  return <div className="wrap py-10"><div className="skeleton mx-auto mb-10 h-10 w-40" /><GridSkeleton count={8} /></div>;
}
