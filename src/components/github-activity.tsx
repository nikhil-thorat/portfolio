"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight01Icon, GithubIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export type Contribution = {
  date: string;
  count: number;
  level: ContributionLevel;
};

type PeriodChoice = "last" | 2026 | 2025;

const PERIODS: Array<{ value: PeriodChoice; label: string }> = [
  { value: "last", label: "Past year" },
  { value: 2026, label: "2026" },
  { value: 2025, label: "2025" },
];

const DEFAULT_CELL_SIZE = 12;
const DEFAULT_MONTHS = 12;
const WEEKS_PER_MONTH = 365.25 / 12 / 7;
const MIN_LABEL_WEEKS = 3;
const gapFor = (cellSize: number) => Math.max(2, Math.round(cellSize / 4));
const weeksFor = (months: number) =>
  Math.max(1, Math.ceil(months * WEEKS_PER_MONTH));

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const TOOLTIP_EDGE = 10;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Botanical watercolor lily palette — blueish-white -> yellowish-orange -> pinkish-orange -> deep coral
const LEVEL_CLASS: Record<ContributionLevel, string> = {
  0: "bg-[#EFEFED]",
  1: "bg-[#C2DCF8]",
  2: "bg-[#FAD078]",
  3: "bg-[#F38A74]",
  4: "bg-[#DD574E]",
};

function toMonthLabels(weeks: Contribution[][]) {
  const labels: (string | null)[] = weeks.map(() => null);
  const monthAt = (index: number) => weeks[index]?.[0]?.date.slice(5, 7);

  let start = 0;
  for (let i = 1; i <= weeks.length; i++) {
    if (i < weeks.length && monthAt(i) === monthAt(start)) continue;
    if (i - start >= MIN_LABEL_WEEKS) {
      labels[start] = MONTH_NAMES[Number(monthAt(start)) - 1] ?? null;
    }
    start = i;
  }

  return labels;
}

type HoveredDay = { day: Contribution; x: number; y: number };

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function describeDay({ count, date }: Contribution) {
  const noun = count === 1 ? "contribution" : "contributions";
  return `${count} ${noun} on ${DATE_FORMAT.format(new Date(`${date}T00:00:00`))}`;
}

const CALENDAR_API = "https://github-contributions-api.jogruber.de/v4";

type ApiDay = { date: string; count: number; level: number };

async function fetchCalendar(login: string, period: PeriodChoice) {
  const res = await fetch(`${CALENDAR_API}/${login}?y=${period}`);
  if (!res.ok) return null;

  const days: ApiDay[] = (await res.json())?.contributions ?? [];
  if (!days.length) return null;

  const start = days.findIndex(
    (day) => new Date(`${day.date}T00:00:00Z`).getUTCDay() === 0,
  );

  return days.slice(start < 0 ? 0 : start).map<Contribution>((day) => ({
    date: day.date,
    count: day.count,
    level: Math.min(4, Math.max(0, day.level)) as ContributionLevel,
  }));
}

function useContributions(login: string | undefined, period: PeriodChoice) {
  const cacheRef = React.useRef<Map<string, Contribution[]>>(new Map());
  const [data, setData] = React.useState<Contribution[]>();
  const [loading, setLoading] = React.useState(Boolean(login));

  React.useEffect(() => {
    if (!login) {
      setLoading(false);
      return;
    }
    const key = `${login}:${period}`;
    const cached = cacheRef.current.get(key);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    fetchCalendar(login, period)
      .then((contributions) => {
        if (active && contributions) {
          cacheRef.current.set(key, contributions);
          setData(contributions);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [login, period]);

  return { data, loading };
}

function emptyDays(weeks: number): Contribution[] {
  const today = new Date(Date.UTC(2026, 0, 1));
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() - (weeks * 7 - 1 - i));
    return {
      date: date.toISOString().slice(0, 10),
      count: 0,
      level: 0 as ContributionLevel,
    };
  });
}

function toWeeks(contributions: Contribution[]) {
  const weeks: Contribution[][] = [];
  for (let i = 0; i < contributions.length; i += 7) {
    weeks.push(contributions.slice(i, i + 7));
  }
  return weeks;
}

function computeStats(days: Contribution[]) {
  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let current = 0;

  for (const d of days) {
    total += d.count;
    if (d.count > 0) {
      activeDays += 1;
      current += 1;
      if (current > longestStreak) longestStreak = current;
    } else {
      current = 0;
    }
  }
  return { total, activeDays, longestStreak };
}

function useFittedColumns(cellSize: number, gap: number) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [columns, setColumns] = React.useState<number>();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () =>
      setColumns(
        Math.max(1, Math.floor((el.clientWidth + gap) / (cellSize + gap))),
      );

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cellSize, gap]);

  return [ref, columns] as const;
}

