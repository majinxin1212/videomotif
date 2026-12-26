import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { authClient } from "./client";
import { verifiedEmail } from "./identity";

export async function serverAuth(readOnly = false) {
  const jar = await cookies();
  return authClient({
    getAll: () => jar.getAll(),
    setAll(updates) {
      // Server Components cannot write cookies. The proxy refreshes them first.
      if (readOnly) return;
      for (const { name, value, options } of updates) {
        jar.set(name, value, options);
      }
    },
  });
}

export async function currentAccount(readOnly = false) {
  const client = await serverAuth(readOnly);
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error && (!error.status || error.status >= 500 || error.status === 429)) {
    throw new Error("Sign-in service unavailable");
  }
  const email = verifiedEmail(data.user);
  return email && data.user ? { id: data.user.id, email } : null;
}

export async function accountEmail(readOnly = false) {
  return (await currentAccount(readOnly))?.email ?? null;
}

export async function requireAccount(next: string) {
  const account = await currentAccount(true).catch(() => null);
  if (!account) redirect("/login?next=" + encodeURIComponent(next));
  return account;
}
