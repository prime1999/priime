/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EVERYTHING THE PORTFOLIO SHOWS LIVES IN THIS FILE.
 *
 *  Real:        your name, tagline, wallpaper and profile photo.
 *  Placeholder: everything else (marked "PLACEHOLDER"). Replace it freely.
 *
 *  Edit text, add or remove list items, then save. The desktop, the Start menu,
 *  the search bar, the terminal and the /cv page all read from here.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { AppId } from "@/lib/app-meta";

/* ───────────────────────────── types ───────────────────────────── */

export interface Project {
  id: string;
  name: string;
  /** Shown in the "Type" column, e.g. "Web app", "API", "Mobile app". */
  type: string;
  year: string;
  status: "Live" | "In progress" | "Archived";
  /** One line, shown in the list and in search. */
  summary: string;
  /** A few sentences, shown in the preview pane. */
  details: string;
  stack: string[];
  /** Colour of the project's file icon and preview tile. */
  color: string;
  links: { label: string; href: string }[];
}

export interface Skill {
  name: string;
  /** 1 (learning) to 5 (expert). Drives the percentage in the Skills app. */
  level: 1 | 2 | 3 | 4 | 5;
  years: number;
}

export interface Job {
  role: string;
  company: string;
  period: string;
  place: string;
  bullets: string[];
}

export type SocialId =
  | "github"
  | "linkedin"
  | "x"
  | "instagram"
  | "website"
  | "whatsapp";

export interface Testimonial {
  id: string;
  name?: string;
  role?: string;
  /** The words, used for the caption, search and the voice assistant. */
  quote?: string;
  /** The picture shown in the Photos viewer (a screenshot, a card, anything). */
  image: string;
}

export interface PodcastShow {
  /** Short id used in URLs, e.g. "priime-podcast". */
  id: string;
  title: string;
  author: string;
  description: string;
  /** The show's public RSS feed (from Spotify for Creators or any podcast host). */
  feedUrl: string;
  spotifyUrl?: string;
  appleUrl?: string;
  /** Optional: overrides the cover art in the feed. */
  cover?: string;
  /** Colour of the show header. */
  color: string;
}

export interface Lab {
  id: string;
  title: string;
  status: "Running" | "Paused" | "Graduated" | "Failed";
  started: string;
  summary: string;
  tried: string[];
  learned: string[];
  links: { label: string; href: string }[];
}

/** An icon on the desktop. `folder: true` draws a folder instead of the app's tile. */
export interface DesktopItem {
  app: AppId;
  label?: string;
  params?: Record<string, unknown>;
  folder?: boolean;
}

/* ───────────────────────────── content ───────────────────────────── */

