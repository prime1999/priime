"use client";

import Portal from "./Portal";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  PiArrowSquareOutBold,
  PiClockCounterClockwiseBold,
  PiCornersOutBold,
  PiDownloadSimpleBold,
  PiGearSixBold,
  PiGithubLogoBold,
  PiGlobeBold,
  PiImagesBold,
  PiLightningBold,
  PiLinkedinLogoBold,
  PiLockKeyBold,
  PiPaletteBold,
  PiXLogoBold,
  PiWhatsappLogoBold,
} from "react-icons/pi";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { site, type SocialId } from "@/data/site";
import { APPS } from "@/lib/app-meta";
import { isFullscreenSupported, toggleFullscreen } from "@/lib/fullscreen";
import { usePanel } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";
import { useSettings } from "@/lib/settings";

type GroupName = "Apps" | "Projects" | "Testimonials" | "Skills" | "Links" | "Settings";

interface Entry {
  key: string;
  group: GroupName;
  title: string;
  hint?: string;
  icon: IconType;
  /** Tile colours for apps. */
  tile?: { bg: string; fg: string };
  keywords?: string[];
  run: () => void;
}

const RECENT_KEY = "priime:recent-searches";
const SOCIAL_ICONS: Partial<Record<SocialId, IconType>> = {
  github: PiGithubLogoBold,
  linkedin: PiLinkedinLogoBold,
  x: PiXLogoBold,
  whatsapp: PiWhatsappLogoBold,
};

/** Wraps the part of `text` that matches `query`. */
function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-sun/30 px-px text-inherit">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

