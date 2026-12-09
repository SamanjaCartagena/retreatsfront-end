"use client";

import * as React from "react";

export interface ConstellationItem {
  src: string;
  alt?: string;
  title?: string;
  /** Items that share a tag form a constellation. */
  tags: string[];
}

export interface ConstellationGalleryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: ConstellationItem[];
  /** Thumbnail diameter in pixels. */
  starSize?: number;
  /** Idle drift amplitude in pixels; 0 keeps the stars still. */
  drift?: number;
  /** Seed for the scatter layout, so the same items land in the same places. */
  seed?: number;
  /** Highlight one constellation after another while nobody is hovering. */
  autoplay?: boolean;
  /** Milliseconds each autoplay constellation stays lit. */
  autoplayInterval?: number;
  onSelect?: (index: number, item: ConstellationItem) => void;
  /** React 19 passes `ref` as a regular prop. */
  ref?: React.Ref<HTMLDivElement>;
}

type Point = { x: number; y: number };
type Edge = [number, number];

/* Theme colour. Change it here to restyle the whole gallery (frame, photo rings, lines, labels). */
const THEME = "#4b6f27";
/* The same colour as "r,g,b", used for the glow and the faint background dots. Keep it in step with THEME. */
const THEME_RGB = "75,111,39";
/* A slightly deeper shade for thin lines and small text. */
const THEME_DEEP = "#3b581f";
/* Panel background. */
const PANEL_BG = "#ffffff";

const GATHER_MS = 650;
const LINE_MS = 420;
const IDLE_BEFORE_AUTOPLAY_MS = 2400;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rejection-sampled scatter in percent of the stage, keeping stars at least
// `minDist` apart (distance measured with the stage's 16:10 shape in mind).
function scatter(count: number, seed: number, minDist: number): Point[] {
  const random = mulberry32(seed);
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    let best: Point | null = null;
    let bestScore = -1;
    for (let attempt = 0; attempt < 60; attempt++) {
      const candidate = { x: 9 + random() * 82, y: 12 + random() * 76 };
      const nearest = points.reduce((m, p) => Math.min(m, Math.hypot(candidate.x - p.x, (candidate.y - p.y) * 0.625)), Infinity);
      if (nearest >= minDist) {
        best = candidate;
        break;
      }
      if (nearest > bestScore) {
        bestScore = nearest;
        best = candidate;
      }
    }
    points.push(best ?? { x: 50, y: 50 });
  }
  return points;
}

// Prim's minimum spanning tree over pixel positions: the fewest lines that still
// join every member, which is what makes it read as a constellation.
function spanningTree(indices: number[], at: (index: number) => Point): Edge[] {
  if (indices.length < 2) return [];
  const inTree = new Set<number>([indices[0]!]);
  const edges: Edge[] = [];
  while (inTree.size < indices.length) {
    let best: Edge | null = null;
    let bestDist = Infinity;
    for (const a of inTree) {
      for (const b of indices) {
        if (inTree.has(b)) continue;
        const pa = at(a);
        const pb = at(b);
        const d = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        if (d < bestDist) {
          bestDist = d;
          best = [a, b];
        }
      }
    }
    if (!best) break;
    inTree.add(best[1]);
    edges.push(best);
  }
  return edges;
}

