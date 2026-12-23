"use client";
import { ErrorState } from "@/components/states";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <div className="p-10"><ErrorState message="The admin page failed to load." onRetry={retry} /></div>;
}
