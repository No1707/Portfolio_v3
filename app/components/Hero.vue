<script setup lang="ts">
import { motion, useReducedMotion } from "motion-v";
import { PhArrowDown, PhArrowRight } from "@phosphor-icons/vue";
import { profile } from "#shared/content/site";
import { ui } from "#shared/content/ui";
import type { Ripple } from "~/utils/xray";

const GLOW_UP = 16;
const GLOW_DOWN = 12;
const GLOW_CYCLE = GLOW_UP + GLOW_DOWN;

const within = (box: DOMRect, x: number, y: number) =>
  x >= box.left && x < box.right && y >= box.top && y < box.bottom;

const { t } = useLocale();
const reduceMotion = useReducedMotion();

const section = ref<HTMLElement | null>(null);
const spotlight = ref<HTMLElement | null>(null);
const ripples = ref<Ripple[]>([]);
let rippleId = 0;

const { boxes, measure } = useXrayBoxes(section);

const rise = (delay: number) => ({
  initial: reduceMotion.value ? false : { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] },
});

const removeRipple = (id: number) => {
  ripples.value = ripples.value.filter((item) => item.id !== id);
};

onMounted(() => {
  const hero = section.value;
  if (!hero) return;
  const hosts = [...document.querySelectorAll<HTMLElement>(".xray-host")];
  let pointer: { x: number; y: number } | null = null;
  let inside = false;

  const setAll = (key: "pointer" | "hover" | "xray", value: string) =>
    hosts.forEach((host) => {
      if (host.dataset[key] !== value) host.dataset[key] = value;
    });

  const place = (heroBox: DOMRect, x: number, y: number) =>
    hosts.forEach((host) => {
      const box = host === hero ? heroBox : host.getBoundingClientRect();
      host.style.setProperty("--mx", `${x - box.left}px`);
      host.style.setProperty("--my", `${y - box.top}px`);
    });

  const leave = () => {
    inside = false;
    setAll("pointer", "off");
    setAll("hover", "off");
    setAll("xray", "idle");
    if (spotlight.value) spotlight.value.dataset.active = "false";
  };

  const update = (target: () => Element | null) => {
    if (!pointer) return;
    const heroBox = hero.getBoundingClientRect();
    if (!within(heroBox, pointer.x, pointer.y)) {
      if (inside) leave();
      return;
    }
    if (!inside) measure.value();
    inside = true;
    place(heroBox, pointer.x, pointer.y);
    setAll("pointer", "on");
    setAll("hover", target()?.closest("a, button, [data-menu]") ? "on" : "off");
    if (spotlight.value) spotlight.value.dataset.active = "true";
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer = { x: event.clientX, y: event.clientY };
    update(() => event.target as Element);
  };

  const onScroll = () => {
    const at = pointer;
    if (at) update(() => document.elementFromPoint(at.x, at.y));
  };

  const onOut = (event: PointerEvent) => {
    if (event.relatedTarget) return;
    pointer = null;
    if (inside) leave();
  };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if ((event.target as Element).closest("a, button, dialog, [role=dialog], [data-menu]")) return;
    const heroBox = hero.getBoundingClientRect();
    if (!within(heroBox, event.clientX, event.clientY)) return;
    event.preventDefault();
    place(heroBox, event.clientX, event.clientY);
    setAll("xray", "expanded");
    if (reduceMotion.value) return;
    rippleId += 1;
    ripples.value = [
      ...ripples.value.slice(-3),
      { id: rippleId, x: event.clientX - heroBox.left, y: event.clientY - heroBox.top },
    ];
  };

  const onUp = () => setAll("xray", "idle");

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("pointerout", onOut);

  onBeforeUnmount(() => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("pointerout", onOut);
  });
});

const heroCode =
  '{profile.name} —\n<span className="text-accent">{t(profile.role)}</span>\n<span className="text-lead">{t(profile.location)}</span>';
const projectsCode = "{t(ui.actions.viewWork)}\n<ArrowRight size={16} />";
const aboutCode = "{t(ui.nav.about)}\n<ArrowDown size={14} />";
</script>

