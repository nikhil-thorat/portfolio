export interface IProject {
  title: string;
  description: string;
  highlight?: string;
  tags: string[];
  github: string;
  video: string;
  featured: boolean;
}

const projects: IProject[] = [
  {
    title: "Fwdly",
    highlight: "Distributed Go",
    description:
      "A URL-shortening platform split into independent Go services. Isolates link management from latency-sensitive redirects—pairing PostgreSQL, Redis, and Kafka for persistence, caching, and async event pipelines, with Stripe subscription billing.",
    tags: ["Go", "Microservices", "PostgreSQL", "Redis", "Kafka", "Stripe"],
    github: "https://github.com/nikhil-thorat/fwdly",
    video: "fwdly.mp4",
    featured: true,
  },
  {
    title: "MiniDB",
    highlight: "2.8M reads/sec",
    description:
      "An embedded, in-memory key-value database written from scratch in C. Combines custom memory management, cache-conscious hash tables, sharding, and O(1) LRU eviction—benchmarked across 50M ops at ~1.2M writes/sec and 2.8M reads/sec.",
    tags: [
      "C",
      "Memory Management",
      "Hash Tables",
      "Sharding",
      "Performance",
    ],
    github: "https://github.com/nikhil-thorat/minidb",
    video: "minidb.mp4",
    featured: true,
  },
  {
    title: "Relay",
    highlight: "CLI & Go Package",
    description:
      "A lightweight HTTP load balancer in Go built to run either as a standalone CLI or an embeddable library. Supports pluggable routing strategies, active health checks, reverse proxying, structured logging, and Prometheus metrics.",
    tags: [
      "Go",
      "Reverse Proxy",
      "Load Balancing",
      "Networking",
      "Prometheus",
    ],
    github: "https://github.com/nikhil-thorat/relay",
    video: "relay.mp4",
    featured: true,
  },
  {
    title: "CHIP8",
    highlight: "Zero-dep C",
    description:
      "A CHIP-8 virtual machine and emulator built from scratch in C with zero external dependencies. Models the CPU, memory map, opcode fetch-decode-execute cycle, display, keypad, and timers with the core cleanly decoupled from terminal I/O.",
    tags: ["C", "Emulation", "Computer Architecture", "Systems"],
    github: "https://github.com/nikhil-thorat/chip8",
    video: "chip8.mp4",
    featured: true,
  },
  {
    title: "Paper Pilot",
    highlight: "Pygame Arcade",
    description:
      "An arcade survival game built with Python and Pygame. Pilot a paper plane through waves of pursuing pencils, weave for randomly spawned coins, and bait pencils into colliding with each other for bonus points.",
    tags: ["Python", "Pygame", "OOP", "Game Development"],
    github: "https://github.com/nikhil-thorat/PaperPilot",
    video: "paper_pilot.mp4",
    featured: false,
  },
];

export default projects;