export function ConstellationGallery({
  items,
  starSize = 85,
  drift = 10,
  seed = 7,
  autoplay = false,
  autoplayInterval = 8300,
  onSelect,
  ref,
  className,
  style,
  ...rest
}: ConstellationGalleryProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const starRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const wrapRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [autoTag, setAutoTag] = React.useState<string | null>(null);
  const [gathered, setGathered] = React.useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const live = React.useRef({ raf: 0, start: 0, lastInput: -Infinity, lines: new Map<string, SVGLineElement>(), flights: [] as Animation[] });

  // `starSize` is the size on a wide screen; on narrow stages it scales down with the width.
  const [stageWidth, setStageWidth] = React.useState(0);
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setStageWidth(stage.getBoundingClientRect().width));
    observer.observe(stage);
    setStageWidth(stage.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);
  const size = stageWidth > 0 ? Math.round(Math.min(starSize, Math.max(40, stageWidth * 0.13))) : starSize;

  const setRootRef = (node: HTMLDivElement | null) => {
    stageRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const positions = React.useMemo(() => scatter(items.length, seed, 15), [items.length, seed]);
  const tags = React.useMemo(() => Array.from(new Set(items.flatMap((item) => item.tags))), [items]);
  const phases = React.useMemo(() => {
    const random = mulberry32(seed + 1);
    return items.map(() => ({ px: random() * Math.PI * 2, py: random() * Math.PI * 2, fx: 0.18 + random() * 0.12, fy: 0.14 + random() * 0.12 }));
  }, [items, seed]);

  const focusIndex = gathered ?? hovered;
  const activeTags = React.useMemo(() => {
    if (focusIndex !== null) return new Set(items[focusIndex]?.tags ?? []);
    if (autoTag) return new Set([autoTag]);
    return null;
  }, [focusIndex, autoTag, items]);
  const members = React.useMemo(() => {
    if (!activeTags) return null;
    return items.map((_, index) => index).filter((index) => items[index]!.tags.some((tag) => activeTags.has(tag)));
  }, [activeTags, items]);
  const memberSet = React.useMemo(() => (members ? new Set(members) : null), [members]);
  const label = focusIndex !== null ? items[focusIndex]?.tags.join(" · ") : autoTag;

  React.useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(motion.matches);
    onMotion();
    motion.addEventListener("change", onMotion);
    return () => motion.removeEventListener("change", onMotion);
  }, []);

  // Idle drift and line following run in one frame loop; lines are plain <line>
  // elements kept in a map so hover can redraw them without React re-rendering.
  React.useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;
    const s = live.current;
    const box = stage.getBoundingClientRect();
    const edges = members ? spanningTree(members, (i) => ({ x: positions[i]!.x * box.width, y: positions[i]!.y * box.height })) : [];
    const wanted = new Set(edges.map(([a, b]) => `${a}-${b}`));
    for (const [key, line] of s.lines) {
      if (!wanted.has(key)) {
        line.remove();
        s.lines.delete(key);
      }
    }
    for (const [a, b] of edges) {
      const key = `${a}-${b}`;
      if (s.lines.has(key)) continue;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("data-edge", key);
      line.setAttribute("stroke", "currentColor");
      line.setAttribute("stroke-width", "1.25");
      line.setAttribute("stroke-linecap", "round");
      svg.appendChild(line);
      s.lines.set(key, line);
      if (!reducedMotion) {
        line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: LINE_MS, easing: "ease-out" });
      }
    }

    const center = (index: number) => {
      const star = starRefs.current[index];
      const rect = stage.getBoundingClientRect();
      if (!star) return { x: 0, y: 0 };
      const r = star.getBoundingClientRect();
      return { x: r.left - rect.left + r.width / 2, y: r.top - rect.top + r.height / 2 };
    };

    const frame = (now: number) => {
      s.raf = 0;
      if (!s.start) s.start = now;
      const t = (now - s.start) / 1000;
      const still = reducedMotion || drift === 0 || gathered !== null;
      for (let i = 0; i < items.length; i++) {
        const star = starRefs.current[i];
        if (!star) continue;
        const p = phases[i]!;
        const dx = still ? 0 : Math.sin(t * p.fx * Math.PI * 2 + p.px) * drift;
        const dy = still ? 0 : Math.cos(t * p.fy * Math.PI * 2 + p.py) * drift;
        star.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
      }
      for (const [key, line] of s.lines) {
        const [a, b] = key.split("-").map(Number) as [number, number];
        const pa = center(a);
        const pb = center(b);
        line.setAttribute("x1", pa.x.toFixed(1));
        line.setAttribute("y1", pa.y.toFixed(1));
        line.setAttribute("x2", pb.x.toFixed(1));
        line.setAttribute("y2", pb.y.toFixed(1));
      }
      if ((!still || s.lines.size > 0 || s.flights.length > 0) && !document.hidden) s.raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!s.raf) s.raf = requestAnimationFrame(frame);
    };
    kick();
    document.addEventListener("visibilitychange", kick);
    return () => {
      document.removeEventListener("visibilitychange", kick);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [members, positions, phases, items.length, drift, gathered, reducedMotion]);

  React.useEffect(() => {
    if (!autoplay || tags.length === 0) return;
    let cursor = -1;
    const tick = () => {
      const idle = performance.now() - live.current.lastInput > IDLE_BEFORE_AUTOPLAY_MS;
      if (!idle || hovered !== null || gathered !== null) {
        setAutoTag(null);
        return;
      }
      cursor = (cursor + 1) % tags.length;
      setAutoTag(tags[cursor] ?? null);
    };
    tick();
    const timer = window.setInterval(tick, autoplayInterval);
    return () => window.clearInterval(timer);
  }, [autoplay, autoplayInterval, tags, hovered, gathered]);

  // Gathering is a FLIP: every member records where it is, the layout jumps to the
  // ring, and WAAPI plays the difference backwards so nothing teleports.
  const flyTo = React.useCallback(
    (index: number | null) => {
      const stage = stageRef.current;
      if (!stage) return;
      const s = live.current;
      for (const flight of s.flights) flight.cancel();
      s.flights = [];
      const rect = stage.getBoundingClientRect();
      const ringMembers = index === null ? [] : items.map((_, i) => i).filter((i) => i !== index && items[i]!.tags.some((tag) => items[index]!.tags.includes(tag)));
      // The caption needs the bottom strip, so the whole formation centres on the free area above it.
      const captionReserve = index !== null && items[index]?.title ? 72 : 48;
      const freeHeight = rect.height - captionReserve;
      const centerY = (freeHeight / 2 / rect.height) * 100;
      const ringScale = Math.min(1.25, Math.max(0.8, ((2 * Math.PI * Math.min(rect.width, freeHeight) * 0.34) / Math.max(1, ringMembers.length) / size) * 0.85));
      const radius = Math.min(Math.min(rect.width, freeHeight) * 0.34, freeHeight / 2 - (size * ringScale) / 2 - 8);
      const heroScale = Math.min(freeHeight * 0.5, rect.width * 0.32, (radius - (size * ringScale) / 2) * 2 - 12) / size;
      for (let i = 0; i < items.length; i++) {
        const wrap = wrapRefs.current[i];
        if (!wrap) continue;
        const home = positions[i]!;
        let target = { x: home.x, y: home.y, scale: 1 };
        if (index !== null) {
          if (i === index) target = { x: 50, y: centerY, scale: heroScale };
          else {
            const k = ringMembers.indexOf(i);
            if (k >= 0) {
              const angle = -Math.PI / 2 + (k / ringMembers.length) * Math.PI * 2;
              target = { x: 50 + ((Math.cos(angle) * radius) / rect.width) * 100, y: centerY + ((Math.sin(angle) * radius) / rect.height) * 100, scale: ringScale };
            }
          }
        }
        const dx = ((target.x - home.x) / 100) * rect.width;
        const dy = ((target.y - home.y) / 100) * rect.height;
        const to = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${target.scale.toFixed(3)})`;
        const from = getComputedStyle(wrap).transform;
        wrap.style.transform = to;
        if (reducedMotion) continue;
        const flight = wrap.animate([{ transform: from === "none" ? "translate(0px, 0px) scale(1)" : from }, { transform: to }], {
          duration: GATHER_MS,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
        s.flights.push(flight);
        flight.finished.then(() => {
          s.flights = s.flights.filter((f) => f !== flight);
        }).catch(() => undefined);
      }
    },
    [items, positions, size, reducedMotion],
  );

  const gather = React.useCallback(
    (index: number | null) => {
      live.current.lastInput = performance.now();
      setGathered(index);
      flyTo(index);
      if (index !== null) onSelect?.(index, items[index]!);
    },
    [flyTo, onSelect, items],
  );

  React.useEffect(() => {
    if (gathered === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") gather(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gathered, gather]);

  const hero = gathered !== null ? items[gathered] : null;

  return (
    <div
      ref={setRootRef}
      data-slot="constellation-gallery"
      data-state={gathered !== null ? "gathered" : activeTags ? "lit" : "idle"}
      className={cx("relative isolate aspect-[4/5] w-full overflow-hidden rounded-3xl border text-stone-800 shadow-lg sm:aspect-[16/10]", className)}
      style={{ borderColor: `${THEME}66`, background: PANEL_BG, ...style }}
      onPointerMove={() => {
        live.current.lastInput = performance.now();
      }}
      onClick={(event) => {
        if (gathered !== null && event.target === event.currentTarget) gather(null);
      }}
      {...rest}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: `radial-gradient(ellipse at 50% 40%, ${THEME}1f, transparent 70%)` }}
      />
      {/* A few faint background dots in the theme colour */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage: [
            `radial-gradient(1.5px 1.5px at 12% 22%, rgba(${THEME_RGB},0.7) 50%, transparent 51%)`,
            `radial-gradient(1px 1px at 31% 68%, rgba(${THEME_RGB},0.5) 50%, transparent 51%)`,
            `radial-gradient(1.5px 1.5px at 47% 14%, rgba(${THEME_RGB},0.6) 50%, transparent 51%)`,
            `radial-gradient(1px 1px at 63% 81%, rgba(${THEME_RGB},0.5) 50%, transparent 51%)`,
            `radial-gradient(1.5px 1.5px at 78% 33%, rgba(${THEME_RGB},0.7) 50%, transparent 51%)`,
            `radial-gradient(1px 1px at 90% 62%, rgba(${THEME_RGB},0.5) 50%, transparent 51%)`,
            `radial-gradient(1px 1px at 22% 90%, rgba(${THEME_RGB},0.4) 50%, transparent 51%)`,
            `radial-gradient(1px 1px at 70% 8%, rgba(${THEME_RGB},0.4) 50%, transparent 51%)`,
          ].join(", "),
        }}
      />
      <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" style={{ color: THEME_DEEP, opacity: 0.8 }} />

      {items.map((item, index) => {
        const p = positions[index]!;
        const isMember = memberSet ? memberSet.has(index) : true;
        const isFocus = focusIndex === index;
        const isHero = gathered === index;
        return (
          <div
            key={`${item.src}-${index}`}
            ref={(node) => {
              wrapRefs.current[index] = node;
            }}
            className="absolute"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, zIndex: isHero ? 30 : isMember && memberSet ? 20 : 10 }}
          >
            <button
              ref={(node) => {
                starRefs.current[index] = node;
              }}
              type="button"
              data-star
              data-index={index}
              data-member={memberSet ? isMember : undefined}
              data-hero={isHero || undefined}
              aria-label={item.title ?? item.alt ?? `Image ${index + 1}`}
              aria-pressed={isHero}
              onPointerEnter={() => {
                live.current.lastInput = performance.now();
                setHovered(index);
              }}
              onPointerLeave={() => setHovered((h) => (h === index ? null : h))}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered((h) => (h === index ? null : h))}
              onClick={() => gather(isHero ? null : index)}
              className={cx(
                "block size-full overflow-hidden rounded-full border-2 bg-stone-200 shadow-md transition-[opacity,scale,box-shadow] duration-500",
                "focus-visible:[outline:2px_solid_transparent] focus-visible:ring-2 focus-visible:ring-[#4b6f27] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                memberSet && !isMember && "opacity-25",
                memberSet && isMember && !isHero && "scale-110",
                isFocus && !isHero && "scale-125",
                isHero && "rounded-2xl",
              )}
              style={{
                borderColor: THEME,
                boxShadow: memberSet && isMember && !isHero ? `0 0 24px -4px rgba(${THEME_RGB},0.95)` : undefined,
                transition: isHero ? "border-radius 0.4s" : undefined,
              }}
            >
              <img src={item.src} alt={item.alt ?? ""} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
            </button>
          </div>
        );
      })}

      {label && gathered === null && (
        <div data-label className="pointer-events-none absolute left-4 top-4 rounded-full border bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest shadow-sm backdrop-blur" style={{ borderColor: `${THEME}99`, color: THEME_DEEP }}>
          ✦ {label}
        </div>
      )}
      {hero && (
        <div data-caption className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex justify-center">
          <div className="mx-3 flex flex-col items-center gap-0.5 rounded-xl border border-stone-200 bg-white/90 px-5 py-2.5 text-center shadow-md backdrop-blur">
            {hero.title && <p className="font-serif text-lg font-semibold text-stone-900">{hero.title}</p>}
            <p className="text-[11px] font-medium uppercase tracking-widest" style={{ color: THEME_DEEP }}>
              {hero.tags.join(" · ")} · Click again to close
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConstellationGallery;