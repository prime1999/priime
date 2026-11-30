import type { ComponentType } from "react";
import type { AppId } from "@/lib/app-meta";
import About from "./About";
import Contact from "./Contact";
import CvViewer from "./CvViewer";
import Experience from "./Experience";
import Labs from "./Labs";
import LeaveNote from "./LeaveNote";
import NewsletterApp from "./NewsletterApp";
import Podcast from "./Podcast";
import Writing from "./Writing";
import Explorer from "./Explorer";
import Notes from "./Notes";
import Photos from "./Photos";
import Projects from "./Projects";
import Settings from "./Settings";
import Skills from "./Skills";
import Terminal from "./Terminal";
import Webinar from "./Webinar";
import type { AppProps } from "./ui";

/** Which component renders inside each window. */
export const APP_COMPONENTS: Record<AppId, ComponentType<AppProps>> = {
  about: About,
  projects: Projects,
  skills: Skills,
  experience: Experience,
  contact: Contact,
  terminal: Terminal,
  notes: Notes,
  settings: Settings,
  cv: CvViewer,
  files: Explorer,
  photos: Photos,
  writing: Writing,
  podcast: Podcast,
  labs: Labs,
  leavenote: LeaveNote,
  newsletter: NewsletterApp,
  webinar: Webinar,
};
