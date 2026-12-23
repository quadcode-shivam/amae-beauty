import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <>
      <header className="flex flex-wrap items-center gap-5 bg-ink px-5 py-3 text-sm text-white">
        <strong className="font-serif text-xl">amaé admin</strong>
        <Link href="/admin">Products</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/" className="opacity-70">View store</Link>
        <span className="ml-auto text-xs opacity-60">{user.email}</span>
        <form action={logout}><button className="underline">Sign out</button></form>
      </header>
      <main className="mx-auto max-w-5xl p-5 sm:p-8">{children}</main>
    </>
  );
}