<template>
  <section
    id="top"
    ref="section"
    data-pointer="off"
    data-hover="off"
    data-xray="idle"
    class="xray-host relative isolate flex min-h-svh items-center overflow-hidden border-b border-line pt-16 lg:pt-0"
  >
    <div aria-hidden="true" class="grid-backdrop absolute inset-0 -z-10" />
    <div
      ref="spotlight"
      aria-hidden="true"
      data-active="false"
      class="grid-spotlight pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 data-[active=true]:opacity-100"
    />
    <Ripples :ripples="ripples" class-name="-z-10" @done="removeRipple" />

    <template v-if="!reduceMotion">
      <div
        aria-hidden="true"
        class="scan-flash pointer-events-none absolute inset-0 -z-10"
        :style="{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line-lit) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line-lit) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }"
      />
      <div aria-hidden="true" class="scan pointer-events-none absolute inset-0 z-20">
        <div
          class="h-px w-full"
          :style="{
            background:
              'linear-gradient(to right, transparent, var(--accent) 12%, var(--accent) 88%, transparent)',
            boxShadow: '0 0 18px 2px var(--accent-glow)',
          }"
        />
      </div>
    </template>

    <motion.div
      aria-hidden="true"
      class="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full blur-[120px] sm:left-[22%]"
      :style="{ background: 'var(--accent-glow)' }"
      :initial="reduceMotion ? false : { opacity: 0, scale: 0.95 }"
      :animate="
        reduceMotion
          ? { opacity: 1 }
          : { opacity: [0, 1, 0], scale: [0.95, 1.08, 0.95], x: [0, 40, 0] }
      "
      :transition="
        reduceMotion
          ? { duration: 0 }
          : {
              duration: GLOW_CYCLE,
              times: [0, GLOW_UP / GLOW_CYCLE, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }
      "
    />

    <div class="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
      <motion.h1
        v-bind="rise(0.36)"
        data-rise=""
        data-xray="<h1>"
        :data-xray-code="heroCode"
        class="text-display font-semibold text-balance"
      >
        {{ profile.name }} — <span class="text-accent">{{ t(profile.role) }}</span>
        <span class="mt-5 block text-lead font-normal tracking-normal text-muted">
          {{ t(profile.location) }}
        </span>
      </motion.h1>

      <motion.div
        v-bind="rise(0.62)"
        data-rise=""
        class="mt-10 flex flex-wrap items-center gap-3"
      >
        <a
          href="#projects"
          data-xray="<a href=&quot;#projects&quot;>"
          :data-xray-code="projectsCode"
          class="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-contrast transition-colors duration-200 hover:bg-accent-hover"
        >
          {{ t(ui.actions.viewWork) }}
          <PhArrowRight
            :size="16"
            weight="bold"
            aria-hidden="true"
            class="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </a>
        <a
          href="#contact"
          data-xray="<a href=&quot;#contact&quot;>"
          data-xray-code="{t(ui.actions.getInTouch)}"
          class="inline-flex h-12 items-center rounded-full border border-line px-6 text-sm font-medium text-text transition-colors duration-200 hover:border-line-strong hover:bg-surface-hover"
        >
          {{ t(ui.actions.getInTouch) }}
        </a>
      </motion.div>
    </div>

    <div aria-hidden="true" class="xray-layer absolute inset-0 z-10 bg-bg">
      <div class="xray-grid absolute inset-0" />
      <Ripples :ripples="ripples" />
      <XrayBoxes :boxes="boxes" />
    </div>
    <div aria-hidden="true" class="xray-ring absolute z-10" />

    <motion.a
      v-bind="rise(0.8)"
      data-rise=""
      href="#about"
      data-xray="<a href=&quot;#about&quot;>"
      :data-xray-code="aboutCode"
      class="absolute right-5 bottom-8 hidden items-center gap-2 text-faint transition-colors duration-200 hover:text-accent sm:right-8 sm:flex"
    >
      <span class="label">{{ t(ui.nav.about) }}</span>
      <PhArrowDown :size="14" weight="bold" aria-hidden="true" class="animate-bounce" />
    </motion.a>
  </section>
</template>
