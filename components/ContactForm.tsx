"use client";
import { useActionState } from "react";
import { sendMessage } from "@/app/actions";

const subjects = ["Order help", "Order tracking", "Returns", "Report an issue", "Shade recommendation", "Creator collaboration", "Makeup artist collaboration", "Open positions", "Something else"];

export function ContactForm({ subject }: { subject?: string }) {
  const [state, action, pending] = useActionState(sendMessage, {});
  if (state.ok) return <p role="status" className="mt-4 bg-cream p-4 text-sm">Thank you. Your message is with our team.</p>;
  return (
    <form action={action} className="mt-4 space-y-4">
      {[["name", "Full name", "text", ""], ["email", "Email", "email", "your@email.com"]].map(([name, label, type, placeholder]) => (
        <label key={name} className="block">
          <span className="label">{label} <span className="text-crimson">*</span></span>
          <input name={name} type={type} placeholder={placeholder} required maxLength={160} defaultValue={state.values?.[name]} className="field" />
        </label>
      ))}
      <label className="block">
        <span className="label">Subject <span className="text-crimson">*</span></span>
        {/* remounts after a failed submit so the previous choice is kept */}
        <select key={state.values?.subject} name="subject" required defaultValue={state.values?.subject ?? (subjects.includes(subject ?? "") ? subject : "")} className="field">
          <option value="" disabled>Select a subject</option>
          {subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Message <span className="text-crimson">*</span></span>
        <textarea name="message" required rows={5} maxLength={2000} defaultValue={state.values?.message} className="field" />
      </label>
      {state.error && <p role="alert" className="text-sm text-crimson">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Sending…" : "Send"}</button>
    </form>
  );
}
