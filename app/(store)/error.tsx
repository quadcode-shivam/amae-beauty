"use client";
import { ErrorState } from "@/components/states";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <div className="wrap py-20"><ErrorState message="This page failed to load." onRetry={retry} /></div>;
}
