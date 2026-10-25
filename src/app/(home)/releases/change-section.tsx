import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ReleaseSection } from "@/lib/releases";
import { kindStyles } from "./release-filter";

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

interface ChangeSectionProps {
  section: ReleaseSection;
  // shows only the first `limit` items, the heading still counts all of them
  limit?: number;
}

export function ChangeSection({ section, limit }: ChangeSectionProps): ReactNode {
  const style = kindStyles[section.kind];
  const items = section.items.slice(0, limit);

  return (
    <div>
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
              className={cn("w-3.5 flex-none font-mono font-semibold", style.text)}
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
}
