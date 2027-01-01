import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import MotionProvider from "@/components/motion-provider";
import ScrollUp from "@/components/scroll-up";
import { PROFILE } from "@/data/profile";
import "@/styles/globals.css";

const gambarino = localFont({
  src: [
    {
      path: "../fonts/Gambarino-Regular.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-gambarino",
  display: "swap",
});

const pencerio = localFont({
  src: [
    {
      path: "../fonts/Pencerio-Hairline.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-pencerio",
  display: "swap",
});

const generalSans = localFont({
  src: [
    {
      path: "../fonts/GeneralSans-Variable.woff2",
      weight: "200 700",
      style: "normal",
    },
    {
      path: "../fonts/GeneralSans-VariableItalic.woff2",
      weight: "200 700",
      style: "italic",
    },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.siteUrl),
  title: {
    default: PROFILE.siteTitle,
    template: `%s | ${PROFILE.name}`,
  },
  description: PROFILE.siteDescription,
  applicationName: PROFILE.name,
  authors: [{ name: PROFILE.name, url: PROFILE.siteUrl }],
  creator: PROFILE.name,
  keywords: [
    "Nikhil Thorat",
    "AI-Native Backend Engineer",
    "Backend Engineer",
    "Systems Engineer",
    "MCA",
    "SPPU",
    "Department of Computer Science SPPU",
    "Go",
    "C",
    "PostgreSQL",
    "Redis",
    "Kafka",
    "Pune",
    "Portfolio",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: PROFILE.siteUrl,
    siteName: PROFILE.name,
    title: PROFILE.siteTitle,
    description: PROFILE.siteDescription,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: PROFILE.siteTitle,
    description: PROFILE.siteDescription,
    creator: "@iamnikhilthorat",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  url: PROFILE.siteUrl,
  email: `mailto:${PROFILE.email}`,
  jobTitle: PROFILE.role,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: PROFILE.department,
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressCountry: "IN",
  },
  sameAs: [
    "https://github.com/nikhil-thorat",
    "https://linkedin.com/in/iamnikhilthorat",
    "https://x.com/iamnikhilthorat",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${generalSans.variable} ${gambarino.variable} ${pencerio.variable}`}
    >
      <body className="relative min-h-dvh overflow-x-clip bg-[var(--surface-ground)] font-sans text-[var(--ink-body)] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <MotionProvider>
          {children}
          <ScrollUp />
        </MotionProvider>
      </body>
    </html>
  );
}
