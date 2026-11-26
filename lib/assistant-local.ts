import { site } from "@/data/site";
import { APPS } from "@/lib/app-meta";

export interface AssistantAction {
  name: string;
  args?: Record<string, unknown>;
}

export interface AssistantReply {
  reply: string;
  actions: AssistantAction[];
}

/**
 * A small rule-based helper used when Gemini isn't available (no API key set,
 * or no connection). It can open things and give short answers.
 */
export function localAssistant(input: string): AssistantReply {
  const q = input.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const open = has("open", "show", "go to", "take me", "launch", "start", "play", "view");

  if (has("testimonial", "review", "feedback", "client say")) {
    return { reply: "Here are the testimonials.", actions: [{ name: "open_folder", args: { path: "/Testimonials" } }] };
  }

  const project = site.projects.find((p) => q.includes(p.name.toLowerCase()));
  if (project) {
    return {
      reply: `${project.name} is ${project.summary.toLowerCase()} Opening it now.`,
      actions: [{ name: "open_project", args: { project_id: project.id } }],
    };
  }

  if (has("podcast", "episode", "listen")) {
    const show = site.podcasts[0];
    return show
      ? { reply: `Playing the latest episode of ${show.title}.`, actions: [{ name: "play_podcast", args: { show: show.id, episode: "latest" } }] }
      : { reply: "There's no podcast set up yet.", actions: [] };
  }
  if (has("blog", "article", "writing", "post")) {
    return { reply: "Here's the writing.", actions: [{ name: "open_app", args: { app: "writing" } }] };
  }
  if (has("subscribe", "newsletter", "join the list")) {
    return { reply: "Opening the newsletter signup.", actions: [{ name: "open_app", args: { app: "newsletter" } }] };
  }

  if (has("download") && has("cv", "resume")) {
    return { reply: "Downloading the CV.", actions: [{ name: "download_cv" }] };
  }
  if (has("lock")) return { reply: "Locking the screen.", actions: [{ name: "lock_screen" }] };
  if (has("desktop") && open) return { reply: "Showing the desktop.", actions: [{ name: "show_desktop" }] };
  if (has("calendar", "what time", "what date", "today's date")) {
    return { reply: "Here's the calendar.", actions: [{ name: "open_calendar" }] };
  }

  for (const accent of site.accents) {
    if (q.includes(accent.name.toLowerCase()) && has("colour", "color", "accent", "theme")) {
      return { reply: `Switching to ${accent.name}.`, actions: [{ name: "set_accent", args: { accent: accent.id } }] };
    }
  }

  const app = APPS.find(
    (a) => q.includes(a.title.toLowerCase()) || a.keywords.some((k) => k.length > 3 && q.includes(k)),
  );
  if (app && (open || has("where", "what is", "tell me about", "explain"))) {
    return { reply: `Opening ${app.title}.`, actions: [{ name: "open_app", args: { app: app.id } }] };
  }

  if (has("who", "about", "tell me about", "yourself")) {
    return { reply: `${site.name} is a software developer: ${site.tagline.toLowerCase()}. ${site.about.paragraphs[0]}`, actions: [] };
  }
  if (has("skill", "stack", "tech", "know")) {
    const names = site.skills.flatMap((g) => g.items.map((s) => s.name)).slice(0, 6).join(", ");
    return { reply: `${site.name} works mostly with ${names}. I can open the Skills app if you'd like.`, actions: [] };
  }
  if (has("hire", "available", "work with", "freelance")) {
    return { reply: `${site.availability.label}. ${site.availability.note}`, actions: [{ name: "open_app", args: { app: "contact" } }] };
  }

  return {
    reply: "I can open apps, projects and folders, or answer questions about the work. Try saying: show me the projects.",
    actions: [],
  };
}
