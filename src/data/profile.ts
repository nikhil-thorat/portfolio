export interface SocialLink {
  name: "GitHub" | "LinkedIn" | "X";
  handle: string;
  href: string;
  label: string;
}

export interface NavItem {
  id: string;
  label: string;
}

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://nikhil-thorat.vercel.app");

export const PROFILE = {
  name: "Nikhil Thorat",
  role: "AI-Native Backend Engineer",
  studentLine: "Student at SPPU",
  degree: "Master's of Computer Applications (MCA)",
  department: "Department of Computer Science (SPPU)",
  university: "Savitribai Phule Pune University",
  graduationYear: "Class of 2027",
  academicSummary:
    "Pursuing a Master's of Computer Applications at SPPU, graduating in 2027. Deeply focused on operating systems, storage internals, and distributed backend engineering.",
  location: "Pune, India",
  email: "work.nikhilthorat@gmail.com",
  githubUsername: "nikhil-thorat",
  cvUrl:
    "https://drive.google.com/drive/folders/1ITWi8YoAnW56ORAglBwlZGDzeI6U0DZg?usp=sharing",
  intro:
    "AI-native backend engineer building low-latency systems and developer tools from first principles.",
  siteUrl: SITE_URL,
  siteTitle: "Nikhil Thorat — Backend & Systems Engineer",
  siteDescription:
    "Backend engineer and MCA student at the Department of Computer Science (SPPU), Pune. Building low-latency systems, C storage engines, and distributed Go services.",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "github-activity", label: "GitHub" },
  { id: "writing", label: "Thoughts" },
];

export const SOCIALS: SocialLink[] = [
  {
    name: "GitHub",
    handle: "@nikhil-thorat",
    href: "https://github.com/nikhil-thorat",
    label: "GitHub (@nikhil-thorat)",
  },
  {
    name: "LinkedIn",
    handle: "in/iamnikhilthorat",
    href: "https://linkedin.com/in/iamnikhilthorat",
    label: "LinkedIn (in/iamnikhilthorat)",
  },
  {
    name: "X",
    handle: "@iamnikhilthorat",
    href: "https://x.com/iamnikhilthorat",
    label: "X (@iamnikhilthorat)",
  },
];
