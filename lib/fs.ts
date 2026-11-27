/**
 * The virtual file system File Explorer browses. It is built from data/site.ts,
 * so adding a project or a testimonial there adds a file here automatically.
 */
import { site } from "@/data/site";
import type { AppId } from "@/lib/app-meta";
import type { PostSummary } from "@/lib/writing";

export type FileKind = "pdf" | "text" | "image" | "project" | "link" | "app" | "audio" | "lab";

export type FsAction =
  | { type: "app"; app: AppId; params?: Record<string, unknown> }
  | { type: "link"; href: string }
  | { type: "download"; href: string; name: string };

export interface FsFile {
  type: "file";
  name: string;
  kind: FileKind;
  /** A short description shown in the "Type" column. */
  label: string;
  modified?: string;
  /** Thumbnail for pictures. */
  thumb?: string;
  /** Tint for project files. */
  color?: string;
  action: FsAction;
}

export interface FsFolder {
  type: "folder";
  name: string;
  children: (FsFolder | FsFile)[];
}

export type FsNode = FsFolder | FsFile;

/** The pictures the Photos app can show. */
export interface Picture {
  src: string;
  title: string;
  caption?: string;
}

export const PICTURES: Picture[] = [
  { src: site.wallpaper, title: "wallpaper.jpg", caption: "The desktop wallpaper." },
  { src: site.avatar, title: "profile.jpg", caption: `${site.name}, on the lock screen.` },
];

export const TESTIMONIAL_PICTURES: Picture[] = site.testimonials.map((t, i) => ({
  src: t.image,
  title: t.name || `Testimonial ${i + 1}`,
  caption: [t.role, t.quote].filter(Boolean).join(". ") || undefined,
}));

/** `posts` comes from /api/writing, so new posts show up as files automatically. */
export function buildFs(extra: { posts?: PostSummary[] } = {}): FsFolder {
  const posts = extra.posts ?? [];
  const documents: FsFile[] = [
    { type: "file", name: "priime-cv.pdf", kind: "pdf", label: "PDF document", action: { type: "app", app: "cv" } },
    { type: "file", name: "readme.txt", kind: "text", label: "Text document", action: { type: "app", app: "notes" } },
    { type: "file", name: "about.md", kind: "text", label: "Markdown file", action: { type: "app", app: "about" } },
    { type: "file", name: "work-history.log", kind: "text", label: "Log file", action: { type: "app", app: "experience" } },
    { type: "file", name: "skills.exe", kind: "app", label: "Application", action: { type: "app", app: "skills" } },
  ];

  const projects: FsFile[] = site.projects.map((p) => ({
    type: "file",
    name: `${p.name}.proj`,
    kind: "project",
    label: `${p.type}, ${p.status}`,
    modified: p.year,
    color: p.color,
    action: { type: "app", app: "projects", params: { projectId: p.id } },
  }));

  const postFile = (p: PostSummary): FsFile => ({
    type: "file",
    name: `${p.title}.md`,
    kind: "text",
    label: p.type === "blog" ? "Blog post" : "Article",
    modified: p.date,
    action: { type: "app", app: "writing", params: { slug: p.slug } },
  });

  const podcasts: FsFile[] = site.podcasts.map((s) => ({
    type: "file",
    name: `${s.title}.podcast`,
    kind: "audio",
    label: "Podcast",
    action: { type: "app", app: "podcast", params: { show: s.id } },
  }));

  const labs: FsFile[] = site.labs.map((l) => ({
    type: "file",
    name: `${l.title}.lab`,
    kind: "lab",
    label: `Experiment, ${l.status}`,
    modified: l.started,
    action: { type: "app", app: "labs" },
  }));

  const testimonials: FsFile[] = site.testimonials.map((t, i) => ({
    type: "file",
    name: `${t.name || `Testimonial ${i + 1}`}.jpg`,
    kind: "image",
    label: t.role || "Testimonial",
    thumb: t.image,
    action: { type: "app", app: "photos", params: { set: "testimonials", index: i } },
  }));

  const pictures: FsFile[] = PICTURES.map((p, i) => ({
    type: "file",
    name: p.title,
    kind: "image",
    label: "JPEG image",
    thumb: p.src,
    action: { type: "app", app: "photos", params: { set: "pictures", index: i } },
  }));

  const links: FsFile[] = [
    ...site.socials.map((s) => ({
      type: "file" as const,
      name: `${s.label}.url`,
      kind: "link" as const,
      label: "Internet shortcut",
      action: { type: "link" as const, href: s.href },
    })),
    { type: "file", name: "Email.url", kind: "link", label: "Internet shortcut", action: { type: "app", app: "contact" } },
  ];

  const downloads: FsFile[] = [
    { type: "file", name: site.cv.downloadName, kind: "pdf", label: "PDF document", action: { type: "download", href: site.cv.file, name: site.cv.downloadName } },
  ];

  return {
    type: "folder",
    name: "This PC",
    children: [
      { type: "folder", name: "Documents", children: documents },
      { type: "folder", name: "Projects", children: projects },
      {
        type: "folder",
        name: "Writing",
        children: [
          { type: "folder", name: "Blog", children: posts.filter((p) => p.type === "blog").map(postFile) },
          { type: "folder", name: "Articles", children: posts.filter((p) => p.type === "article").map(postFile) },
        ],
      },
      { type: "folder", name: "Podcast", children: podcasts },
      { type: "folder", name: "Labs", children: labs },
      { type: "folder", name: "Testimonials", children: testimonials },
      { type: "folder", name: "Pictures", children: pictures },
      { type: "folder", name: "Links", children: links },
      { type: "folder", name: "Downloads", children: downloads },
    ],
  };
}

/** "/Projects" -> the Projects folder. Returns null if the path doesn't exist. */
export function resolvePath(root: FsFolder, path: string): FsFolder | null {
  const parts = path.split("/").filter(Boolean);
  let node: FsFolder = root;
  for (const part of parts) {
    const next = node.children.find(
      (c): c is FsFolder => c.type === "folder" && c.name.toLowerCase() === part.toLowerCase(),
    );
    if (!next) return null;
    node = next;
  }
  return node;
}
