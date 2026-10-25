import type { ReactNode } from "react";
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

export const previewCount = 4;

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
