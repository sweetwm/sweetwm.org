import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getMDXComponents } from "@/components/mdx";
import { cn } from "@/lib/cn";
import {
  countChanges,
  getReleases,
  releasesDescription as description,
  type ChangeKind,
} from "@/lib/releases";
import { JsonLd } from "@/components/json-ld";
import { appName, baseOpenGraph, gitConfig, siteUrl } from "@/lib/shared";
import { resolveIcon } from "@/lib/source";
import { ReleaseTimeline } from "./release-timeline";
import type { Filter, TimelineRelease } from "./release-filter";

const title = "Releases";
const image = {
  url: "/og/releases.png",
  width: 1200,
  height: 630,
  alt: "Sweets releases",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/releases" },
  openGraph: {
    ...baseOpenGraph,
    type: "website",
    title,
    description,
    url: "/releases",
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: appName, item: `${siteUrl}/` },
    { "@type": "ListItem", position: 2, name: title, item: `${siteUrl}/releases` },
  ],
};

const tile =
  "rounded-2xl border border-fd-foreground/15 bg-fd-foreground/2 px-5 py-4.5 dark:border-fd-foreground/10";

const highlightColors = [
  "bg-brand-pink/12 text-brand-pink",
  "bg-amber-400/12 text-amber-600 dark:text-amber-400",
  "bg-sky-400/12 text-sky-600 dark:text-sky-300",
  "bg-emerald-400/12 text-emerald-600 dark:text-emerald-300",
];

function StatTile({ label, children }: { label: string; children: ReactNode }): ReactNode {
  return (
    <div className={tile}>
      <div className="text-xs tracking-wider text-fd-muted-foreground">{label}</div>
      <div className="mt-1.5 font-mono text-lg font-semibold sm:text-xl">{children}</div>
    </div>
  );
}

export default async function ReleasesPage(): Promise<ReactNode> {
  const all = await getReleases();
  const latest = all[0].data;

  const releases: TimelineRelease[] = all.map(({ entry, data }) => {
    const MDX = entry.body;
    return {
      ...data,
      body: data.sections.length === 0 && <MDX components={getMDXComponents()} />,
      highlights: entry.highlights && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entry.highlights.map((highlight, i) => (
            <div
              key={highlight.title}
              className="rounded-xl border border-fd-foreground/10 bg-fd-background/60 p-4.5"
            >
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg [&_svg]:size-5",
                  highlightColors[i % highlightColors.length],
                )}
              >
                {resolveIcon(highlight.icon)}
              </div>
              <div className="mt-3 font-semibold">{highlight.title}</div>
              <div className="mt-1 text-sm text-fd-muted-foreground">
                {highlight.description}
              </div>
            </div>
          ))}
        </div>
      ),
    };
  });

  const sum = (kind?: ChangeKind): number =>
    releases.reduce((total, r) => total + countChanges(r, kind), 0);
  const totals: Record<Filter, number> = {
    all: sum(),
    features: sum("features"),
    fixes: sum("fixes"),
    other: sum("other"),
  };

  const firstDate = new Date(all[all.length - 1].data.date).getTime();
  const weeks = Math.max(
    1,
    Math.round((new Date(latest.date).getTime() - firstDate) / (7 * 86_400_000)),
  );
  const ipc = releases.find((r) => r.ipc)?.ipc;

  const bars = releases
    .filter((r) => r.sections.length > 0)
    .map((r) => ({ version: r.version, base: r.base, total: countChanges(r) }))
    .reverse();
  const maxTotal = Math.max(...bars.map((b) => b.total));

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-36 pt-16 md:pt-20">
      <JsonLd data={breadcrumbJsonLd} />
      <div className="flex flex-wrap items-end justify-between gap-10">
        <div className="min-w-0 flex-1 basis-md">
          <div className="flex items-center gap-2.5 font-mono text-xs tracking-widest text-brand-pink">
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-brand-pink opacity-75 motion-safe:animate-ping" />
              <span className="relative size-2 rounded-full bg-brand-pink ring-4 ring-brand-pink/20" />
            </span>
            CHANGELOG
          </div>
          <h1 className="mb-2.5 mt-3.5 font-display text-5xl font-bold leading-none tracking-tight md:text-6xl">
            Releases
          </h1>
          <p className="max-w-lg text-lg text-fd-muted-foreground">
            Everything that landed in Sweets, version by version. Filter by kind,
            search for a feature, or jump straight to a release.
          </p>
        </div>
        <a
          href={`https://github.com/${gitConfig.repoOwner}/${gitConfig.repo}/releases/tag/${latest.version}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-pink px-4 text-sm font-semibold text-neutral-950 transition-colors hover:bg-brand-pink/90"
        >
          <Download className="size-4" />
          Get {latest.version}
        </a>
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="LATEST">
            {latest.base}
            <span className="text-brand-pink">{latest.pre}</span>
          </StatTile>
          <StatTile label="RELEASES">
            {releases.length}{" "}
            <span className="text-sm font-normal text-fd-muted-foreground">
              in {weeks} weeks
            </span>
          </StatTile>
          <StatTile label="CHANGES LISTED">{totals.all}</StatTile>
          {ipc && <StatTile label="IPC PROTOCOL">v{ipc}</StatTile>}
        </div>

        <div className={cn(tile, "flex flex-col pb-3.5")}>
          <div className="flex justify-between text-xs tracking-wider text-fd-muted-foreground">
            <span>RELEASE ACTIVITY</span>
            <span>changes per release</span>
          </div>
          <div className="mt-3.5 flex h-36 items-end gap-2.5">
            {bars.map((bar) => {
              const isLatest = bar.version === latest.version;
              return (
                <a
                  key={bar.version}
                  href={`#${bar.version}`}
                  aria-label={`${bar.version}: ${bar.total} changes`}
                  className="group flex h-full flex-1 flex-col items-center gap-1.5"
                >
                  <div className="flex w-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="font-mono text-xs text-fd-muted-foreground">
                      {bar.total}
                    </span>
                    <span
                      className={cn(
                        "w-full rounded-b-sm rounded-t-md transition-[filter] group-hover:brightness-125",
                        isLatest
                          ? "bg-linear-to-b from-pink-300 to-brand-pink"
                          : "bg-fd-foreground/15",
                      )}
                      style={{ height: `${10 + 70 * (bar.total / maxTotal)}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      "font-mono text-xs",
                      isLatest ? "text-brand-pink" : "text-fd-muted-foreground",
                    )}
                  >
                    {bar.base.replace(/\.0$/, "")}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <ReleaseTimeline releases={releases} totals={totals} />
    </main>
  );
}
