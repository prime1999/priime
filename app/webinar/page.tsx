import type { Metadata } from "next";
import Desktop from "@/components/os/Desktop";
import { site } from "@/data/site";

const w = site.webinar;
const url = `${site.url}/webinar`;
const description = `${w.format} on ${w.dates}. ${w.intro}`;

export const metadata: Metadata = {
  title: `${w.name} | ${w.host} webinar`,
  description,
  alternates: { canonical: url },
  openGraph: { title: w.name, description, url, type: "website", images: [`${site.url}${site.avatar}`] },
  twitter: { card: "summary", title: w.name, description },
};

/** The shareable registration link: the desktop with the Webinar window already open. */
export default function WebinarPage() {
  return <Desktop openApp="webinar" skipIntro />;
}
