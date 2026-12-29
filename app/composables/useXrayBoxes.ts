import type { XrayAlign, XrayBox } from "~/utils/xray";

export function useXrayBoxes(host: Ref<HTMLElement | null>) {
  const boxes = ref<XrayBox[]>([]);
  const measure = ref(() => {});

  onMounted(() => {
    const root = host.value;
    if (!root) return;

    const run = () => {
      const origin = root.getBoundingClientRect();
      boxes.value = [...root.querySelectorAll<HTMLElement>("[data-xray]")]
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
        .filter((box) => box.w > 0 && box.h > 0);
    };

    measure.value = run;
    const settle = window.setTimeout(run, 1200);
    const observer = new ResizeObserver(run);
    observer.observe(root);
    root.querySelectorAll("[data-xray]").forEach((el) => observer.observe(el));
    document.fonts.ready.then(run);

    onBeforeUnmount(() => {
      window.clearTimeout(settle);
      observer.disconnect();
    });
  });

  return { boxes, measure };
}
