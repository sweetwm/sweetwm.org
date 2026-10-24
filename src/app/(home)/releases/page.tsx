import type { Metadata } from "next";
import { releases } from "collections/server";
import { getMDXComponents } from "@/components/mdx";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Releases",
  description: "Release notes for the Sweets Wayland compositor.",
};

const dateFormat = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export default function ReleasesPage() {
  const sorted = [...releases].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-16 md:py-24">
      <header className="mb-14 flex flex-col gap-3">
        <span className="font-mono text-xs uppercase tracking-widest text-fd-muted-foreground">
          Changelog
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
          Releases
        </h1>
        <p className="text-fd-muted-foreground">
          What changed in each version of Sweets.
        </p>
      </header>

      <ol className="flex flex-col">
        {sorted.map((release, index) => {
          const MDX = release.body;
          const latest = index === 0;

          return (
            <li
              key={release.version}
              id={release.version}
              className="scroll-mt-24 border-l border-fd-foreground/30 dark:border-fd-foreground/15 pb-14 pl-6 md:pl-12"
            >
              <a
                href={`#${release.version}`}
                className={cn(
                  "inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5",
                  "font-mono text-sm transition-colors hover:text-fd-foreground md:text-base",
                  latest
                    ? "border-brand-purple/40 text-fd-foreground"
                    : "border-fd-foreground/30 dark:border-fd-foreground/15 text-fd-muted-foreground",
                )}
              >
                {latest && (
                  <span className="size-2 rounded-full bg-brand-purple shadow-[0_0_8px_var(--color-brand-purple)]" />
                )}
                {release.version}
              </a>
              <time
                dateTime={release.date.toISOString().slice(0, 10)}
                className="mt-2 block pl-1 font-mono text-sm text-fd-muted-foreground"
              >
                {dateFormat.format(release.date)}
              </time>

              <article className="mt-6">
                {release.title && release.title !== release.version && (
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    {release.title}
                  </h2>
                )}
                <div className="prose max-w-none [&_h2]:text-lg [&_li]:my-1">
                  <MDX components={getMDXComponents()} />
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
