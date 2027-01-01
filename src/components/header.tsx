import Link from "next/link";
import { LilyMark } from "@/components/botanical/lily-mark";
import { PROFILE } from "@/data/profile";

export default function Header({
  active,
}: {
  active?: "projects" | "writing";
}) {
  return (
    <header className="relative z-30 flex items-center justify-between py-8 sm:py-11">
      <Link
        href="/"
        aria-label={`${PROFILE.name} Home`}
        className="group inline-flex items-center gap-3 rounded-full focus-visible:outline-offset-4"
      >
        <LilyMark className="h-9 w-9 transition-transform duration-500 ease-out group-hover:rotate-12 sm:h-10 sm:w-10" />
        <span className="font-signature text-[1.75rem] font-normal leading-none tracking-normal text-[var(--ink-primary)] sm:text-[2rem]">
          {PROFILE.name}
        </span>
      </Link>

      <nav
        aria-label="Primary"
        className="flex items-center gap-6 pr-28 text-sm sm:gap-8 sm:pr-48 lg:pr-56"
      >
        <Link
          href="/projects"
          className={`link-editorial font-normal ${
            active === "projects"
              ? "text-[var(--ink-primary)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Projects
        </Link>
        <Link
          href="/blogs"
          className={`link-editorial font-normal ${
            active === "writing"
              ? "text-[var(--ink-primary)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Thoughts
        </Link>
      </nav>
    </header>
  );
}
