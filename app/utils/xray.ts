export type Ripple = { id: number; x: number; y: number };

export type XrayAlign = "start" | "end";

export type XrayBox = {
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

export type Frame = { left: number; top: number; width: number; height: number };

export const LINE_HEIGHT = 18;
export const PADDING = 8;

const TOKENS = /(\{[^}]*\}|<\/?[A-Za-z][^>]*>)/g;

export function closingTag(tag: string) {
  const name = /^<\s*([A-Za-z][\w.]*)/.exec(tag)?.[1];
  return name ? `</${name}>` : "";
}

export function tokenize(source: string) {
  return source
    .split(TOKENS)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      className: part.startsWith("{")
        ? "text-text"
        : part.startsWith("<")
          ? "text-accent"
          : "text-muted",
    }));
}

export const codeLines = (box: XrayBox) => box.code.split("\n").filter(Boolean);

export function frameOf(box: XrayBox, size?: { w: number; h: number }): Frame {
  const width = Math.max(box.w, size?.w ?? box.w);
  const height = Math.max(box.h, size?.h ?? box.h);
  const up = box.y + (codeLines(box).length + 2) * LINE_HEIGHT + PADDING > box.hostH;

  return {
    width,
    height,
    left: box.align === "end" ? box.x + box.w - width : box.x,
    top: up ? box.y + box.h - height : box.y,
  };
}
