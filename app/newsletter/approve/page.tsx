import { Suspense } from "react";
import SiteShell from "@/components/site/SiteShell";
import { site } from "@/data/site";
import {
  articleLink,
  fetchAudience,
  getIssueFile,
  getIssueRowByToken,
  getProgress,
  renderEmailHtml,
} from "@/lib/newsletter-issues";
import { hasSupabase } from "@/lib/supabase-rest";

export const metadata = { title: "Approve newsletter", robots: { index: false, follow: false } };

type Params = { token?: string; started?: string; discarded?: string; error?: string };

/** A review page with buttons, not an automatic action: email scanners open links, and that must never send anything. */
export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <SiteShell>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Approve newsletter</h1>
      <Suspense fallback={<p className="mt-4 text-fog/80">Loading...</p>}>
        <Review searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}

async function Review({ searchParams }: { searchParams: Promise<Params> }) {
  const { token, started, discarded, error } = await searchParams;

  if (!hasSupabase() || !token) {
    return <p className="mt-4 text-fog/80">Open this page from the approval email.</p>;
  }
  const row = await getIssueRowByToken(token);
  const file = row ? getIssueFile(row.slug) : null;
  if (!row || !file) {
    return <p className="mt-4 text-fog/80">That link isn&apos;t valid, or the newsletter file is missing.</p>;
  }

  const audience = await fetchAudience(file.topics).then((a) => a.length).catch(() => null);
  const progress = row.status === "sending" || row.status === "sent" ? await getProgress(row.slug).catch(() => null) : null;
  const note = error
    ? "That didn't go through. The newsletter may already have been approved or discarded."
    : discarded
      ? "Discarded. You won't get reminders about this one."
      : started
        ? "Approved. Sending has started and carries on in the background."
        : null;

  return (
    <>
      {note && <p role="status" className="mt-4 rounded-lg border border-sun/40 bg-sun/10 px-4 py-3 text-sm">{note}</p>}

      <p className="mt-6 text-sm text-fog/55">Subject</p>
      <p className="font-display text-2xl font-semibold tracking-tight">{file.subject}</p>
      {file.preview && <p className="mt-1 text-fog/70">{file.preview}</p>}

      <dl className="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-fog/55">Goes to</dt>
          <dd>{audience === null ? "Could not count subscribers" : `${audience} confirmed subscriber${audience === 1 ? "" : "s"}`}</dd>
        </div>
        <div>
          <dt className="text-fog/55">Status</dt>
          <dd className="capitalize">{row.status}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-fog/55">The article link in the email</dt>
          <dd><a href={articleLink(file)} target="_blank" rel="noopener noreferrer" className="text-sun underline underline-offset-4">{articleLink(file)}</a></dd>
        </div>
        {progress && (
          <div className="sm:col-span-2">
            <dt className="text-fog/55">Sending progress</dt>
            <dd>
              {progress.sent} sent{progress.failed ? `, ${progress.failed} failed` : ""}
              {row.status === "sending" ? ". Refresh this page to see the latest." : "."}
            </dd>
          </div>
        )}
      </dl>

      <iframe
        title="Email preview"
        sandbox=""
        srcDoc={renderEmailHtml(file)}
        className="mt-6 h-[620px] w-full rounded-xl border border-white/10 bg-white"
      />

      <div className="mt-6 flex flex-wrap gap-3">
        {row.status === "pending" && (
          <>
            <form method="post" action="/api/newsletter/approve">
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="action" value="approve" />
              <button type="submit" disabled={audience === 0} className="btn-3d rounded-lg px-6 py-3 text-sm font-semibold disabled:opacity-50">
                {audience === null ? "Approve and send" : `Approve and send to ${audience}`}
              </button>
            </form>
            <form method="post" action="/api/newsletter/approve">
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="action" value="discard" />
              <button type="submit" className="btn-3d btn-3d--glass rounded-lg px-6 py-3 text-sm font-semibold">Discard</button>
            </form>
          </>
        )}
        {row.status === "sending" && (
          <form method="post" action="/api/newsletter/approve">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="action" value="resume" />
            <button type="submit" className="btn-3d rounded-lg px-6 py-3 text-sm font-semibold">Continue sending</button>
          </form>
        )}
      </div>
      {row.status === "pending" && audience === 0 && (
        <p className="mt-3 text-sm text-fog/60">No confirmed subscribers match this newsletter yet, so there is nobody to send it to.</p>
      )}
      <p className="mt-6 text-xs text-fog/45">Sent from {site.newsletter.name}. Each person gets their own unsubscribe link.</p>
    </>
  );
}
