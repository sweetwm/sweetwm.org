"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";

// Gap between tiles, in px. Tiles are positioned in a 0..100 percentage space
// and inset by half the gap on each side so neighbours never touch.
const GAP = 12;

type Rect = { l: number; t: number; w: number; h: number };

// Direction a window slides from (when opening) and to (when closing).
type Dir = "top" | "bottom" | "left" | "right";

// Each layout is a function of the live window count, so the grid genuinely
// reflows as windows open and close — exactly like a tiling WM rearranging.
type RectsFn = (n: number) => Rect[];

type LayoutDef = {
  label: string;
  desc: string;
  rects: RectsFn;
  // How many windows this layout cycles through.
  windows: number;
  // Optional per-window slide direction. When omitted, windows fade/scale.
  dirs?: Dir[];
};

const tall: RectsFn = (n) => {
  if (n <= 1) return [{ l: 0, t: 0, w: 100, h: 100 }];
  const master: Rect = { l: 0, t: 0, w: 50, h: 100 };
  const stack = n - 1;
  const h = 100 / stack;
  return [
    master,
    ...Array.from({ length: stack }, (_, i) => ({
      l: 50,
      t: i * h,
      w: 50,
      h,
    })),
  ];
};

const three: RectsFn = (n) => {
  if (n <= 1) return [{ l: 0, t: 0, w: 100, h: 100 }];
  if (n === 2)
    return [
      { l: 0, t: 0, w: 50, h: 100 },
      { l: 50, t: 0, w: 50, h: 100 },
    ];
  // master centred; remaining windows split between a left and right stack
  const master: Rect = { l: 28, t: 0, w: 44, h: 100 };
  const side = n - 1;
  const left = Math.floor(side / 2);
  const right = side - left;
  const leftRects = Array.from({ length: left }, (_, i) => ({
    l: 0,
    t: i * (100 / left),
    w: 28,
    h: 100 / left,
  }));
  const rightRects = Array.from({ length: right }, (_, i) => ({
    l: 72,
    t: i * (100 / right),
    w: 28,
    h: 100 / right,
  }));
  return [master, ...leftRects, ...rightRects];
};

const grid: RectsFn = (n) => {
  if (n <= 1) return [{ l: 0, t: 0, w: 100, h: 100 }];
  if (n === 2)
    return [
      { l: 0, t: 0, w: 50, h: 100 },
      { l: 50, t: 0, w: 50, h: 100 },
    ];
  if (n === 3)
    return [
      { l: 0, t: 0, w: 50, h: 50 },
      { l: 50, t: 0, w: 50, h: 50 },
      { l: 0, t: 50, w: 100, h: 50 },
    ];
  return [
    { l: 0, t: 0, w: 50, h: 50 },
    { l: 50, t: 0, w: 50, h: 50 },
    { l: 0, t: 50, w: 50, h: 50 },
    { l: 50, t: 50, w: 50, h: 50 },
  ];
};

const LAYOUTS = {
  tall: {
    label: "Tall",
    desc: "master & stack",
    rects: tall,
    windows: 3,
    // win 1 slides up from bottom, win 2 in from the right, win 3 up from bottom
    dirs: ["bottom", "right", "bottom"],
  },
  three: {
    label: "Three-Column",
    desc: "master centered",
    rects: three,
    windows: 4,
  },
  grid: { label: "Grid", desc: "even split", rects: grid, windows: 4 },
} satisfies Record<string, LayoutDef>;

type LayoutKey = keyof typeof LAYOUTS;

const TABS: { key: LayoutKey; label: string }[] = [
  { key: "tall", label: "Tall" },
  { key: "three", label: "Three-Column" },
  { key: "grid", label: "Grid" },
];

// The demo lifecycle. `focus` is the index of the highlighted window.
type Step = { count: number; focus: number; hold: number };

// Build an open → hold → close → pause loop for a layout of `max` windows.
// The leading `count: 0` step doubles as the initial delay before the first
// window slides in, and the pause between loops.
function buildSequence(max: number): Step[] {
  const steps: Step[] = [{ count: 0, focus: 0, hold: 500 }];
  for (let n = 1; n <= max; n++) {
    steps.push({ count: n, focus: n - 1, hold: n === max ? 1200 : 850 });
  }
  for (let n = max - 1; n >= 1; n--) {
    steps.push({ count: n, focus: n - 1, hold: 750 });
  }
  return steps;
}

