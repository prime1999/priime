import { Suspense } from "react";
import SiteShell from "@/components/site/SiteShell";

export const metadata = { title: "Confirm your subscription", robots: { index: false } };

/** A button, not an automatic action: email scanners open links, and that must never change anything. */
export default function Page({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; error?: string }> }) {
  return (
    <SiteShell>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Confirm your subscription</h1>
      <Suspense fallback={<p className="mt-4 text-fog/80">Loading...</p>}>
        <ConfirmationAction searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}

async function ConfirmationAction({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; error?: string }> }) {
  const { token, done, error } = await searchParams;

  return (
    <>
      {done ? (
        <p className="mt-4 text-fog/80">You&apos;re confirmed. Thank you for joining.</p>
      ) : error || !token ? (
        <p className="mt-4 text-fog/80">That link isn&apos;t valid or has already been used.</p>
      ) : (
        <form method="post" action="/api/newsletter/confirm" className="mt-6">
          <p className="mb-5 text-fog/80">One more step: press the button below to finish subscribing. Nothing is confirmed until you do.</p>
          <input type="hidden" name="token" value={token} />
          <button type="submit" className="btn-3d rounded-lg px-6 py-3 text-sm font-semibold">Confirm subscription</button>
        </form>
      )}
    </>
  );
}
