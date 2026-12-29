"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

export type Ripple = { id: number; x: number; y: number };

type XrayAlign = "start" | "end";

type XrayBox = {
  id: number;
  tag: string;
  code: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rawY: number;
  rawBottom: number;
  hostH: number;
  align: XrayAlign;
};

type Frame = { left: number; top: number; width: number; height: number };

const TOKENS = /(\{[^}]*\}|<\/?[A-Za-z][^>]*>)/g;

function closingTag(tag: string) {
  const name = /^<\s*([A-Za-z][\w.]*)/.exec(tag)?.[1];
  return name ? `</${name}>` : "";
}

function Line({ source }: { source: string }) {
  return source
    .split(TOKENS)
    .filter(Boolean)
    .map((part, index) => (
      <span
        key={index}
        className={
          part.startsWith("{") ? "text-text" : part.startsWith("<") ? "text-accent" : "text-muted"
        }
      >
        {part}
      </span>
    ));
}

export function Ripples({
  ripples,
  className = "",
  onDone,
}: {
  ripples: { id: number; x: number; y: number }[];
  className?: string;
  onDone?: (id: number) => void;
}) {
  return ripples.map((ripple) => (
    <span
      key={ripple.id}
      aria-hidden
      className={`grid-ripple pointer-events-none absolute inset-0 ${className}`}
      style={{ "--cx": `${ripple.x}px`, "--cy": `${ripple.y}px` } as CSSProperties}
      onAnimationEnd={onDone ? () => onDone(ripple.id) : undefined}
    />
  ));
}

export function useXrayBoxes(host: RefObject<HTMLElement | null>) {
  const [boxes, setBoxes] = useState<XrayBox[]>([]);

  const measure = useRef(() => {});

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const run = () => {
      const origin = root.getBoundingClientRect();
      setBoxes(
        [...root.querySelectorAll<HTMLElement>("[data-xray]")]
          .map((el, id) => {
            const box = el.getBoundingClientRect();
            const auto = box.left + box.width / 2 - origin.left > origin.width / 2 ? "end" : "start";
            return {
              id,
              tag: el.dataset.xray ?? "",
              code: el.dataset.xrayCode ?? "",
              x: Math.round(box.left - origin.left),
              y: Math.round(box.top - origin.top),
              w: Math.round(box.width),
              h: Math.round(box.height),
              rawY: box.top - origin.top,
              rawBottom: box.bottom - origin.top,
              hostH: Math.round(origin.height),
              align: (el.dataset.xrayAlign as XrayAlign | undefined) ?? auto,
            };
          })
          .filter((box) => box.w > 0 && box.h > 0),
      );
    };
    measure.current = run;
    const settle = window.setTimeout(run, 1200);
    const observer = new ResizeObserver(run);
    observer.observe(root);
    root.querySelectorAll("[data-xray]").forEach((el) => observer.observe(el));
    document.fonts.ready.then(run);
    return () => {
      window.clearTimeout(settle);
      observer.disconnect();
    };
  }, [host]);

  return { boxes, measure };
}

const LINE_HEIGHT = 18;
const PADDING = 8;

const lines = (box: XrayBox) => box.code.split("\n").filter(Boolean);

function frameOf(box: XrayBox, size?: { w: number; h: number }): Frame {
  const width = Math.max(box.w, size?.w ?? box.w);
  const height = Math.max(box.h, size?.h ?? box.h);
  const up = box.y + (lines(box).length + 2) * LINE_HEIGHT + PADDING > box.hostH;

  return {
    width,
    height,
    left: box.align === "end" ? box.x + box.w - width : box.x,
    top: up ? box.y + box.h - height : box.y,
  };
}

function XrayBlock({
  box,
  frame,
  lineTop,
  gap,
  columnX,
  onMeasure,
}: {
  box: XrayBox;
  frame: Frame;
  lineTop?: number;
  gap: number;
  columnX: number;
  onMeasure: (id: number, size: { w: number; h: number }) => void;
}) {
  const code = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = code.current;
    if (!el) return;
    onMeasure(box.id, { w: Math.ceil(el.scrollWidth), h: Math.ceil(el.scrollHeight) });
  }, [box, onMeasure]);

  const reach = frame.left - columnX;

  return (
    <div>
      {lineTop !== undefined && gap >= 8 && (
        <>
          <div
            className="absolute w-px bg-accent/50"
            style={{ left: columnX, top: lineTop, height: Math.max(0, frame.top - lineTop) }}
          >
            <span className="tnum absolute top-1/2 right-2 -translate-y-1/2 font-mono text-[11px] text-accent">
              {gap}px
            </span>
          </div>
          {reach > 16 && (
            <div
              className="absolute h-px bg-accent/50"
              style={{ left: columnX, top: frame.top, width: reach - 8 }}
            />
          )}
        </>
      )}

      <div
        className="absolute rounded-sm border border-dashed border-accent/60"
        style={{ left: frame.left, top: frame.top, width: frame.width, height: frame.height }}
      />

      <code
        ref={code}
        className="absolute inline-block px-2 py-1 font-mono text-[11px] leading-relaxed whitespace-pre"
        style={{ left: frame.left, top: frame.top }}
      >
        <span className="block text-accent">{box.tag}</span>
        {lines(box).map((line, key) => (
          <span key={key} className="block pl-4">
            <Line source={line} />
          </span>
        ))}
        <span className="block text-accent">{closingTag(box.tag)}</span>
      </code>
    </div>
  );
}

export function XrayBoxes({ boxes }: { boxes: XrayBox[] }) {
  const [sizes, setSizes] = useState<Record<number, { w: number; h: number }>>({});

  const onMeasure = useCallback((id: number, size: { w: number; h: number }) => {
    setSizes((current) =>
      current[id]?.w === size.w && current[id]?.h === size.h ? current : { ...current, [id]: size },
    );
  }, []);

  const columnX = Math.min(...boxes.map((box) => box.x)) - 12;
  const frames = boxes.map((box) => frameOf(box, sizes[box.id]));

  return boxes.map((box, index) => {
    const above = frames.slice(0, index).map((frame, key) => ({ frame, box: boxes[key] }));
    const anchor = above.reduce<(typeof above)[number] | undefined>(
      (lowest, item) =>
        !lowest || item.frame.top + item.frame.height > lowest.frame.top + lowest.frame.height
          ? item
          : lowest,
      undefined,
    );

    return (
      <XrayBlock
        key={box.id}
        box={box}
        frame={frames[index]}
        lineTop={anchor && anchor.frame.top + anchor.frame.height}
        gap={anchor ? Math.round(box.rawY - anchor.box.rawBottom) : 0}
        columnX={columnX}
        onMeasure={onMeasure}
      />
    );
  });
}
