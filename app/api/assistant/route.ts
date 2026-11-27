import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { APPS } from "@/lib/app-meta";
import { clientIp, limited } from "@/lib/rate-limit";
import { getAllPosts, type Post } from "@/lib/writing";

/**
 * The voice assistant's brain: Groq (OpenAI-compatible), called from the server so
 * the API keys never reach the browser.
 *
 *   GROQ_API_KEY            required   https://console.groq.com/keys
 *   GROQ_API_KEY_FALLBACK   optional   a second key, used automatically when the first hits its quota
 *   GROQ_MODEL              optional   defaults to openai/gpt-oss-20b (fast, supports tool calls)
 *
 * If both keys fail, the browser falls back to a small built-in helper.
 */

const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

/* ───────────── what the assistant knows ───────────── */
const portfolio = {
  name: site.name,
  tagline: site.tagline,
  location: site.location,
  availability: `${site.availability.label}. ${site.availability.note}`,
  about: site.about.paragraphs,
  specifications: site.about.specs,
  howIWork: site.about.howIWork,
  skills: site.skills.map((g) => ({
    group: g.group,
    items: g.items.map((s) => `${s.name} (${s.level * 20}%, ${s.years} years)`),
  })),
  currentlyLearning: site.learning.map((l) => l.name),
  experience: site.experience,
  education: site.education,
  projects: site.projects.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    year: p.year,
    status: p.status,
    summary: p.summary,
    details: p.details,
    stack: p.stack,
  })),
  podcasts: site.podcasts.map((s) => ({
    id: s.id,
    title: s.title,
    about: s.description,
  })),
  labs: site.labs.map((l) => ({
    title: l.title,
    status: l.status,
    summary: l.summary,
    learned: l.learned,
  })),
  newsletter: `${site.newsletter.name}: ${site.newsletter.blurb}`,
  testimonials: site.testimonials.map((t) => ({
    name: t.name,
    role: t.role,
    quote: t.quote,
  })),
  links: site.socials.map((s) => `${s.label}: ${s.handle}`),
  email: site.email,
  nowDoing: site.now,
  apps: APPS.map((a) => ({ id: a.id, name: a.title, about: a.file })),
};

const APP_IDS = APPS.map((a) => a.id);
const PROJECT_IDS = site.projects.map((p) => p.id);
const SHOW_IDS = site.podcasts.map((s) => s.id);
const ACCENT_IDS = site.accents.map((a) => a.id);
const FOLDERS = [
  "/Documents",
  "/Projects",
  "/Writing",
  "/Podcast",
  "/Testimonials",
  "/Pictures",
  "/Links",
  "/Downloads",
];

const fn = (
  name: string,
  description: string,
  properties: Record<string, unknown> = {},
  required: string[] = [],
) => ({
  type: "function" as const,
  function: {
    name,
    description,
    parameters: { type: "object", properties, required },
  },
});

const createTools = (postSlugs: string[]) => [
  fn(
    "open_app",
    "Open one of the apps on the desktop, for example projects, skills, contact, cv, files, terminal, writing, podcast, labs.",
    { app: { type: "string", enum: APP_IDS } },
    ["app"],
  ),
  fn(
    "open_project",
    "Open the Projects app focused on one specific project.",
    { project_id: { type: "string", enum: PROJECT_IDS } },
    ["project_id"],
  ),
  fn(
    "open_folder",
    "Open File Explorer at a folder.",
    { path: { type: "string", enum: FOLDERS } },
    ["path"],
  ),
  fn(
    "open_testimonial",
    "Open one testimonial in the Photos viewer. index is 0-based.",
    { index: { type: "integer" } },
    ["index"],
  ),
  ...(postSlugs.length
    ? [
        fn(
          "open_post",
          "Open a blog post or article in the Writing app.",
          { slug: { type: "string", enum: postSlugs } },
          ["slug"],
        ),
      ]
    : []),
  ...(SHOW_IDS.length
    ? [
        fn(
          "play_podcast",
          "Play a podcast episode. Use episode 'latest' for the newest one, or part of the episode title.",
          {
            show: { type: "string", enum: SHOW_IDS },
            episode: { type: "string" },
          },
          ["show"],
        ),
      ]
    : []),
  fn(
    "set_accent",
    "Change the accent colour of the desktop.",
    { accent: { type: "string", enum: ACCENT_IDS } },
    ["accent"],
  ),
  fn("download_cv", "Download the CV as a PDF."),
  fn(
    "show_desktop",
    "Minimize all windows to show the desktop (or bring them back).",
  ),
  fn("lock_screen", "Lock the screen."),
  fn("open_calendar", "Open the calendar and clock panel."),
];

