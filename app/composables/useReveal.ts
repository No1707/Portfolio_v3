type Subscriber = { el: Element; reveal: () => void };

const subscribers = new Set<Subscriber>();
let frame = 0;
let listening = false;

const TRIGGER_RATIO = 0.88;

function viewportHeightPx() {
  return window.innerHeight || document.documentElement.clientHeight;
}

function hasReachedFold(el: Element) {
  return el.getBoundingClientRect().top < viewportHeightPx() * TRIGGER_RATIO;
}

function check() {
  frame = 0;

  for (const subscriber of subscribers) {
    if (hasReachedFold(subscriber.el)) {
      subscribers.delete(subscriber);
      subscriber.reveal();
    }
  }

  if (subscribers.size === 0) stopListening();
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(check);
}

function startListening() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

function stopListening() {
  if (!listening) return;
  listening = false;
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
}

export function useReveal() {
  const el = ref<HTMLElement | null>(null);
  const shown = ref(false);

  onMounted(() => {
    const node = el.value;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || hasReachedFold(node)) {
      shown.value = true;
      return;
    }

    const subscriber: Subscriber = { el: node, reveal: () => (shown.value = true) };
    subscribers.add(subscriber);
    startListening();

    onBeforeUnmount(() => {
      subscribers.delete(subscriber);
      if (subscribers.size === 0) stopListening();
    });
  });

  return { el, shown };
}
