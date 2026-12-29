<script setup lang="ts">
import { AnimatePresence, motion, useScroll, useSpring } from "motion-v";
import { PhArrowUp, PhCaretDown, PhList, PhX } from "@phosphor-icons/vue";
import type { Locale } from "#shared/lib/i18n";
import { ui } from "#shared/content/ui";
import { buildMenu, type MenuItem, type MenuSection } from "#shared/content/nav";

const props = withDefaults(
  defineProps<{
    home?: boolean;
    paths?: Record<Locale, string>;
    section?: MenuSection;
    currentHref?: string;
  }>(),
  { home: true },
);

const SECTIONS = ["about", "services", "projects", "stack", "contact"] as const;
const SPY_OFFSET = 96;
const RESUME = "/CV_Nolan_Boisel.pdf";

const { locale, t } = useLocale();

const menu = computed<MenuItem[]>(() => buildMenu(locale.value));

const active = ref<MenuSection | null>(null);
const scrolled = ref(false);
const past = ref(false);
const menuOpen = ref(false);
const expanded = ref<string[]>(props.section ? [props.section] : []);

const mobileMenu = ref<HTMLElement | null>(null);
const menuButton = ref<HTMLButtonElement | null>(null);

const { scrollYProgress } = useScroll();
const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

const hrefFor = (id: MenuItem["id"]) => {
  if (id === "home") return props.home ? "#top" : `/${locale.value}`;
  return props.home ? `#${id}` : `/${locale.value}#${id}`;
};

const isActive = (id: MenuItem["id"]) =>
  id === "home"
    ? props.home && active.value === null
    : (props.home ? active.value : props.section) === id;

const isOpen = (id: string) => expanded.value.includes(id);

const toggle = (id: string) => {
  expanded.value = isOpen(id)
    ? expanded.value.filter((item) => item !== id)
    : [...expanded.value, id];
};

const showTop = computed(() => active.value !== null || past.value);

const scrollToTop = () => window.scrollTo({ top: 0 });

onMounted(() => {
  let frame = 0;

  const measure = () => {
    frame = 0;
    scrolled.value = window.scrollY > 12;
    past.value = window.scrollY > window.innerHeight;

    let current: MenuSection | null = null;
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= SPY_OFFSET) current = id;
    }

    const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
    active.value = atBottom ? SECTIONS[SECTIONS.length - 1]! : current;
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  });
});

const onKey = (event: KeyboardEvent) => {
  if (event.key === "Escape") menuOpen.value = false;
  const dialog = mobileMenu.value;
  if (event.key !== "Tab" || !dialog) return;

  const items = [...dialog.querySelectorAll<HTMLElement>("a[href], button")];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;

  const current = document.activeElement;
  if (!dialog.contains(current)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && current === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
};

watch(menuOpen, (open) => {
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    window.addEventListener("keydown", onKey);
  } else {
    window.removeEventListener("keydown", onKey);
    menuButton.value?.focus();
  }
});