export const site = {
  /* ── Identity (real) ── */
  name: "priime",
  /** Your public address. Used for links in RSS, emails and link previews. */
  url: "https://priime-space.vercel.app", // EDIT
  tagline: "Software developer, turning idea into systems",

  /** Used on the CV page and PDF. */
  fullName: "Yakubu Moshood", // PLACEHOLDER
  location: "Oyo, Nigeria", // PLACEHOLDER
  email: "codingprime23@gmail.com", // PLACEHOLDER
  phone: "+234 808 528 9675", // PLACEHOLDER

  /* ── Images (real). Replace the files in /public to change them. ── */
  wallpaper: "/wallpaper.jpg",
  /** Which part of the wallpaper stays in view on small screens ("x% y%"). */
  wallpaperFocus: "66% 30%",
  avatar: "/profile.jpg",

  /* ── CV. Replace /public/cv/priime-cv.pdf with your own file (see README). ── */
  cv: {
    file: "/cv/priime-cv.pdf",
    downloadName: "priime-cv.pdf",
  },

  /** true = the site goes full screen the moment a visitor signs in. Esc or the X leaves it. */
  fullscreenOnSignIn: false,

  /* ── Availability chip (taskbar, desktop card) ── */
  availability: {
    open: true,
    label: "Open to work",
    note: "Taking on freelance projects and full-time roles.", // PLACEHOLDER
  },

  /* ── Sticky note on the desktop ── */
  note: "hi, i'm priime.\nPress Ctrl + K to find anything here.",

  /* ── "Now" card on the desktop ── */
  now: [
    {
      label: "Building",
      value: "A mcp server for finding and acting on opportunities",
    }, // PLACEHOLDER
    { label: "Learning", value: "Rust, one weekend at a time" }, // PLACEHOLDER
    { label: "Reading", value: "Designing Data-Intensive Applications" }, // PLACEHOLDER
  ],

  /* ── Desktop icons, in this order. A folder item opens File Explorer at that path. ── */
  desktopItems: [
    { app: "about" },
    { app: "files" },
    { app: "projects" },
    { app: "writing" },
    { app: "podcast" },
    { app: "labs" },
    {
      app: "files",
      label: "Testimonials",
      params: { path: "/Testimonials" },
      folder: true,
    },
    { app: "skills" },
    { app: "experience" },
    { app: "contact" },
    { app: "leavenote" },
    { app: "webinar" },
    { app: "newsletter" },
    { app: "cv" },
    { app: "terminal" },
    { app: "notes" },
  ] as DesktopItem[],
  /** Apps pinned to the taskbar. */
  taskbarApps: [
    "files",
    "writing",
    "podcast",
    "projects",
    "terminal",
    "contact",
  ] as AppId[],

  /* ── Sign-in screen ── */
  signIn: {
    /** true: visitors type the current year (the hint is shown). false: just a Sign in button. */
    requirePassword: true,
  },

  /* ── Voice assistant (top centre). Needs GEMINI_API_KEY, see README. ── */
  assistant: {
    name: "Ask priime",
    greeting:
      "Hi, I'm priime's assistant. Ask me about the work, or tell me what to open.",
  },

  /* ── About ── */
  about: {
    paragraphs: [
      // PLACEHOLDER
      "I build software that takes a loose idea and turns it into something people can rely on every day: clear data models, dependable back ends and interfaces that stay out of the way.",
      "I like small teams, short feedback loops and problems where the first version has to work in the real world, not just in a demo.",
    ],
    /** Shown like Windows' "Device specifications". */
    specs: [
      { label: "Device name", value: "priime" },
      { label: "Role", value: "Software developer" },
      { label: "Location", value: "Oyo, Nigeria" }, // PLACEHOLDER
      { label: "Experience", value: "3 years" }, // PLACEHOLDER
      {
        label: "Main stack",
        value: "TypeScript, React, Node.js, PostgreSQL, Rust",
      }, // PLACEHOLDER
      { label: "Languages", value: "English" }, // PLACEHOLDER
      { label: "Fuel", value: "Strong coffee, loud music" }, // PLACEHOLDER
    ],
    howIWork: [
      // PLACEHOLDER
      {
        title: "Start with the data.",
        text: "Most bugs are a model that doesn't match reality. I sort that out first.",
      },
      {
        title: "Ship early.",
        text: "A rough version in front of real users beats a perfect one in my head.",
      },
      {
        title: "Leave it readable.",
        text: "Whoever opens the code next, including me, should not need a guide.",
      },
    ],
  },

  /* ── Skills (Task Manager style) ── */
  skills: [
    {
      group: "Front end",
      items: [
        { name: "React", level: 3, years: 3 },
        { name: "Next.js", level: 3, years: 3 },
        { name: "TypeScript", level: 3, years: 3 },
        { name: "Tailwind CSS", level: 5, years: 3 },
      ] as Skill[],
    },
    {
      group: "Back end",
      items: [
        { name: "Node.js", level: 5, years: 2 },
        { name: "PostgreSQL", level: 4, years: 2 },
        { name: "REST and GraphQL APIs", level: 4, years: 2 },
        { name: "Rust", level: 1, years: -1 },
      ] as Skill[],
    },
    {
      group: "Tools",
      items: [
        { name: "Git and GitHub", level: 5, years: 3 },
        { name: "Docker", level: 3, years: 1 },
        { name: "CI/CD", level: 3, years: 1 },
      ] as Skill[],
    },
  ],
  /** "Startup apps" tab: what you're learning. impact = how much time it takes. */
  learning: [
    { name: "Rust", impact: "High" },
    { name: "System design", impact: "Medium" },
    { name: "Kubernetes", impact: "Low" },
  ] as { name: string; impact: "Low" | "Medium" | "High" }[],

  /* ── Experience ── */
  experience: [
    {
      role: "Senior Software Developer",
      company: "Uprix",
      period: "2026 to now",
      place: "Remote",
      bullets: [
        "Leading the rebuild of the core product, cutting page load time by half.",
        "Designed the billing and reporting back end used by every customer.",
        "Mentoring three developers and introduced code review guidelines.",
        "Built the first version of the uprix result room dashboard (A 90 days accountability challenge system to help participants get real result).",
        "Currently working on a more advanced result-room workspace to have more features and systems with millions of users",
        "Building Xelite (An online workspace for teaching graphics design, take exams and projects and also get certified)",
      ],
    },
    {
      role: "Software Developer",
      company: "Machito Gadgets",
      period: "2024 to 2024",
      place: "Lagos, Nigeria",
      bullets: ["Worked on the ecommerce site used by more than 1,000 people."],
    },
    {
      role: "Junior Developer",
      company: "Mublink",
      period: "2022 to 2023",
      place: "Lagos, Nigeria",
      bullets: ["Built websites and web applications for various clients."],
    },
  ] as Job[],
  education: [
    {
      school: "University of Ibadan",
      degree: "B.Sc. Mathematics",
      period: "2024 to 2027",
    },
  ],

  /* ── Projects (File Explorer style) ── */
  projects: [
    {
      id: "sendmail",
      name: "SendMail",
      type: "Website",
      year: "2025",
      status: "Live",
      summary: "Sending mails to our future self.",
      details:
        "A simple website for sending emails to our future self. It allows users to compose and schedule emails to be sent at a later date, providing a unique way to communicate with oneself or others in the future.",
      stack: ["Next.js", "Appwrite"],
      color: "#d81b60",
      links: [
        {
          label: "Live Demo",
          href: "https://send-mail-pink.vercel.app/",
        },
        { label: "Source", href: "https://github.com/prime1999/sendMail" },
      ],
    },
    {
      id: "virel",
      name: "Virel",
      type: "Chat app",
      year: "2026",
      status: "In progress",
      summary: "Create a sales assistant to handle sales and payment",
      details:
        "Virel helps enterpreneurs to create a sales assistant that can handle sales and payment. It allows users to set up a virtual assistant that can interact with customers, create shops, process orders, and manage payments, providing a seamless sales experience. (Not yet fully in production)",
      stack: ["Nextjs", "Supabase", "WebSockets"],
      color: "#1db954",
      links: [
        { label: "Live site", href: "https://example.com" },
        { label: "Source", href: "https://github.com/prime1999/virelPay" },
      ],
    },
    {
      id: "route-mcp",
      name: "Route MCP Server",
      type: "MCP Server",
      year: "2026",
      status: "In progress",
      summary:
        "An opensource MCP server for finding and acting on opportunities.",
      details:
        "An opensource MCP server that allows users to find and act on opportunities. It provides a platform for users to connect, collaborate, and share information, enabling them to discover new opportunities and take action on them effectively.",
      stack: ["TypeScript", "Node.js", "PostgreSQL"],
      color: "#ff0000",
      links: [
        { label: "Live site", href: "https://route-seven-eosin.vercel.app/" },
        {
          label: "GitHub",
          href: "https://github.com/prime1999/Route",
        },
      ],
    },
    {
      id: "audiolift",
      name: "Audiolift",
      type: "Website",
      year: "2025",
      status: "Live",
      summary: "An online platform for extracting audios from video contents.",
      details:
        "Extract audio from video content with ease. Audiolift allows users to upload video files and extract the audio tracks, providing a simple and efficient way to obtain audio content from various video sources.",
      stack: ["React", "ffmpeg"],
      color: "#f2b632",
      links: [
        {
          label: "Live Demo",
          href: "https://audio-lift.vercel.app/",
        },
        {
          label: "GitHub",
          href: "https://github.com/prime1999/AudioLift",
        },
      ],
    },
    // {
    //   id: "crelopay",
    //   name: "Crelopay",
    //   type: "Website",
    //   year: "2026",
    //   status: "Live",
    //   summary:
    //     "An online platform for users to recieve payments simlessly using crypto wallets.",
    //   details:
    //     "Create your service or product and recieve payments from your customers using crypto wallets. Crelopay give users a payment link to receive money for there services and also gives the payers an evidence of payment.",
    //   stack: ["Nextjs", "Solidity"],
    //   color: "#4a1d96",
    //   links: [
    //     {
    //       label: "Live Demo",
    //       href: "https://crelo-pay.vercel.app/",
    //     },
    //     {
    //       label: "GitHub",
    //       href: "https://github.com/prime1999/CreloPay",
    //     },
    //   ],
    // },
    // {
    //   id: "cinder",
    //   name: "Cinder",
    //   type: "Website",
    //   year: "2026",
    //   status: "Live",
    //   summary: "An online crypto ticketing platform for events and concerts.",
    //   details:
    //     "Create your event and sell tickets to your customers using crypto wallets. Cinder takes care of the sales, payers come to the platform and search for the event, buy ticket and get a NFT in there wallet and also get there ticket barcode for scan through at the event gate",
    //   stack: ["Nextjs", "Solidity"],
    //   color: "#1db954",
    //   links: [
    //     {
    //       label: "GitHub",
    //       href: "https://github.com/prime1999/Cinder",
    //     },
    //     {
    //       label: "Live Demo",
    //       href: "https://cinder-three.vercel.app/",
    //     },
    //   ],
    // },
  ] as Project[],

  /* ── Podcasts: add as many shows as you like. Episodes load from each RSS feed. ── */
  podcasts: [
    // PLACEHOLDER: paste your real feed address from your podcast host
    {
      id: "priime-podcast",
      title: "The Priime Podcast",
      author: "priime",
      description:
        "Conversations and solo notes on building software, systems and ideas.",
      feedUrl: "https://example.com/podcast/feed.xml",
      spotifyUrl: "",
      appleUrl: "",
      color: "#1f6b4a",
    },
  ] as PodcastShow[],

  /* ── Labs: experiments. One is enough to start. ── */
  labs: [
    {
      id: "Route",
      title: "Opportunity infrastructure for AI agents",
      status: "Running",
      started: "Oct 2026",
      summary:
        "Building an open-source, agent-agnostic MCP server that helps AI agents discover, retrieve, prepare for, and save opportunities.",
      tried: [
        "Integrated RemoteOK for job discovery and Devpost for hackathon discovery.",
        "Built tools for searching, retrieving, preparing for, and saving opportunities.",
        "Exposed the server through MCP Streamable HTTP for integration with compatible AI clients.",
      ],
      learned: [
        "Opportunity discovery is only the beginning; agents also need reliable context to help users act on what they find.",
        "Reusable infrastructure lets developers build opportunity-aware AI applications without rebuilding the underlying discovery layer.",
      ],
      links: [{ label: "Source", href: "https://github.com/prime1999/Route" }],
    },
  ] as Lab[],

  /* ── Notes: things you pin for visitors to see, shown above the drop box ── */
  pinnedNotes: [
    "Next article: how HTTP requests work.",
    "Looking for people to test ROUTE.",
  ],

  /* ── Newsletter ── */
  newsletter: {
    name: "The Priime Letter",
    blurb:
      "New blog posts once or twice a week, and an article every two weeks. No spam, one click to leave.",
    topics: [
      { id: "blog", label: "Blog posts", note: "Once or twice a week" },
      { id: "articles", label: "Articles", note: "Every two weeks" },
    ],
  },

  /* ── Webinar registration (the Webinar app and the /webinar link) ──
   *  The questionnaire is defined here. Change a label and both the form and
   *  the server check follow. Keep the ids: they are what gets saved.
   */
  webinar: {
    /** Saved with every registration, so one table can hold many events. */
    eventId: "programming in the age of AI",
    /** The flyer's details. These feed the confirmation email. */
    title: "Programming in the Age of AI",
    pageUrl: "https://priime-space.vercel.app/webinar",
    time: "7:00 PM",
    /** Add a zone such as "WAT" if you want it shown after the time. The flyer doesn't give one. */
    timezone: "",
    location: "Online \u00b7 Google Meet",
    summary:
      "A live 3-day webinar on what programming really is, software engineering and the future of building software.",
    bigQuestion:
      "What does it mean to understand programming and build software beyond simply writing code?",
    days: [
      { day: "Day 1", topic: "Understanding Programming" },
      { day: "Day 2", topic: "Understanding Software as a system" },
      { day: "Day 3", topic: "Beyond Writing Code" },
    ],
    quote: "The art of programming is the art of organizing complexity.",
    /** Shown under the quote. Leave empty for an unattributed line. */
    quoteBy:
      "Edsger W. Dijkstra, \u201cNotes on Structured Programming\u201d (1972)",
    name: "Programming in the Age of AI",
    host: "Priime",
    dates: "December 18\u201320, 2026",
    format: "Online audio webinar",
    price: "Free registration",
    intro:
      "Three days of audio sessions on how real software gets built, from first line of code to systems that hold up.",
    levels: [
      { id: "new", label: "I'm completely new to programming." },
      { id: "learning", label: "I'm currently learning to code." },
      { id: "self-taught", label: "I'm a self-taught developer." },
      {
        id: "student",
        label: "I'm a computer science/software engineering student.",
      },
      { id: "working", label: "I'm a working software developer." },
      { id: "other", label: "Other." },
    ],
    experience: [
      { id: "not-started", label: "I haven't started yet." },
      { id: "lt-6m", label: "Less than 6 months." },
      { id: "6m-1y", label: "6 months \u2013 1 year." },
      { id: "1-2y", label: "1\u20132 years." },
      { id: "3-5y", label: "3\u20135 years." },
      { id: "5y-plus", label: "More than 5 years." },
    ],
    topics: [
      {
        id: "problem-solving",
        label: "Understanding programming and problem-solving.",
      },
      {
        id: "real-world",
        label: "Understanding how real-world software works.",
      },
      { id: "architecture", label: "Software architecture and system design." },
      { id: "better-dev", label: "Becoming a better software developer." },
      { id: "ai", label: "Using AI effectively as a developer." },
    ],
    sources: [
      { id: "linkedin", label: "LinkedIn" },
      { id: "x", label: "X (Twitter)" },
      { id: "whatsapp", label: "WhatsApp" },
      { id: "instagram", label: "Instagram" },
      { id: "facebook", label: "Facebook" },
      { id: "friend", label: "A friend or colleague" },
      { id: "website", label: "Priime website" },
      { id: "other", label: "Other" },
    ],
    /** Registrants are sent here after signing up. Digits only, with country code. */
    whatsappNumber: "2347068280718",
    /** {name} becomes the registrant's name (second word if they gave two). */
    whatsappMessage:
      "Hi Priime, it's {name}. I just registered for Programming in the Age of AI (December 18\u201320, 2026). I would like to be added to the whatsapp group.",
    newsletterConsent:
      "Receive articles, insights and resources about programming, software development and engineering. Be among the first to hear about new learning opportunities from Priime. You can unsubscribe at any time.",
  },

  /* ── Testimonials: the Testimonials folder in File Explorer opens them in Photos ── */
  testimonials: [
    // PLACEHOLDER: replace the images in /public/testimonials (screenshots work great)
    {
      id: "t1",
      image: "/testimonials/testimonial-1.jpeg",
    },
    {
      id: "t2",

      image: "/testimonials/testimonial-2.jpeg",
    },
    {
      id: "t3",

      image: "/testimonials/testimonial-3.jpeg",
    },
    {
      id: "t4",

      image: "/testimonials/testimonial-4.jpeg",
    },
    {
      id: "t5",

      image: "/testimonials/testimonial-5.jpeg",
    },
    {
      id: "t6",

      image: "/testimonials/testimonial-6.jpeg",
    },
  ] as Testimonial[],

  /* ── Links (Contact app, search, terminal) ── */
  socials: [
    // PLACEHOLDER
    {
      id: "github",
      label: "GitHub",
      handle: "@prime1999",
      href: "https://github.com/prime1999",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "in/priime",
      href: "https://www.linkedin.com/in/priime/",
    },
    {
      id: "x",
      label: "X",
      handle: "@iminent_24",
      href: "https://x.com/iminent_24",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      handle: "+234 7068 280 718",
      href: "https://wa.me/2347068280718?text=Hi%20priime%2C%20I%20got%20your%20contact%20from%20your%20portfolio.",
    },
  ] as { id: SocialId; label: string; handle: string; href: string }[],

  contactIntro:
    "Tell me what you are trying to build. I read every message and reply within two working days.",

  /* ── Notepad (readme.txt) ── */
  readme: `Welcome to my desktop.

I'm priime, a software developer who likes turning rough ideas into
systems people can rely on.

Things to try:
  - Open Projects to browse my work like files in Explorer.
  - Open Skills. Yes, it is a Task Manager.
  - Press Ctrl + K to search everything.
  - Open Terminal and type "help".
  - Grab my CV from the desktop.

You can type in this file too. It saves in your browser.
`, // PLACEHOLDER

  /* ── Accent colours offered in Settings ── */
  accents: [
    { id: "sun", name: "Sun", value: "#f2b632" },
    { id: "persimmon", name: "Persimmon", value: "#ff0000" },
    { id: "lagoon", name: "Lagoon", value: "#1e40af" },
    { id: "rose", name: "Rose", value: "#d81b60" },
    { id: "moss", name: "Moss", value: "#1db954" },
  ],
};

export type Site = typeof site;
