import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import Markdown from "markdown-to-jsx";
import HangingLilies from "@/components/botanical/hanging-lilies";
import LilyGardenFooter from "@/components/botanical/lily-garden-footer";
import Header from "@/components/header";
import { Icon } from "@/components/icon";
import ReadingProgress from "@/components/reading-progress";
import {
  formatBlogDate,
  getBlogBySlug,
  getBlogSlugs,
  getReadingTime,
} from "@/lib/blog";

type Props = {
  params: Promise<{ slug: string }>;
};

export const generateStaticParams = async () => {
  const slugs = getBlogSlugs();
  return slugs.map((slug) => ({ slug }));
};

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const description =
    blog.content
      .split("\n")
      .find((para) => para.trim().length > 0 && !para.trim().startsWith("#"))
      ?.slice(0, 155) || "";

  return {
    title: blog.title,
    description,
    alternates: { canonical: `/blogs/${slug}` },
    openGraph: {
      title: blog.title,
      description,
      type: "article",
      publishedTime: new Date(blog.date).toISOString(),
      url: `/blogs/${slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description,
    },
    authors: [{ name: "Nikhil Thorat" }],
  };
};

export default async function Blog({ params }: Props) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);

  if (!blog) {
    return notFound();
  }

  const readingTime = getReadingTime(blog.content);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--surface-ground)]">
      <ReadingProgress />
      <HangingLilies compact withPerch={false} />

      <main className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-6 sm:px-10 xl:px-14">
        <Header active="writing" />

        <article data-reveal className="max-w-[740px] pt-2 pb-12 sm:pb-16">
          <Link
            href="/blogs"
            className="link-editorial group inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <Icon
              icon={ArrowLeft02Icon}
              size={14}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>All essays</span>
          </Link>

          <h1 className="mt-7 font-display text-[clamp(2.25rem,4.4vw,3.35rem)] font-normal leading-[1.1] text-[var(--ink-primary)] sm:mt-9">
            {blog.title}
          </h1>

          <div className="mt-4 flex items-center gap-4 border-b border-[var(--border-subtle)] pb-7 text-[0.875rem] font-light tabular-nums text-[var(--ink-muted)]">
            <time
              dateTime={new Date(blog.date).toISOString()}
              className="font-normal text-[var(--ink-body)]"
            >
              {formatBlogDate(blog.date)}
            </time>
            <span>{readingTime}</span>
          </div>

          <div className="mt-10 sm:mt-12">
            <Markdown className="prose prose-base max-w-[66ch] font-light leading-[1.8] prose-neutral prose-headings:font-display prose-headings:font-normal prose-headings:text-[var(--ink-primary)] prose-p:font-light prose-p:text-[var(--ink-body)] prose-li:font-light prose-li:text-[var(--ink-body)] prose-strong:font-normal prose-strong:text-[var(--ink-primary)] prose-a:font-normal prose-a:text-[var(--ink-primary)] prose-a:decoration-black/35 prose-a:decoration-1 prose-a:underline-offset-4 prose-a:hover:decoration-black prose-blockquote:border-l prose-blockquote:border-[var(--border-strong)] prose-blockquote:font-light prose-blockquote:italic prose-blockquote:text-[var(--ink-body)] prose-code:rounded prose-code:bg-[var(--surface-subtle)] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-[var(--ink-primary)] prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-xl prose-pre:border prose-pre:border-[var(--border-subtle)] prose-pre:bg-[var(--surface-subtle)] prose-pre:text-[var(--ink-primary)] prose-img:rounded-xl prose-img:border prose-img:border-[var(--border-subtle)] sm:prose-lg sm:leading-[1.82]">
              {blog.content}
            </Markdown>
          </div>
        </article>
      </main>

      <LilyGardenFooter compact withPerch={false} />
    </div>
  );
}
