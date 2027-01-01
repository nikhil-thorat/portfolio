"use client";

import Link from "next/link";
import {
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  GithubIcon,
} from "@hugeicons/core-free-icons";
import AutoVideo from "@/components/auto-video";
import { Icon } from "@/components/icon";
import projects, { type IProject } from "@/utils/projects";

function FlagshipPlate({
  project,
  index,
}: {
  project: IProject;
  index: number;
}) {
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const videoSrc = project.video ? `/videos/${project.video}` : null;
  const posterSrc = project.video
    ? `/videos/posters/${project.video.replace(/\.mp4$/, ".webp")}`
    : undefined;

  return (
    <article
      id={`project-${slug}`}
      data-reveal
      className="group/plate scroll-mt-14"
    >
      {videoSrc && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Inspect ${project.title} on GitHub`}
          data-scrub-scale
          data-butterfly-target="top-right"
          className="group/media relative block overflow-hidden rounded-2xl bg-[var(--surface-subtle)] p-2 transition-colors duration-300 hover:bg-[var(--surface-control)] sm:p-2.5"
        >
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
            <AutoVideo
              muted
              loop
              playsInline
              preload={index === 0 ? "auto" : "metadata"}
              src={videoSrc}
              poster={posterSrc}
              width={1920}
              height={1080}
              className="aspect-video w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/media:scale-[1.018]"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex translate-y-1.5 items-center gap-1.5 rounded-full bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-medium text-white opacity-0 transition-all duration-300 ease-out group-hover/media:translate-y-0 group-hover/media:opacity-100"
            >
              <Icon icon={GithubIcon} size={13} />
              <span>View repository</span>
              <Icon icon={ArrowUpRight01Icon} size={13} />
            </span>
          </div>
        </a>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
        <div className="shrink-0">
          <h3 className="font-display text-[1.95rem] font-bold leading-[1.08] tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[2.2rem]">
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial"
            >
              {project.title}
            </a>
          </h3>
          {project.highlight && (
            <p className="mt-1 text-[0.8125rem] font-normal tabular-nums text-[var(--ink-muted)]">
              {project.highlight}
            </p>
          )}
        </div>

        <p className="max-w-[54ch] text-[0.9375rem] font-light leading-[1.7] text-[var(--ink-body)]">
          {project.description}
        </p>
      </div>
    </article>
  );
}

function SecondaryPlate({ project }: { project: IProject }) {
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const videoSrc = project.video ? `/videos/${project.video}` : null;
  const posterSrc = project.video
    ? `/videos/posters/${project.video.replace(/\.mp4$/, ".webp")}`
    : undefined;

  return (
    <article
      id={`project-${slug}`}
      data-reveal
      className="group/plate flex flex-col scroll-mt-14"
    >
      {videoSrc && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Inspect ${project.title} on GitHub`}
          data-butterfly-target="top-right"
          className="group/media relative block overflow-hidden rounded-xl bg-[var(--surface-subtle)] p-1.5 transition-colors duration-300 hover:bg-[var(--surface-control)]"
        >
          <div className="relative overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white">
            <AutoVideo
              muted
              loop
              playsInline
              preload="metadata"
              src={videoSrc}
              poster={posterSrc}
              width={1920}
              height={1080}
              className="aspect-video w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/media:scale-[1.022]"
            />
          </div>
        </a>
      )}

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h3 className="font-display text-[1.6rem] font-bold leading-tight text-[var(--ink-primary)]">
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial"
            >
              {project.title}
            </a>
          </h3>
          {project.highlight && (
            <span className="text-[0.8125rem] font-normal tabular-nums text-[var(--ink-muted)]">
              {project.highlight}
            </span>
          )}
        </div>

        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} source on GitHub`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
        >
          <Icon icon={ArrowUpRight01Icon} size={14} />
        </a>
      </div>

      <p className="mt-2.5 text-[0.9rem] font-light leading-[1.68] text-[var(--ink-body)]">
        {project.description}
      </p>
    </article>
  );
}

export default function Projects({
  featuredOnly = false,
  headingAs = "h2",
}: {
  featuredOnly?: boolean;
  headingAs?: "h1" | "h2";
}) {
  const list = featuredOnly ? projects.filter((p) => p.featured) : projects;
  const flagships = list.slice(0, 2);
  const secondary = list.slice(2);
  const Heading = headingAs;

  return (
    <section
      id="projects"
      data-chapter
      className={
        headingAs === "h1"
          ? "scroll-mt-16 py-8 sm:py-12"
          : "scroll-mt-16 pt-8 pb-16 lg:pt-14 xl:pt-16 sm:pb-24"
      }
    >
      <div
        data-reveal
        className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-5"
      >
        <Heading
          className={
            headingAs === "h1"
              ? "font-display text-[clamp(2.5rem,4.5vw,3.5rem)] font-bold leading-[1.06] text-[var(--ink-primary)]"
              : "font-display text-[clamp(2.1rem,3.1vw,2.75rem)] font-bold leading-[1.08] text-[var(--ink-primary)]"
          }
        >
          Things I&apos;ve Built
        </Heading>

        {featuredOnly && (
          <Link
            href="/projects"
            className="link-editorial group inline-flex items-center gap-1.5 text-[0.875rem] font-normal text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <span>All {projects.length}</span>
            <Icon
              icon={ArrowRight02Icon}
              size={14}
              className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>

      <div className="mt-10 flex flex-col gap-16 sm:mt-12 sm:gap-20">
        {flagships.map((project, index) => (
          <FlagshipPlate key={project.github} project={project} index={index} />
        ))}
      </div>

      {secondary.length > 0 && (
        <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[var(--border-subtle)] pt-12 md:grid-cols-2 sm:mt-20 sm:pt-14">
          {secondary.map((project) => (
            <SecondaryPlate key={project.github} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
