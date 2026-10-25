import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ChangeKind, ReleaseData, ReleaseSection } from "@/lib/releases";

export type Filter = "all" | ChangeKind;

export interface TimelineRelease extends ReleaseData {
  // rendered on the server: the MDX body of free-form releases, and the
  // highlight cards
  body?: ReactNode;
  highlights?: ReactNode;
}

export const kindStyles: Record<
  ChangeKind,
  { label: string; glyph: string; dot: string; text: string }
> = {
  features: {
    label: "Features",
    glyph: "+",
    dot: "bg-brand-pink",
    text: "text-brand-pink",
  },
  fixes: {
    label: "Fixes",
    glyph: "~",
    dot: "bg-amber-400",
    text: "text-amber-600 dark:text-amber-400",
  },
  other: {
    label: "Other",
    glyph: "·",
    dot: "bg-slate-400",
    text: "text-slate-500 dark:text-slate-400",
  },
};

const previewCount = 4;

// sections left after the kind filter and search, null hides the release
export function visibleSections(
  release: TimelineRelease,
  filter: Filter,
  query: string,
): ReleaseSection[] | null {
  if (release.sections.length === 0) {
    return filter === "all" && !query ? [] : null;
  }

  const sections = release.sections
    .filter((section) => filter === "all" || section.kind === filter)
    .map((section) => ({
      kind: section.kind,
      items: section.items.filter((item) =>
        item.replaceAll("`", "").toLowerCase().includes(query),
      ),
    }))
    .filter((section) => section.items.length > 0);

  return sections.length > 0 ? sections : null;
}

function ChangeText({ text }: { text: string }): ReactNode {
  return text.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="rounded-md bg-fd-secondary px-1.5 py-0.5 font-mono text-xs text-brand-pink"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}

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
  const count = (kind: ChangeKind): number =>
    release.sections.find((s) => s.kind === kind)?.items.length ?? 0;
  const features = count("features");
  const fixes = count("fixes");
  const total = sections.reduce((sum, s) => sum + s.items.length, 0);
  const preview = sections.reduce(
    (sum, s) => sum + Math.min(s.items.length, previewCount),
    0,
  );
  const expanded = open || searching;
  const canToggle = !searching && total > preview;
  const beta = release.channel === "beta";

  return (
    <article
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl border",
        latest
          ? "border-brand-pink/35 bg-linear-to-b from-brand-pink/6 to-transparent to-[16rem]"
          : "border-fd-foreground/15 bg-fd-foreground/2 dark:border-fd-foreground/10",
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-fd-foreground/10 px-5 sm:px-7 pb-5 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-mono text-2xl font-semibold tracking-tight">
            {release.base}
            <span
              className={beta ? "text-brand-pink" : "text-fd-muted-foreground"}
            >
              {release.pre}
            </span>
          </h2>
          {latest && (
            <span className="rounded-full bg-brand-pink px-2.5 py-1 text-xs font-bold tracking-widest text-neutral-950">
              LATEST
            </span>
          )}
          {release.channel && (
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-xs uppercase tracking-wider",
                beta
                  ? "border-brand-pink/45 text-brand-pink"
                  : "border-fd-foreground/20 text-fd-muted-foreground",
              )}
            >
              {release.channel}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3.5 font-mono text-xs text-fd-muted-foreground">
          {features > 0 && (
            <span>
              <span className={kindStyles.features.text}>+{features}</span>{" "}
              features
            </span>
          )}
          {fixes > 0 && (
            <span>
              <span className={kindStyles.fixes.text}>{fixes}</span> fixes
            </span>
          )}
          {release.ipc && (
            <span className="sm:border-l sm:border-fd-foreground/15 sm:pl-3.5">
              IPC v{release.ipc}
            </span>
          )}
        </div>
      </header>

      {showHighlights && release.highlights && (
        <div className="px-5 sm:px-7 pb-1 pt-6">
          <div className="mb-3 text-xs tracking-wider text-fd-muted-foreground">
            HIGHLIGHTS
          </div>
          {release.highlights}
        </div>
      )}

      {release.body ? (
        <div className="prose max-w-none px-5 sm:px-7 py-5">{release.body}</div>
      ) : (
        <div className="flex flex-col gap-5 px-5 sm:px-7 pb-2 pt-5">
          {sections.map((section) => {
            const style = kindStyles[section.kind];
            const items = expanded
              ? section.items
              : section.items.slice(0, previewCount);

            return (
              <div key={section.kind}>
                <div className="mb-2 flex items-center gap-2.5">
                  <span className={cn("size-2.5 rounded-sm", style.dot)} />
                  <h3 className="text-sm font-semibold">{style.label}</h3>
                  <span className="font-mono text-xs text-fd-muted-foreground">
                    {section.items.length}
                  </span>
                  <span className="h-px flex-1 bg-fd-foreground/10" />
                </div>
                <ul className="flex flex-col">
                  {items.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 py-1.5 text-sm text-fd-foreground/85"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "w-3.5 flex-none font-mono font-semibold",
                          style.text,
                        )}
                      >
                        {style.glyph}
                      </span>
                      <span>
                        <ChangeText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {canToggle ? (
        <div className="px-5 sm:px-7 pb-5 pt-2">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-fd-foreground/15 px-4 text-sm font-medium text-fd-foreground/85 transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            {open ? "Show less" : `Show all ${total} changes`}
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform",
                open && "rotate-180",
              )}
            />
          </button>
        </div>
      ) : (
        <div className="h-3.5" />
      )}
    </article>
  );
}