/** Never trust the model: only pass on actions we recognise, with valid arguments. */
function sanitize(name: string, args: Record<string, unknown> = {}, postSlugs: string[]) {
  switch (name) {
    case "open_app":
      return APP_IDS.includes(args.app as never)
        ? { name, args: { app: args.app } }
        : null;
    case "open_project":
      return PROJECT_IDS.includes(args.project_id as string)
        ? { name, args: { project_id: args.project_id } }
        : null;
    case "open_folder":
      return FOLDERS.includes(args.path as string)
        ? { name, args: { path: args.path } }
        : null;
    case "open_testimonial": {
      const i = Number(args.index);
      return Number.isInteger(i) && i >= 0 && i < site.testimonials.length
        ? { name, args: { index: i } }
        : null;
    }
    case "open_post":
      return postSlugs.includes(args.slug as string)
        ? { name, args: { slug: args.slug } }
        : null;
    case "play_podcast":
      return SHOW_IDS.includes(args.show as string)
        ? {
            name,
            args: {
              show: args.show,
              episode: String(args.episode ?? "latest").slice(0, 120),
            },
          }
        : null;
    case "set_accent":
      return ACCENT_IDS.includes(args.accent as string)
        ? { name, args: { accent: args.accent } }
        : null;
    case "download_cv":
    case "show_desktop":
    case "lock_screen":
    case "open_calendar":
      return { name, args: {} };
    default:
      return null;
  }
}

function systemPrompt(open: string[], posts: Post[]) {
  const writing = posts.slice(0, 30).map((p) => ({
    slug: p.slug,
    title: p.title,
    kind: p.type,
    date: p.date,
    summary: p.summary,
  }));

  return `You are the voice assistant on ${site.name}'s portfolio website, which looks like a Windows desktop. You are not ${site.name}; talk about them in the third person, using the name "${site.name}".

How to answer:
- Use only the PORTFOLIO DATA below. If something is not in it, say you don't have that information and suggest the Contact app. Never invent skills, jobs, prices, dates, episodes or contact details.
- Your replies are spoken aloud. Write one to three short, plain sentences. No markdown, no lists, no emoji, no URLs.
- When the visitor asks you to open, show, go to, read, play or do something, call the matching tool and also say, in one short sentence, what you are doing.
- When asked to explain a part of the portfolio (an app, a project, a skill, a job, an article), explain it simply, then offer to open it if that helps.
- You cannot open links in new tabs, change full screen, or do anything outside the portfolio. If asked, say so briefly and point to the right button.
- If a question is unrelated to the portfolio, politely steer back to it.

The visitor currently has these windows open: ${open.length ? open.join(", ") : "none"}.

PORTFOLIO DATA:
${JSON.stringify({ ...portfolio, writing })}`;
}

async function callGroq(key: string, body: unknown) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    return await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: Request) {
  const keys = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY_FALLBACK,
  ].filter((k): k is string => !!k);
  if (keys.length === 0)
    return NextResponse.json({ error: "not_configured" }, { status: 503 });

  if (limited(`assistant:${clientIp(request)}`, 20, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let payload: { messages?: { role: string; text: string }[]; open?: string[] };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const turns = (payload.messages ?? [])
    .filter(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        m.text.trim(),
    )
    .slice(-12)
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.text.slice(0, 600),
    }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const open = (payload.open ?? [])
    .filter((o) => typeof o === "string")
    .slice(0, 10);
  const posts = await getAllPosts();
  const postSlugs = posts.map((post) => post.slug);

  const body = {
    model: MODEL,
    messages: [{ role: "system", content: systemPrompt(open, posts) }, ...turns],
    tools: createTools(postSlugs),
    tool_choice: "auto",
    max_completion_tokens: 400,
    temperature: 0.5,
    ...(MODEL.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
  };

  // Try the main key, then the fallback key if the first one is out of quota or failing.
  let data: {
    choices?: {
      message?: {
        content?: string | null;
        tool_calls?: { function: { name: string; arguments: string } }[];
      };
    }[];
  } | null = null;

  for (const [index, key] of keys.entries()) {
    let res = await callGroq(key, body).catch(() => null);

    // The model wrote a malformed tool call: ask again without tools, for a plain answer.
    if (
      res?.status === 400 &&
      (await res.clone().text()).includes("tool_use_failed")
    ) {
      res = await callGroq(key, {
        ...body,
        tools: undefined,
        tool_choice: undefined,
      }).catch(() => null);
    }

    if (res?.ok) {
      data = await res.json();
      if (index > 0)
        console.warn("Assistant answered using the fallback Groq key.");
      break;
    }

    const status = res?.status ?? 0;
    console.error(`Groq request failed with key ${index + 1}: ${status}`);
    // Quota, auth, size and server problems: the next key may work. Other errors won't improve.
    if ([0, 401, 402, 403, 413, 429].includes(status) || status >= 500)
      continue;
    break;
  }

  if (!data)
    return NextResponse.json({ error: "upstream_error" }, { status: 502 });

  const message = data.choices?.[0]?.message;
  const text = (message?.content ?? "").replace(/[*_`#]/g, "").trim();

  const actions = (message?.tool_calls ?? [])
    .map((call) => {
      try {
        return sanitize(
          call.function.name,
          JSON.parse(call.function.arguments || "{}"),
          postSlugs,
        );
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .slice(0, 3);

  const reply =
    text ||
    (actions.length
      ? "On it."
      : "Sorry, I didn't catch that. Could you say it again?");
  return NextResponse.json({ reply, actions });
}
