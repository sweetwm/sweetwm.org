import { defineCollections } from "fumadocs-mdx/macro";
import { z } from "zod";

const releases = defineCollections({
  type: "doc",
  dir: "content/releases",
  async: false,
  schema: z.object({
    version: z.string(),
    date: z.coerce.date(),
    title: z.string().optional(),
    // cards shown above the change list, `icon` is a docs icon name
    highlights: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          icon: z.string(),
        }),
      )
      .optional(),
  }),
});

export const releasesDescription =
  "Release notes for Sweets, the dynamic tiling Wayland compositor: new features, fixes and changes in every version.";

export type ChangeKind = "features" | "fixes" | "other";

export const changeKinds: ChangeKind[] = ["features", "fixes", "other"];

export interface ReleaseSection {
  kind: ChangeKind;
  // bullet text as written in the MDX, only `code` spans are rendered
  items: string[];
}

export interface ReleaseData {
  version: string;
  // "0.10.0" and "-beta.1" for v0.10.0-beta.1
  base: string;
  pre: string;
  // "beta", "alpha", … or undefined for a stable release
  channel?: string;
  date: string;
  dateLabel: string;
  weekday: string;
  ipc?: number;
  // empty for free-form releases (e.g. v0.1.0), which render their MDX body
  sections: ReleaseSection[];
}

export type ReleaseEntry = (typeof releases.entries)[number];

const dateFormat = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const weekdayFormat = new Intl.DateTimeFormat("en", {
  weekday: "long",
  timeZone: "UTC",
});

// collects `- item` bullets under `## Features`, `## Fixes` and `## Other`
export function parseSections(markdown: string): ReleaseSection[] {
  const sections = new Map<ChangeKind, string[]>();
  let current: ChangeKind | undefined;

  for (const line of markdown.split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      const name = heading[1].toLowerCase();
      current = changeKinds.find((kind) => kind === name);
      continue;
    }

    const item = /^-\s+(.+?)\s*$/.exec(line);
    if (current && item) {
      sections.set(current, [...(sections.get(current) ?? []), item[1]]);
    }
  }

  return changeKinds.flatMap((kind) => {
    const items = sections.get(kind);
    return items ? [{ kind, items }] : [];
  });
}

function findIpcVersion(sections: ReleaseSection[]): number | undefined {
  for (const { items } of sections) {
    for (const item of items) {
      const match = /IPC protocol to version (\d+)/i.exec(item);
      if (match) return Number(match[1]);
    }
  }
}

export async function getReleases(): Promise<
  { entry: ReleaseEntry; data: ReleaseData }[]
> {
  const sorted = [...releases.entries].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  );

  return Promise.all(
    sorted.map(async (entry) => {
      const sections = parseSections(await entry.getText("raw"));
      const [base, ...rest] = entry.version.replace(/^v/, "").split("-");
      const pre = rest.length > 0 ? `-${rest.join("-")}` : "";

      return {
        entry,
        data: {
          version: entry.version,
          base,
          pre,
          channel: /^-([a-z]+)/i.exec(pre)?.[1].toLowerCase(),
          date: entry.date.toISOString().slice(0, 10),
          dateLabel: dateFormat.format(entry.date),
          weekday: weekdayFormat.format(entry.date),
          ipc: findIpcVersion(sections),
          sections,
        },
      };
    }),
  );
}

export function countChanges(release: ReleaseData, kind?: ChangeKind): number {
  return release.sections
    .filter((section) => !kind || section.kind === kind)
    .reduce((total, section) => total + section.items.length, 0);
}
