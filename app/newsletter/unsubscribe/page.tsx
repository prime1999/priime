import { Suspense } from "react";
import SiteShell from "@/components/site/SiteShell";

export const metadata = { title: "Unsubscribe", robots: { index: false } };

/** A button, not an automatic action: email scanners open links, and that must never change anything. */
export default function Page({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; error?: string }> }) {
  return (
    <SiteShell>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Unsubscribe</h1>
      <Suspense fallback={<p className="mt-4 text-fog/80">Loading...</p>}>
        <UnsubscribeAction searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}

async function UnsubscribeAction({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; error?: string }> }) {
  const { token, done, error } = await searchParams;

  return (
    <>
      {done ? (
        <p className="mt-4 text-fog/80">You've been unsubscribed. Sorry to see you go.</p>
      ) : error || !token ? (
        <p className="mt-4 text-fog/80">That link isn't valid or has already been used.</p>
      ) : (
        <form method="post" action="/api/newsletter/unsubscribe" className="mt-6">
          <input type="hidden" name="token" value={token} />
          <button type="submit" className="rounded-lg bg-sun px-6 py-3 text-sm font-semibold text-[#1a1300] hover:brightness-110">Unsubscribe me</button>
        </form>
      )}
    </>
  );
}
