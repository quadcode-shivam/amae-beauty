// Creates (or promotes) the admin login. Run: npm run create-admin
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!url || !key || !email || !password) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");
  process.exit(1);
}
if (password.length < 10) {
  console.error("ADMIN_PASSWORD must be at least 10 characters");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
let { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
let user = data?.user;
if (error) {
  const list = await db.auth.admin.listUsers({ perPage: 1000 });
  user = list.data?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) throw error;
  console.log("User already exists; its password is unchanged.");
}
const { error: roleError } = await db.from("admin_users").upsert({ user_id: user.id });
if (roleError) throw roleError;
console.log(`Admin ready: ${email}`);
