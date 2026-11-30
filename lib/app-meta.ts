import type { IconType } from "react-icons";
import {
  PiBriefcaseDuotone,
  PiChatCenteredTextDuotone,
  PiEnvelopeSimpleDuotone,
  PiFilePdfDuotone,
  PiFlaskDuotone,
  PiFolderOpenDuotone,
  PiFolderSimpleDuotone,
  PiImagesDuotone,
  PiGaugeDuotone,
  PiGearSixDuotone,
  PiHeadphonesDuotone,
  PiMicrophoneStageDuotone,
  PiNewspaperDuotone,
  PiNotePencilDuotone,
  PiPaperPlaneTiltDuotone,
  PiTerminalWindowDuotone,
  PiUserCircleDuotone,
} from "react-icons/pi";

export type AppId =
  | "about"
  | "projects"
  | "skills"
  | "experience"
  | "contact"
  | "terminal"
  | "notes"
  | "settings"
  | "cv"
  | "files"
  | "photos"
  | "writing"
  | "podcast"
  | "labs"
  | "leavenote"
  | "newsletter"
  | "webinar";

/** Height of the taskbar in px. Windows never go underneath it. */
export const TASKBAR_H = 52;

export interface AppMeta {
  id: AppId;
  /** Name on the desktop, taskbar and Start menu. */
  title: string;
  /** Shown dimmed next to the window title, like a path or file name. */
  file: string;
  icon: IconType;
  /** Tile colour behind the icon, and the icon colour. */
  tile: string;
  fg: string;
  /** Default window size. */
  w: number;
  h: number;
  /** Extra words that make the app easier to find in search. */
  keywords: string[];
}

export const APPS: AppMeta[] = [
  {
    id: "about",
    title: "About",
    file: "System \\ About",
    icon: PiUserCircleDuotone,
    tile: "#2f7f8f",
    fg: "#e9fbfa",
    w: 720,
    h: 600,
    keywords: ["me", "bio", "who", "specs", "profile"],
  },
  {
    id: "projects",
    title: "Projects",
    file: "C:\\priime\\projects",
    icon: PiFolderOpenDuotone,
    tile: "#f2b632",
    fg: "#2b1d00",
    w: 900,
    h: 580,
    keywords: ["work", "portfolio", "explorer", "files", "apps"],
  },
  {
    id: "skills",
    title: "Skills",
    file: "Task Manager",
    icon: PiGaugeDuotone,
    tile: "#c2410c",
    fg: "#fff3ee",
    w: 780,
    h: 560,
    keywords: ["stack", "tech", "tools", "languages", "task manager"],
  },
  {
    id: "experience",
    title: "Experience",
    file: "work-history.log",
    icon: PiBriefcaseDuotone,
    tile: "#047857",
    fg: "#f6fbe9",
    w: 720,
    h: 580,
    keywords: ["jobs", "career", "resume", "education", "history"],
  },
  {
    id: "contact",
    title: "Contact",
    file: "New message",
    icon: PiEnvelopeSimpleDuotone,
    tile: "#500724",
    fg: "#fff0f6",
    w: 820,
    h: 540,
    keywords: ["email", "hire", "message", "reach", "social"],
  },
  {
    id: "terminal",
    title: "Terminal",
    file: "pwsh",
    icon: PiTerminalWindowDuotone,
    tile: "#0d1a20",
    fg: "#f2b632",
    w: 740,
    h: 460,
    keywords: ["shell", "command", "powershell", "cli"],
  },
  {
    id: "notes",
    title: "Notepad",
    file: "readme.txt",
    icon: PiNotePencilDuotone,
    tile: "#e9e0c8",
    fg: "#3a3322",
    w: 580,
    h: 440,
    keywords: ["readme", "notepad", "text"],
  },
  {
    id: "settings",
    title: "Settings",
    file: "Settings",
    icon: PiGearSixDuotone,
    tile: "#5b6d7a",
    fg: "#eef5f8",
    w: 800,
    h: 560,
    keywords: ["theme", "accent", "personalize", "dim", "widgets"],
  },
  {
    id: "files",
    title: "File Explorer",
    file: "This PC",
    icon: PiFolderSimpleDuotone,
    tile: "#e9a92c",
    fg: "#2b1d00",
    w: 940,
    h: 600,
    keywords: [
      "files",
      "folders",
      "explorer",
      "documents",
      "browse",
      "testimonials",
      "pictures",
    ],
  },
  {
    id: "photos",
    title: "Photos",
    file: "Photos",
    icon: PiImagesDuotone,
    tile: "#3a7bd5",
    fg: "#eef5ff",
    w: 900,
    h: 620,
    keywords: ["testimonials", "reviews", "pictures", "images", "gallery"],
  },
  {
    id: "writing",
    title: "Writing",
    file: "Blog and articles",
    icon: PiNewspaperDuotone,
    tile: "#1e40af",
    fg: "#eef5ff",
    w: 960,
    h: 640,
    keywords: ["blog", "articles", "posts", "read", "essays"],
  },
  {
    id: "podcast",
    title: "Podcast",
    file: "Podcast",
    icon: PiMicrophoneStageDuotone,
    tile: "#1db954",
    fg: "#04120a",
    w: 1040,
    h: 660,
    keywords: ["audio", "episodes", "listen", "show", "spotify"],
  },
  {
    id: "labs",
    title: "Labs",
    file: "Experiments",
    icon: PiFlaskDuotone,
    tile: "#4a1d96",
    fg: "#f6efff",
    w: 760,
    h: 580,
    keywords: ["experiments", "prototype", "testing"],
  },
  {
    id: "leavenote",
    title: "Leave a note",
    file: "Note drop box",
    icon: PiChatCenteredTextDuotone,
    tile: "#d98c2b",
    fg: "#2b1700",
    w: 560,
    h: 560,
    keywords: ["message", "feedback", "idea", "todo", "drop"],
  },
  {
    id: "newsletter",
    title: "Newsletter",
    file: "Join the list",
    icon: PiPaperPlaneTiltDuotone,
    tile: "#d81b60",
    fg: "#fff0f6",
    w: 560,
    h: 520,
    keywords: ["subscribe", "email", "mail", "weekly", "join"],
  },
  {
    id: "webinar",
    title: "Webinar",
    file: "Programming in the Age of AI",
    icon: PiHeadphonesDuotone,
    tile: "#4f46e5",
    fg: "#eef0ff",
    w: 700,
    h: 680,
    keywords: ["register", "registration", "event", "audio", "build behind the code", "free", "december"],
  },
  {
    id: "cv",
    title: "CV",
    file: "priime-cv.pdf",
    icon: PiFilePdfDuotone,
    tile: "#ff0000",
    fg: "#fff1f1",
    w: 780,
    h: 660,
    keywords: ["resume", "pdf", "download", "curriculum"],
  },
];

export const getApp = (id: AppId): AppMeta =>
  APPS.find((app) => app.id === id) as AppMeta;
