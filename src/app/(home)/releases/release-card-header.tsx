import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ChangeKind, ReleaseData } from "@/lib/releases";
import { kindStyles } from "./release-filter";

interface ReleaseCardHeaderProps {
  release: ReleaseData;
  latest: boolean;
}

export function ReleaseCardHeader({
  release,
  latest,
}: ReleaseCardHeaderProps): ReactNode {
  const count = (kind: ChangeKind): number =>
    release.sections.find((s) => s.kind === kind)?.items.length ?? 0;
  const features = count("features");
  const fixes = count("fixes");
  const beta = release.channel === "beta";

  return (
    <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-fd-foreground/10 px-5 pb-5 pt-6 sm:px-7">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-mono text-2xl font-semibold tracking-tight">
          {release.base}
          <span className={beta ? "text-brand-pink" : "text-fd-muted-foreground"}>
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
  );
}