const Tooltip = ({ hovered }: { hovered: HoveredDay }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [left, setLeft] = React.useState(hovered.x);

  useIsoLayoutEffect(() => {
    const half = (ref.current?.offsetWidth ?? 0) / 2;
    const edge = TOOLTIP_EDGE + half;
    setLeft(Math.min(Math.max(hovered.x, edge), window.innerWidth - edge));
  }, [hovered]);

  return createPortal(
    <div
      className="pointer-events-none fixed z-50 transition-[left,top] duration-75 ease-out"
      style={{
        left,
        top: hovered.y,
        transform: "translate(-50%, calc(-100% - 10px))",
      }}
    >
      <div
        ref={ref}
        className="whitespace-nowrap rounded-md bg-[var(--ink-primary)] px-2.5 py-1.5 text-xs font-medium tabular-nums text-white"
      >
        {describeDay(hovered.day)}
      </div>
    </div>,
    document.body,
  );
};

const ContributionGrid = ({
  contributions,
  cellSize,
  months,
  showMonths,
  label,
  loading,
}: {
  contributions: Contribution[];
  cellSize: number;
  months: number;
  showMonths: boolean;
  label: string;
  loading: boolean;
}) => {
  const weeks = React.useMemo(() => toWeeks(contributions), [contributions]);
  const gap = gapFor(cellSize);
  const [ref, columns] = useFittedColumns(cellSize, gap);
  const [hovered, setHovered] = React.useState<HoveredDay>();

  const cap = Math.min(weeks.length, weeksFor(months));
  const visible = weeks.slice(-Math.min(cap, columns ?? cap));

  const hover = (day: Contribution) => (event: React.PointerEvent) => {
    if (loading) return;
    const cell = event.currentTarget.getBoundingClientRect();
    setHovered({ day, x: cell.left + cell.width / 2, y: cell.top });
  };

  return (
    <div
      ref={ref}
      data-slot="github-activity-grid"
      role="img"
      aria-label={label}
      className="relative w-full"
    >
      {showMonths && (
        <div
          className="flex justify-between"
          style={{ gap, marginBottom: gap + 5 }}
        >
          {toMonthLabels(visible).map((month, index) => (
            <div
              key={index}
              className="relative h-3.5 shrink-0"
              style={{ width: cellSize }}
            >
              {month && (
                <span className="absolute top-0 left-0 text-[11px] leading-none text-[var(--ink-muted)]">
                  {month}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div
        className="flex justify-between py-0.5"
        style={{ gap }}
        onPointerLeave={() => setHovered(undefined)}
      >
        {visible.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col" style={{ gap }}>
            {week.map((day) => (
              <div
                key={day.date}
                onPointerEnter={hover(day)}
                className={cn(
                  "shrink-0 rounded-[2px] transition-transform duration-150 ease-out",
                  loading
                    ? "animate-pulse bg-[#e6e6e6]"
                    : cn(
                        LEVEL_CLASS[day.level] ?? LEVEL_CLASS[0],
                        "hover:z-10 hover:scale-125 hover:ring-1 hover:ring-black/30",
                      ),
                )}
                style={{ width: cellSize, height: cellSize }}
              />
            ))}
          </div>
        ))}
      </div>

      {hovered && !loading && <Tooltip hovered={hovered} />}
    </div>
  );
};

export type GitHubActivityProps = React.ComponentProps<"section"> & {
  username?: string;
  contributions?: Contribution[];
  cellSize?: number;
  months?: number;
  showMonths?: boolean;
};

const GitHubActivity = ({
  className,
  username,
  contributions: contributionsProp = [],
  cellSize = DEFAULT_CELL_SIZE,
  months = DEFAULT_MONTHS,
  showMonths = false,
  style,
  ...props
}: GitHubActivityProps) => {
  const [period, setPeriod] = React.useState<PeriodChoice>("last");
  const shouldFetch = contributionsProp.length === 0;
  const { data: fetched, loading } = useContributions(
    shouldFetch ? username : undefined,
    period,
  );
  const placeholder = React.useMemo(
    () => (username ? emptyDays(weeksFor(months)) : []),
    [username, months],
  );

  const contributions = contributionsProp.length
    ? contributionsProp
    : (fetched ?? placeholder);

  const { total, activeDays, longestStreak } = React.useMemo(
    () => computeStats(contributions),
    [contributions],
  );

  const periodLabel = period === "last" ? "in the last year" : `in ${period}`;
  const accessibleLabel = `${total.toLocaleString()} GitHub contributions ${periodLabel}`;

  return (
    <section
      id="github-activity"
      data-chapter
      data-slot="github-activity"
      className={cn("scroll-mt-16 py-16 sm:py-24", className)}
      style={style}
      {...props}
    >
      <div
        data-reveal
        className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 className="font-display text-[clamp(2.1rem,3.1vw,2.75rem)] font-bold leading-[1.08] text-[var(--ink-primary)]">
            GitHub Activity
          </h2>
          {username && (
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial group inline-flex items-center gap-1 text-[0.8125rem] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <Icon icon={GithubIcon} size={14} />
              <span>@{username}</span>
              <Icon
                icon={ArrowUpRight01Icon}
                size={13}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          )}
        </div>

        {/* Interactive live year toggle */}
        <div
          role="tablist"
          aria-label="Contribution time range"
          className="flex shrink-0 items-center gap-5"
        >
          {PERIODS.map((p) => {
            const active = period === p.value;
            return (
              <button
                key={String(p.value)}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p.value)}
                className={`relative cursor-pointer whitespace-nowrap pb-1 text-[0.8125rem] font-normal tabular-nums transition-colors ${
                  active
                    ? "text-[var(--ink-primary)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{p.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink-primary)] transition-transform duration-250 ease-out ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Live derived telemetry + sculpted monochrome heatmap */}
      <div data-reveal className="pt-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="flex flex-wrap items-baseline gap-x-9 gap-y-3">
            <div>
              <p className="font-sans text-[1.75rem] font-normal leading-none tabular-nums tracking-[-0.02em] text-[var(--ink-primary)]">
                {loading ? "—" : total.toLocaleString()}
              </p>
              <p className="mt-1.5 text-[0.75rem] font-light text-[var(--ink-muted)]">
                Contributions {periodLabel}
              </p>
            </div>
            <div>
              <p className="font-sans text-[1.75rem] font-normal leading-none tabular-nums tracking-[-0.02em] text-[var(--ink-primary)]">
                {loading ? "—" : activeDays}
              </p>
              <p className="mt-1.5 text-[0.75rem] font-light text-[var(--ink-muted)]">
                Active days
              </p>
            </div>
            <div>
              <p className="font-sans text-[1.75rem] font-normal leading-none tabular-nums tracking-[-0.02em] text-[var(--ink-primary)]">
                {loading ? "—" : `${longestStreak}d`}
              </p>
              <p className="mt-1.5 text-[0.75rem] font-light text-[var(--ink-muted)]">
                Longest streak
              </p>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]"
          >
            <span>Less</span>
            {([0, 1, 2, 3, 4] as ContributionLevel[]).map((level) => (
              <span
                key={level}
                className={cn("h-2.5 w-2.5 rounded-[2px]", LEVEL_CLASS[level])}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 sm:p-6">
          <ContributionGrid
            contributions={contributions}
            cellSize={cellSize}
            months={months}
            showMonths={showMonths}
            label={accessibleLabel}
            loading={loading && shouldFetch && !fetched}
          />
        </div>
      </div>
    </section>
  );
};

export { GitHubActivity };
export default GitHubActivity;
