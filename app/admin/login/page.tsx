import { LoginForm } from "@/components/admin/LoginForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm border border-line bg-white p-8">
        <h1 className="text-center text-3xl">amaé <em>admin</em></h1>
        {denied && <p role="alert" className="mt-4 text-sm text-crimson">That account does not have admin access.</p>}
        <LoginForm />
      </div>
    </div>
  );
}
