"use client";

import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ChangeKind } from "@/lib/releases";
import { ReleaseCard } from "./release-card";
import {
  kindStyles,
  visibleSections,
  type Filter,
  type TimelineRelease,
} from "./release-filter";

const kinds = Object.keys(kindStyles) as ChangeKind[];

interface ReleaseTimelineProps {
  releases: TimelineRelease[];
  totals: Record<Filter, number>;
}

export function ReleaseTimeline({
  releases,
  totals,
}: ReleaseTimelineProps): ReactNode {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const q = query.trim().toLowerCase();

  const pills: { key: Filter; label: string; dot: string }[] = [
    { key: "all", label: "All changes", dot: "bg-fd-foreground" },
    ...kinds.map((kind) => ({
      key: kind,
      label: kindStyles[kind].label,
      dot: kindStyles[kind].dot,
    })),
  ];

  const visible = releases.flatMap((release, index) => {
    const sections = visibleSections(release, filter, q);
    return sections ? [{ release, sections, latest: index === 0 }] : [];
  });

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {pills.map((pill) => {
            const active = filter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(pill.key)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
                  active
                    ? "border-fd-foreground/30 bg-fd-secondary font-medium text-fd-foreground"
                    : "border-fd-foreground/15 text-fd-foreground/85 font-medium hover:border-fd-foreground/30",
                )}
              >
                <span className={cn("size-2 rounded-sm", pill.dot)} />
                {pill.label}
                <span className="font-mono text-xs text-fd-muted-foreground">
                  {totals[pill.key]}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-80">
          <label htmlFor="release-search" className="sr-only">
            Search changes
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            id="release-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search changes, e.g. HDR, IPC, tabs"
            className={cn(
              "h-11 w-full rounded-lg border border-fd-foreground/15 bg-transparent pl-10 pr-3.5 text-sm",
              "placeholder:text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1",
              "focus-visible:outline-brand-pink",
            )}
          />
        </div>
      </div>

      <div className="relative mt-7">
        <div
          aria-hidden
          className="absolute bottom-0 left-1.75 top-6 w-px bg-linear-to-b from-fd-foreground/15 from-85% to-transparent"
        />

        {visible.length === 0 && (
          <div className="ml-10 rounded-2xl border border-dashed border-fd-foreground/20 p-12 text-center text-fd-muted-foreground">
            No changes match “{query.trim()}”.
          </div>
        )}

        {visible.map(({ release, sections, latest }) => {
          const open = toggled[release.version] ?? false;
          return (
            <section
              key={release.version}
              id={release.version}
              className="relative grid scroll-mt-24 gap-x-8 gap-y-3 py-6 pl-10 md:grid-cols-[9rem_minmax(0,1fr)]"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-8.5 size-3.75 rounded-full border-3 bg-fd-background",
                  latest
                    ? "border-brand-pink ring-4 ring-brand-pink/15"
                    : "border-fd-foreground/25",
                )}
              />
              <div className="pt-1.5">
                <time
                  dateTime={release.date}
                  className="block font-mono text-sm text-fd-foreground/85"
                >
                  {release.dateLabel}
                </time>
                <div className="mt-1 text-sm text-fd-muted-foreground">
                  {release.weekday}
                </div>
              </div>
              <ReleaseCard
                release={release}
                sections={sections}
                latest={latest}
                showHighlights={
                  (filter === "all" || filter === "features") && !q
                }
                searching={q.length > 0}
                open={open}
                onToggle={() =>
                  setToggled((prev) => ({ ...prev, [release.version]: !open }))
                }
              />
            </section>
          );
        })}
      </div>
    </>
  );
}
