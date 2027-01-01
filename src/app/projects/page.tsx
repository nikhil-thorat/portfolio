import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import HangingLilies from "@/components/botanical/hanging-lilies";
import LilyGardenFooter from "@/components/botanical/lily-garden-footer";
import Header from "@/components/header";
import { Icon } from "@/components/icon";
import Projects from "@/components/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Systems, developer tools, and experiments built by Nikhil Thorat, from in-memory C databases to distributed Go services.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects | Nikhil Thorat",
    description:
      "Systems, developer tools, and experiments built by Nikhil Thorat, from in-memory C databases to distributed Go services.",
    url: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--surface-ground)]">
      <HangingLilies compact withPerch={false} />

      <main className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-6 sm:px-10 xl:px-14">
        <Header active="projects" />

        <div className="max-w-[820px] pt-2">
          <Link
            href="/"
            data-reveal
            className="link-editorial group inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <Icon
              icon={ArrowLeft02Icon}
              size={14}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>Back home</span>
          </Link>

          <Projects headingAs="h1" />
        </div>
      </main>

      <LilyGardenFooter compact withPerch={false} />
    </div>
  );
}
