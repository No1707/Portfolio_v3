<script setup lang="ts">
import { isLocale, locales, t as translate, type Locale } from "#shared/lib/i18n";
import { absolute } from "#shared/lib/site-url";
import { fullName } from "#shared/content/site";
import { findPage, pageById, pageHref, pagePaths } from "#shared/content/pages";
import { menuSectionOf } from "#shared/content/nav";
import { ui } from "#shared/content/ui";

const route = useRoute();
const lang = Array.isArray(route.params.lang) ? route.params.lang[0] : route.params.lang;
const path = Array.isArray(route.params.path) ? route.params.path : [route.params.path];

if (!lang || !isLocale(lang)) {
  throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}

const locale = lang as Locale;
const page = findPage(locale, path.filter(Boolean) as string[]);

if (!page) {
  throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}

const { t } = useLocale();

const paths = pagePaths(page);
const title = `${translate(page.metaTitle, locale)} · ${fullName}`;
const description = translate(page.description, locale);

useSiteHead({ locale, title, description, paths, xDefault: paths.fr });

const parent = computed(() =>
  page.kind === "service"
    ? { name: t(ui.sections.services), href: `/${locale}#services` }
    : null,
);

const kicker = computed(() => t(ui.detail[page.kind]));

const jsonLd = computed(() => {
  const url = absolute(pageHref(page, locale));
  const person = { "@type": "Person", name: fullName, url: absolute(`/${locale}`) };
  const crumbs = [
    { name: t(ui.detail.home), item: absolute(`/${locale}`) },
    ...(parent.value ? [{ name: parent.value.name, item: absolute(parent.value.href) }] : []),
    { name: t(page.name), item: url },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: t(page.title),
        serviceType: t(page.name),
        description: t(page.description),
        url,
        provider: person,
        areaServed: { "@type": "City", name: "Paris" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.item,
        })),
      },
    ],
  };
});

useHead({
  script: [{ type: "application/ld+json", innerHTML: JSON.stringify(jsonLd.value) }],
});

const related = computed(() => page.related.map((id) => pageById(id)));

void locales;
</script>

<template>
  <div class="lg:pl-60">
    <SiteNav
      :home="false"
      :paths="paths"
      :section="menuSectionOf[page.kind]"
      :current-href="pageHref(page, locale)"
    />

    <main id="main">
      <section class="relative isolate overflow-hidden border-b border-line pt-16 lg:pt-0">
        <div aria-hidden="true" class="grid-backdrop absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          class="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full blur-[120px] sm:left-[22%]"
          :style="{ background: 'var(--accent-glow)' }"
        />

        <div class="mx-auto max-w-6xl px-5 pt-14 pb-20 sm:px-8 sm:pt-20 sm:pb-24">
          <nav :aria-label="t(ui.detail.breadcrumb)">
            <ol class="label flex flex-wrap items-center gap-2 text-faint">
              <li>
                <NuxtLink
                  :to="`/${locale}`"
                  class="transition-colors duration-200 hover:text-accent"
                >
                  {{ t(ui.detail.home) }}
                </NuxtLink>
              </li>
              <li v-if="parent" class="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                <NuxtLink
                  :to="parent.href"
                  class="transition-colors duration-200 hover:text-accent"
                >
                  {{ parent.name }}
                </NuxtLink>
              </li>
              <li class="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                <span aria-current="page" class="text-muted">{{ t(page.name) }}</span>
              </li>
            </ol>
          </nav>

          <p class="label mt-12 text-accent">{{ kicker }}</p>
          <h1 class="mt-5 max-w-4xl text-h1 font-semibold text-balance">{{ t(page.title) }}</h1>
          <p class="mt-8 max-w-2xl text-lead text-muted">{{ t(page.lead) }}</p>

          <div v-if="page.tech" class="mt-12">
            <TechChips :items="page.tech" />
          </div>
        </div>
      </section>

      <div class="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div class="max-w-3xl space-y-16 sm:space-y-20">
          <Reveal v-for="(section, index) in page.sections" :key="index">
            <section>
              <h2 class="text-h2 font-semibold">{{ t(section.title) }}</h2>
              <p v-for="(paragraph, key) in section.paragraphs" :key="key" class="mt-5 text-lead text-muted">
                {{ t(paragraph) }}
              </p>
              <ul v-if="section.items" class="mt-6 space-y-3.5">
                <li v-for="(item, key) in section.items" :key="key" class="flex gap-4 text-lead text-muted">
                  <span aria-hidden="true" class="mt-[0.8em] h-px w-4 shrink-0 bg-accent" />
                  {{ t(item) }}
                </li>
              </ul>
            </section>
          </Reveal>
        </div>
      </div>

      <section aria-labelledby="related-title">
        <div class="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
          <Reveal>
            <div class="flex items-center gap-4">
              <h2 id="related-title" class="text-h2 font-semibold">{{ t(ui.detail.related) }}</h2>
              <span aria-hidden="true" class="h-px flex-1 bg-line" />
            </div>
          </Reveal>
          <ul class="mt-12 grid gap-4 md:grid-cols-3">
            <li v-for="(item, index) in related" :key="item.id">
              <Reveal :delay="index * 70" class="h-full">
                <PageCard :page="item" :label="t(ui.detail[item.kind])" />
              </Reveal>
            </li>
          </ul>
        </div>
      </section>

      <Contact />
    </main>

    <SiteFooter />
  </div>
</template>
