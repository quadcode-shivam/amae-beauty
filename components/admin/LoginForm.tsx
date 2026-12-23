"use client";
import { login } from "@/app/admin/actions";
import { ActionForm } from "./ActionForm";
import { Field } from "./Fields";

export function LoginForm() {
  return (
    <ActionForm action={login} submit="Sign in" className="mt-6 grid gap-4">
      <Field label="Email" name="email" type="email" autoComplete="username" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
    </ActionForm>
  );
}
