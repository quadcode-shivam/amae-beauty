import { EmptyState } from "@/components/states";

export default function NotFound() {
  return <div className="px-5 py-16"><EmptyState title="Page not found" text="The page you're looking for has moved or never existed." href="/" action="Back home" /></div>;
}
