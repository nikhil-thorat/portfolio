import Link from "next/link";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import {
  formatBlogDate,
  getAllBlogs,
  getBlogExcerpt,
  getReadingTime,
} from "@/lib/blog";

export default function Blogs({
  limit,
  showAllLink = false,
  excerpts = false,
  headingAs = "h2",
}: {
  limit?: number;
  showAllLink?: boolean;
  excerpts?: boolean;
  headingAs?: "h1" | "h2";
}) {
  const allBlogs = getAllBlogs();
  const blogs =
    typeof limit === "number" ? allBlogs.slice(0, limit) : allBlogs;
  const Heading = headingAs;

  return (
    <section
      id="writing"
      data-chapter
      className={
        headingAs === "h1"
          ? "scroll-mt-16 py-8 sm:py-12"
          : "scroll-mt-16 py-16 sm:py-24"
      }
    >
      <div
        data-reveal
        className="flex flex-wrap items-baseline justify-between gap-4 pb-6"
      >
        <Heading
          className={
            headingAs === "h1"
              ? "font-display text-[clamp(2.5rem,4.5vw,3.5rem)] font-bold leading-[1.06] text-[var(--ink-primary)]"
              : "font-display text-[clamp(2.1rem,3.1vw,2.75rem)] font-bold leading-[1.08] text-[var(--ink-primary)]"
          }
        >
          Thoughts
        </Heading>

        {showAllLink && (
          <Link
            href="/blogs"
            className="link-editorial group inline-flex items-center gap-1.5 text-[0.875rem] font-normal text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <span>Read all</span>
            <Icon
              icon={ArrowRight02Icon}
              size={14}
              className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>

      <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
        {blogs.length === 0 && (
          <p className="py-8 text-base text-[var(--ink-muted)]">
            New essays coming soon.
          </p>
        )}
        {blogs.map((blog) => (
          <article data-reveal key={blog.slug}>
            <Link
              href={`/blogs/${blog.slug}`}
              data-butterfly-target="right"
              className="group block py-6 transition-colors duration-200 ease-out sm:py-7"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                <h3 className="inline-flex items-baseline gap-2.5 font-sans text-[1.15rem] font-normal leading-snug tracking-[-0.015em] text-[var(--ink-primary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 sm:text-[1.275rem]">
                  <span>{blog.title}</span>
                  <Icon
                    icon={ArrowRight02Icon}
                    size={16}
                    className="shrink-0 translate-y-[2px] -translate-x-1 text-[var(--ink-primary)] opacity-0 transition-all duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </h3>

                <div className="flex shrink-0 items-center gap-3 text-[0.8125rem] font-light tabular-nums text-[var(--ink-muted)]">
                  <span>{getReadingTime(blog.content)}</span>
                  <time
                    dateTime={new Date(blog.date).toISOString()}
                    className="font-normal text-[var(--ink-body)]"
                  >
                    {formatBlogDate(blog.date)}
                  </time>
                </div>
              </div>

              {excerpts && (
                <p className="mt-2.5 max-w-[64ch] text-[0.95rem] font-light leading-[1.7] text-[var(--ink-body)]">
                  {getBlogExcerpt(blog.content)}
                </p>
              )}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
