export interface NavItem {
  label: string;
  href?: string;
  isRoute?: boolean;
}

export interface StatItem {
  value: string;
  label: string;
  accent?: boolean;
}

export const SITE_CONFIG = {
  brand: {
    name: "NST EVENTS",
    subtitle: "CAMPUS · PUNE",
    institution: "NEWTON SCHOOL OF TECHNOLOGY · ADYPU PUNE",
  },
  hero: {
    heading: "NST EVENTS",
    subtitle:
      "The unified campus event platform for every club, hackathon, workshop, coding sprint, and campus experience at NST.",
    primaryCta: "EXPLORE CLUBS",
    primaryHref: "/clubs",
    supportingText: "12+ CLUBS. ONE CAMPUS. INFINITE POSSIBILITIES.",
    secondaryCta: "STUDENT HUB",
  },
  toast: {
    comingSoonMessage: "Coming Soon — We're working on something exciting!",
    durationMs: 3200,
  },
  navItems: [
    { label: "ECOSYSTEM" },
    { label: "EVENTS" },
    { label: "CLUBS", href: "/clubs", isRoute: true },
    { label: "ATTENDANCE" },
    { label: "LEADERBOARD" },
    { label: "FAQ" },
  ] as NavItem[],
  stats: [
    { value: "3,000+", label: "ACTIVE STUDENTS" },
    { value: "12+", label: "CAMPUS CLUBS" },
    { value: "30s", label: "TOTP QR ROTATION" },
    { value: "LIVE", label: "YOUR CAMPUS", accent: true },
  ] as StatItem[],
  clubsPlaceholder: {
    headline: "THE GATEWAYS ARE WAITING.",
    subtext: "Newton School of Technology · ADYPU Pune",
    backLabel: "BACK TO HOME",
  },
} as const;
