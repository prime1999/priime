/**
 * A tiny Supabase client for server code, using the REST API directly.
 * Only route handlers use it, with the service role key, which never reaches the browser.
 * The tables have row level security switched on and no public policies, so visitors
 * can't read anything even if they find the project address.
 */
export const hasSupabase = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export function sb(path: string, init: RequestInit & { prefer?: string } = {}) {
  const { prefer, headers, ...rest } = init;
  return fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    ...rest,
    cache: "no-store",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
      ...headers,
    },
  });
}
