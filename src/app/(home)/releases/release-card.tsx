import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ReleaseSection } from "@/lib/releases";
import { ChangeSection } from "./change-section";
import { ReleaseCardHeader } from "./release-card-header";
import { previewCount, type TimelineRelease } from "./release-filter";

interface ReleaseCardProps {
  release: TimelineRelease;
  sections: ReleaseSection[];
  latest: boolean;
  showHighlights: boolean;
  searching: boolean;
  open: boolean;
  onToggle: () => void;
}

export function ReleaseCard({
  release,
  sections,
  latest,
  showHighlights,
  searching,
  open,
  onToggle,
}: ReleaseCardProps): ReactNode {
  const total = sections.reduce((sum, s) => sum + s.items.length, 0);
  const preview = sections.reduce(
    (sum, s) => sum + Math.min(s.items.length, previewCount),
    0,
  );
  const expanded = open || searching;
  const canToggle = !searching && total > preview;

  return (
    <article
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl border",
        latest
          ? "border-brand-pink/35 bg-linear-to-b from-brand-pink/6 to-transparent to-[16rem]"
          : "border-fd-foreground/15 bg-fd-foreground/2 dark:border-fd-foreground/10",
      )}
    >
      <ReleaseCardHeader release={release} latest={latest} />

      {showHighlights && release.highlights && (
        <div className="px-5 pb-1 pt-6 sm:px-7">
          <div className="mb-3 text-xs tracking-wider text-fd-muted-foreground">
            HIGHLIGHTS
          </div>
          {release.highlights}
        </div>
      )}

      {release.body ? (
        <div className="prose max-w-none px-5 py-5 sm:px-7">{release.body}</div>
      ) : (
        <div className="flex flex-col gap-5 px-5 pb-2 pt-5 sm:px-7">
          {sections.map((section) => (
            <ChangeSection
              key={section.kind}
              section={section}
              limit={expanded ? undefined : previewCount}
            />
          ))}
        </div>
      )}

      {canToggle ? (
        <div className="px-5 pb-5 pt-2 sm:px-7">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-fd-foreground/15 px-4 text-sm font-medium text-fd-foreground/85 transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            {open ? "Show less" : `Show all ${total} changes`}
            <ChevronDown
              className={cn("size-3.5 transition-transform", open && "rotate-180")}
            />
          </button>
        </div>
      ) : (
        <div className="h-3.5" />
      )}
    </article>
  );
}