onBeforeUnmount(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKey);
});
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-line bg-bg lg:flex"
  >
    <div class="flex flex-1 flex-col overflow-y-auto px-5 py-8">
      <Logo />

      <nav :aria-label="t(ui.navigation.primary)" class="mt-10">
        <ul class="flex flex-col gap-0.5">
          <li v-for="item in menu" :key="item.id">
            <div class="relative flex items-center">
              <motion.span
                v-if="isActive(item.id)"
                layoutId="nav-active"
                aria-hidden="true"
                class="absolute inset-y-1.5 left-0 w-px bg-accent"
                :transition="{ type: 'spring', stiffness: 380, damping: 32 }"
              />
              <a
                :href="hrefFor(item.id)"
                :aria-current="isActive(item.id) ? 'true' : undefined"
                class="label flex-1 rounded-lg px-3.5 py-2.5 transition-colors duration-200"
                :class="isActive(item.id) ? 'text-text' : 'text-faint hover:text-muted'"
              >
                {{ item.label }}
              </a>
              <button
                v-if="item.children"
                type="button"
                :aria-expanded="isOpen(item.id)"
                :aria-controls="`nav-${item.id}`"
                :aria-label="item.label"
                class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-faint transition-colors duration-200 hover:text-text"
                @click="toggle(item.id)"
              >
                <PhCaretDown
                  :size="10"
                  weight="bold"
                  aria-hidden="true"
                  class="transition-transform duration-200"
                  :class="isOpen(item.id) ? 'rotate-180' : ''"
                />
              </button>
            </div>

            <AnimatePresence v-if="item.children" :initial="false">
              <motion.ul
                v-if="isOpen(item.id)"
                :id="`nav-${item.id}`"
                :initial="{ height: 0, opacity: 0 }"
                :animate="{ height: 'auto', opacity: 1 }"
                :exit="{ height: 0, opacity: 0 }"
                :transition="{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }"
                class="ml-3.5 overflow-hidden border-l border-line"
              >
                <li v-for="child in item.children" :key="child.id">
                  <NuxtLink
                    :to="child.href"
                    :aria-current="child.href === currentHref ? 'page' : undefined"
                    class="block py-2 pl-3.5 text-sm transition-colors duration-200 hover:text-text"
                    :class="child.href === currentHref ? 'text-accent' : 'text-muted'"
                  >
                    {{ child.label }}
                  </NuxtLink>
                </li>
              </motion.ul>
            </AnimatePresence>
          </li>
          <li>
            <a
              :href="RESUME"
              target="_blank"
              rel="noreferrer noopener"
              :title="t(ui.actions.openResume)"
              class="label block rounded-lg px-3.5 py-2.5 text-accent transition-colors duration-200 hover:text-accent-hover"
            >
              {{ t(ui.actions.resume) }}
            </a>
          </li>
        </ul>
      </nav>

      <div class="mt-auto flex items-center gap-2 pt-10">
        <LangToggle :paths="paths" />
        <ThemeToggle />
      </div>
    </div>

    <motion.div
      aria-hidden="true"
      :style="{ scaleY: progress }"
      class="absolute inset-y-0 right-0 w-px origin-top bg-accent"
    />
  </aside>

  <header class="fixed inset-x-0 top-0 z-50 lg:hidden">
    <div aria-hidden="true" class="bg-bg">
      <motion.div :style="{ scaleX: progress }" class="h-px origin-left bg-accent" />
    </div>

    <div
      class="transition-colors duration-300"
      :class="
        scrolled ? 'border-b border-line bg-bg/75 backdrop-blur-xl' : 'border-b border-transparent'
      "
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-end gap-2 px-5 sm:px-8">
        <a
          :href="RESUME"
          target="_blank"
          rel="noreferrer noopener"
          :title="t(ui.actions.openResume)"
          class="label flex h-11 items-center rounded-full border border-line px-3.5 text-accent transition-colors duration-200 hover:border-line-strong hover:text-accent-hover"
        >
          {{ t(ui.actions.resume) }}
        </a>
        <LangToggle :paths="paths" />
        <ThemeToggle />
        <button
          ref="menuButton"
          type="button"
          :aria-label="t(ui.actions.openMenu)"
          :aria-expanded="menuOpen"
          class="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
          @click="menuOpen = true"
        >
          <PhList :size="17" weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  </header>

  <button
    type="button"
    :aria-label="t(ui.actions.backToTop)"
    :aria-hidden="!showTop"
    :tabindex="showTop ? 0 : -1"
    class="fixed right-5 bottom-5 z-50 grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-bg/75 text-muted backdrop-blur-xl transition-[opacity,translate,color,border-color] duration-300 hover:border-line-strong hover:text-text sm:right-8 sm:bottom-8"
    :class="showTop ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'"
    @click="scrollToTop"
  >
    <PhArrowUp :size="17" weight="bold" aria-hidden="true" />
  </button>

  <AnimatePresence>
    <motion.div
      v-if="menuOpen"
      ref="mobileMenu"
      role="dialog"
      aria-modal="true"
      :aria-label="t(ui.navigation.menu)"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ duration: 0.2, ease: 'easeOut' }"
      class="fixed inset-0 z-50 overflow-y-auto bg-bg/95 backdrop-blur-xl lg:hidden"
    >
      <div class="flex h-16 items-center justify-end px-5">
        <button
          type="button"
          :aria-label="t(ui.actions.closeMenu)"
          autofocus
          class="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-muted"
          @click="menuOpen = false"
        >
          <PhX :size="17" weight="bold" aria-hidden="true" />
        </button>
      </div>

      <nav :aria-label="t(ui.navigation.primary)" class="px-5 pt-2 pb-10">
        <ul class="flex flex-col">
          <motion.li
            v-for="(item, index) in menu"
            :key="item.id"
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ delay: 0.04 * index + 0.05, duration: 0.3, ease: 'easeOut' }"
            class="border-b border-line"
          >
            <a
              :href="hrefFor(item.id)"
              class="flex items-baseline gap-4 py-4 text-h3 text-text"
              @click="menuOpen = false"
            >
              <span class="label text-faint">{{ String(index + 1).padStart(2, "0") }}</span>
              {{ item.label }}
            </a>
            <ul v-if="item.children" class="-mt-1 space-y-0.5 pb-4 pl-10">
              <li v-for="child in item.children" :key="child.id">
                <NuxtLink
                  :to="child.href"
                  :aria-current="child.href === currentHref ? 'page' : undefined"
                  class="block py-1.5 text-sm"
                  :class="child.href === currentHref ? 'text-accent' : 'text-muted'"
                  @click="menuOpen = false"
                >
                  {{ child.label }}
                </NuxtLink>
              </li>
            </ul>
          </motion.li>
          <motion.li
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ delay: 0.04 * menu.length + 0.05, duration: 0.3, ease: 'easeOut' }"
            class="border-b border-line"
          >
            <a
              :href="RESUME"
              target="_blank"
              rel="noreferrer noopener"
              class="flex items-baseline gap-4 py-4 text-h3 text-text"
              @click="menuOpen = false"
            >
              <span class="label text-faint">{{
                String(menu.length + 1).padStart(2, "0")
              }}</span>
              {{ t(ui.actions.resume) }}
            </a>
          </motion.li>
        </ul>
      </nav>
    </motion.div>
  </AnimatePresence>
</template>