function rectStyle(r: Rect): React.CSSProperties {
  return {
    left: `calc(${r.l}% + ${GAP / 2}px)`,
    top: `calc(${r.t}% + ${GAP / 2}px)`,
    width: `calc(${r.w}% - ${GAP}px)`,
    height: `calc(${r.h}% - ${GAP}px)`,
  };
}

// Transform applied while a window is closed: slide it off in its direction,
// or fall back to a subtle scale when the layout has no directions.
function closedTransform(dir?: Dir): string {
  switch (dir) {
    case "top":
      return "translateY(-130%)";
    case "bottom":
      return "translateY(130%)";
    case "left":
      return "translateX(-130%)";
    case "right":
      return "translateX(130%)";
    default:
      return "scale(0.95)";
  }
}

export function TilingPreview() {
  const [active, setActive] = useState<LayoutKey>("tall");
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(true);

  const layout: LayoutDef = LAYOUTS[active];
  const sequence = useMemo(
    () => buildSequence(layout.windows),
    [layout.windows],
  );

  // Honour reduced-motion: hold a static, fully-populated layout instead.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setAnimate(!mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Restart the lifecycle whenever the user switches layout.
  useEffect(() => {
    setStep(0);
  }, [active]);

  // Advance through the open/close sequence on a loop.
  useEffect(() => {
    if (!animate) return;
    const hold = (sequence[step] ?? sequence[0]).hold;
    const t = setTimeout(() => setStep((s) => (s + 1) % sequence.length), hold);
    return () => clearTimeout(t);
  }, [step, animate, sequence]);

  const { count, focus } = animate
    ? (sequence[step] ?? sequence[0])
    : { count: layout.windows, focus: 0 };

  return (
    <section
      aria-label="Tiling layout preview"
      className="mt-10 w-full max-w-4xl"
    >
      {/* layout tabs */}
      <div
        role="tablist"
        aria-label="Layout"
        className="mx-auto mb-3.5 flex w-fit items-center gap-1 rounded-xl border border-fd-border bg-fd-muted/40 p-1"
      >
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(tab.key)}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5  text-[16.5px] font-medium transition-colors",
                isActive
                  ? "bg-fd-foreground/6 text-fd-foreground shadow-[inset_0_0_0_1px] shadow-fd-border"
                  : "text-fd-muted-foreground hover:text-fd-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* workspace */}
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-fd-border shadow-md">
        {/* Inner layer inset by half a gap. Each tile is also inset by half a
            gap, so the margin around the tiles equals the GAP between them. */}
        <div className="absolute" style={{ inset: GAP / 2 }}>
          {Array.from({ length: layout.windows }, (_, i) => {
            const isOpen = i < count;
            const isFocus = isOpen && i === focus;
            const dir = layout.dirs?.[i];
            // Open windows take their live slot; a closed window is parked at
            // the slot it occupies when it first appears, so it slides in/out
            // from the right place.
            const rect = layout.rects(isOpen ? Math.max(count, 1) : i + 1)[i];

            const style: React.CSSProperties = {
              ...rectStyle(rect),
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? "translate(0,0)" : closedTransform(dir),
              transitionProperty:
                "left, top, width, height, opacity, transform, border-color, box-shadow, color",
              transitionDuration:
                "550ms, 550ms, 550ms, 550ms, 420ms, 520ms, 400ms, 400ms, 400ms",
              transitionTimingFunction:
                "cubic-bezier(0.22,1,0.36,1), cubic-bezier(0.22,1,0.36,1), cubic-bezier(0.22,1,0.36,1), cubic-bezier(0.22,1,0.36,1), ease, cubic-bezier(0.22,1,0.36,1), ease, ease, ease",
            };

            if (isFocus) {
              // gradient border via padding-box/border-box layering
              style.border = "4px solid transparent";
              style.background =
                "linear-gradient(var(--color-fd-muted), var(--color-fd-muted)) padding-box, linear-gradient(120deg, var(--color-brand-pink), var(--color-brand-purple)) border-box";
            }

            return (
              <div
                key={i}
                style={style}
                className={cn(
                  "absolute grid place-items-center rounded-2xl font-mono text-[clamp(20px,4vw,34px)] font-semibold",
                  !isFocus &&
                    "border-4 border-fd-border bg-fd-muted text-fd-muted-foreground/60",
                )}
              >
                <span className={cn(isFocus && "text-gradient")}>{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* caption */}
      <div className="mt-3.5 text-center font-mono text-[12.5px] text-fd-muted-foreground/70">
        <b className="font-semibold text-fd-foreground">{layout.label}</b>
        {` — ${layout.desc}`}
      </div>
    </section>
  );
}