export default function SearchPanel() {
  const { panel, closePanel, query, setQuery, openApp, lock } = useOS();
  const { update, settings } = useSettings();
  const { ref, mounted } = usePanel(panel === "search");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"));
    } catch {
      setRecent([]);
    }
  }, [panel]);

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = [];

    for (const app of APPS) {
      list.push({
        key: `app-${app.id}`,
        group: "Apps",
        title: app.title,
        hint: "App",
        icon: app.icon,
        tile: { bg: app.tile, fg: app.fg },
        keywords: app.keywords,
        run: () => openApp(app.id),
      });
    }

    for (const project of site.projects) {
      list.push({
        key: `project-${project.id}`,
        group: "Projects",
        title: project.name,
        hint: project.summary,
        icon: APPS.find((a) => a.id === "projects")!.icon,
        tile: { bg: project.color, fg: "#1a1300" },
        keywords: [...project.stack, project.type, project.year],
        run: () => openApp("projects", { projectId: project.id }),
      });
    }

    for (const show of site.podcasts) {
      list.push({
        key: `podcast-${show.id}`,
        group: "Apps",
        title: show.title,
        hint: "Podcast",
        icon: APPS.find((a) => a.id === "podcast")!.icon,
        tile: { bg: "#1db954", fg: "#04120a" },
        keywords: ["podcast", "listen", "episodes", "audio"],
        run: () => openApp("podcast", { show: show.id }),
      });
    }

    site.testimonials.forEach((t, i) => {
      list.push({
        key: `testimonial-${t.id}`,
        group: "Testimonials",
        title: t.name || `Testimonial ${i + 1}`,
        hint: [t.role, t.quote].filter(Boolean).join(". ") || "Testimonial image",
        icon: PiImagesBold,
        tile: { bg: "#3a7bd5", fg: "#eef5ff" },
        keywords: ["testimonial", "review", "feedback", ...(t.role ? [t.role] : [])],
        run: () => openApp("photos", { set: "testimonials", index: i }),
      });
    });

    for (const group of site.skills) {
      for (const skill of group.items) {
        list.push({
          key: `skill-${skill.name}`,
          group: "Skills",
          title: skill.name,
          hint: group.group,
          icon: PiLightningBold,
          tile: { bg: "#e8623c", fg: "#fff3ee" },
          run: () => openApp("skills"),
        });
      }
    }

    list.push({
      key: "link-cv",
      group: "Links",
      title: "Download CV",
      hint: "PDF",
      icon: PiDownloadSimpleBold,
      keywords: ["resume", "curriculum", "pdf"],
      run: () => {
        const a = document.createElement("a");
        a.href = site.cv.file;
        a.download = site.cv.downloadName;
        a.click();
      },
    });
    list.push({
      key: "link-email",
      group: "Links",
      title: "Send an email",
      hint: site.email,
      icon: PiArrowSquareOutBold,
      keywords: ["contact", "mail", "hire"],
      run: () => openApp("contact"),
    });
    for (const social of site.socials) {
      list.push({
        key: `link-${social.id}`,
        group: "Links",
        title: social.label,
        hint: social.handle,
        icon: SOCIAL_ICONS[social.id] ?? PiGlobeBold,
        run: () => window.open(social.href, "_blank", "noopener,noreferrer"),
      });
    }

    for (const accent of site.accents) {
      list.push({
        key: `accent-${accent.id}`,
        group: "Settings",
        title: `Use ${accent.name} accent`,
        hint: "Personalization",
        icon: PiPaletteBold,
        keywords: ["colour", "color", "theme", "accent"],
        run: () => update({ accent: accent.id }),
      });
    }
    list.push(
      {
        key: "set-open",
        group: "Settings",
        title: "Open Settings",
        hint: "Personalization, widgets, motion",
        icon: PiGearSixBold,
        keywords: ["dim", "wallpaper", "brightness", "motion"],
        run: () => openApp("settings"),
      },
      {
        key: "set-widgets",
        group: "Settings",
        title: settings.widgets ? "Hide desktop widgets" : "Show desktop widgets",
        hint: "Desktop",
        icon: PiGearSixBold,
        run: () => update({ widgets: !settings.widgets }),
      },
      ...(isFullscreenSupported()
        ? [
            {
              key: "set-fullscreen",
              group: "Settings" as GroupName,
              title: "Toggle full screen",
              hint: "Esc leaves full screen",
              icon: PiCornersOutBold,
              keywords: ["fullscreen", "maximize", "immersive"],
              run: () => void toggleFullscreen(),
            },
          ]
        : []),
      {
        key: "set-lock",
        group: "Settings",
        title: "Lock screen",
        hint: "Sign out",
        icon: PiLockKeyBold,
        run: lock,
      },
    );

    return list;
  }, [openApp, update, lock, settings.widgets]);

  if (!mounted) return null;

  const searching = query.trim().length > 0;
  const suggested = entries.filter((e) => e.group === "Apps").slice(0, 6);
  const quick = entries.filter((e) => ["link-cv", "link-email", "set-lock"].includes(e.key));

  const remember = () => {
    const q = query.trim();
    if (q.length < 2) return;
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 4);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const choose = (entry: Entry) => {
    remember();
    closePanel();
    entry.run();
  };

  const renderItem = (entry: Entry) => {
    const Icon = entry.icon;
    return (
      <CommandItem
        key={entry.key}
        value={`${entry.group} ${entry.title} ${entry.hint ?? ""}`}
        keywords={entry.keywords}
        onSelect={() => choose(entry)}
        className="gap-3 rounded-lg px-2.5 py-2 data-[selected=true]:bg-white/10 data-[selected=true]:text-fog"
      >
        <span
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10"
          style={entry.tile ? { background: entry.tile.bg, color: entry.tile.fg } : undefined}
        >
          <Icon className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            <Highlight text={entry.title} query={query} />
          </span>
          {entry.hint && <span className="block truncate text-xs text-fog/55">{entry.hint}</span>}
        </span>
      </CommandItem>
    );
  };

  const groups: GroupName[] = ["Apps", "Projects", "Testimonials", "Skills", "Links", "Settings"];

  return (
    <Portal>
      <div className="fixed inset-0 z-[55]" onPointerDown={closePanel} />
      <div className="pointer-events-none fixed inset-x-0 bottom-[60px] z-[60] flex justify-center px-2">
        <div ref={ref} role="dialog" aria-label="Search" className="mica mica-strong pointer-events-auto w-[min(660px,100%)] overflow-hidden rounded-xl">
          <Command
            loop
            className="bg-transparent text-fog"
            onKeyDown={(e) => e.key === "Escape" && closePanel()}
          >
            <CommandInput
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search apps, projects, skills and links"
              className="text-[15px]"
            />
            <CommandList className="scroll-thin max-h-[min(430px,55vh)] p-2">
              {searching ? (
                <>
                  <CommandEmpty className="py-3 text-center text-sm text-fog/60">
                    Nothing here matches &ldquo;{query.trim()}&rdquo;.
                  </CommandEmpty>
                  {groups.map((group) => {
                    const items = entries.filter((e) => e.group === group);
                    return items.length ? (
                      <CommandGroup
                        key={group}
                        heading={group}
                        className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fog/50"
                      >
                        {items.map(renderItem)}
                      </CommandGroup>
                    ) : null;
                  })}
                  <CommandGroup forceMount heading="Web" className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fog/50">
                    <CommandItem
                      forceMount
                      value={`web-search ${query}`}
                      onSelect={() => {
                        remember();
                        closePanel();
                        window.open(`https://www.google.com/search?q=${encodeURIComponent(query.trim())}`, "_blank", "noopener,noreferrer");
                      }}
                      className="gap-3 rounded-lg px-2.5 py-2 data-[selected=true]:bg-white/10 data-[selected=true]:text-fog"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10">
                        <PiGlobeBold className="size-[18px]" />
                      </span>
                      <span className="truncate text-sm">Search the web for &ldquo;{query.trim()}&rdquo;</span>
                    </CommandItem>
                  </CommandGroup>
                </>
              ) : (
                <>
                  {recent.length > 0 && (
                    <CommandGroup heading="Recent searches" className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fog/50">
                      {recent.map((r) => (
                        <CommandItem
                          key={r}
                          value={`recent ${r}`}
                          onSelect={() => setQuery(r)}
                          className="gap-3 rounded-lg px-2.5 py-2 data-[selected=true]:bg-white/10 data-[selected=true]:text-fog"
                        >
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10">
                            <PiClockCounterClockwiseBold className="size-[18px]" />
                          </span>
                          <span className="text-sm">{r}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                  <CommandGroup heading="Suggested" className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fog/50">
                    {suggested.map(renderItem)}
                  </CommandGroup>
                  <CommandGroup heading="Quick actions" className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fog/50">
                    {quick.map(renderItem)}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </div>
      </div>
    </Portal>
  );
}
