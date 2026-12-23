"use server";
import { isSupabaseConfigured } from "@/lib/env";
import { serviceClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validation";

export type ContactState = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const values = Object.fromEntries(form) as Record<string, string>;
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  if (!isSupabaseConfigured) return { error: "Messaging is not set up yet.", values };
  const { error } = await serviceClient().from("contact_messages").insert(parsed.data);
  if (error) {
    console.error("contact", error);
    return { error: "We couldn't send your message. Please try again.", values };
  }
  return { ok: true };
}
