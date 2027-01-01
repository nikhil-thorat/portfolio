import Link from "next/link";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import HangingLilies from "@/components/botanical/hanging-lilies";
import LilyGardenFooter from "@/components/botanical/lily-garden-footer";
import { LilyMark } from "@/components/botanical/lily-mark";
import Header from "@/components/header";
import { Icon } from "@/components/icon";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--surface-ground)]">
      <HangingLilies compact withPerch={false} />

      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-6 sm:px-10 xl:px-14">
        <Header />
      </div>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
        <div className="flex w-full max-w-lg flex-col items-center text-center">
          <h1
            aria-label="404"
            className="flex items-center justify-center gap-2 font-display text-[clamp(5.25rem,13vw,8.75rem)] font-bold leading-none tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            <span aria-hidden="true">4</span>
            <LilyMark className="inline-block h-[0.82em] w-[0.82em] shrink-0" />
            <span aria-hidden="true">4</span>
          </h1>

          <h2 className="mt-6 font-display text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
            Page not found.
          </h2>

          <p className="mt-3 max-w-md text-[0.95rem] leading-[1.7] text-[var(--ink-body)]">
            {"The route you requested doesn't exist or has moved. Return home to explore the portfolio."}
          </p>

          <Link
            href="/"
            className="btn-primary group mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
          >
            <Icon
              icon={ArrowLeft02Icon}
              size={15}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>Return home</span>
          </Link>
        </div>
      </main>

      <LilyGardenFooter compact withPerch={false} />
    </div>
  );
}
