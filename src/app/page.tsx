import Blogs from "@/components/blogs";
import HangingLilies from "@/components/botanical/hanging-lilies";
import LilyGardenFooter from "@/components/botanical/lily-garden-footer";
import MetallicButterfly from "@/components/botanical/metallic-butterfly";
import Contact from "@/components/contact";
import GitHubActivity from "@/components/github-activity";
import IntroLoader from "@/components/intro-loader";
import Projects from "@/components/projects";
import Skills from "@/components/skills";
import StickyRail from "@/components/sticky-rail";
import { PROFILE } from "@/data/profile";

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--surface-ground)]">
      {/* Signature botanical monograph intro animation (once per session, reduced-motion safe) */}
      <IntroLoader />

      {/* Interactive hand-inked watercolor hanging lilies + big 3D metallic pink-blue butterfly */}
      <HangingLilies />
      <MetallicButterfly />

      {/* Wide 3-zone editorial layout: Sticky Left Rail | Center Content Stage | Right Flight Corridor */}
      <main className="relative z-10 mx-auto w-full max-w-[1480px] flex-1 px-6 sm:px-10 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(250px,22%)_minmax(0,52%)_minmax(255px,26%)] lg:gap-x-10 xl:gap-x-12">
          <StickyRail />

          <div className="min-w-0 pb-4 lg:pb-8">
            <Projects featuredOnly />
            <Skills />
            <GitHubActivity username={PROFILE.githubUsername} showMonths />
            <Blogs limit={2} showAllLink />
            <Contact />
          </div>

          {/* Dedicated right botanical flight corridor on desktop */}
          <div aria-hidden="true" className="hidden lg:block" />
        </div>
      </main>

      <LilyGardenFooter />
    </div>
  );
}
