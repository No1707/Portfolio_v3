<script setup lang="ts">
import { isLocale, locales, t as translate, type Locale } from "#shared/lib/i18n";
import { absolute } from "#shared/lib/site-url";
import { experience, fullName, profile } from "#shared/content/site";
import { ui } from "#shared/content/ui";

const route = useRoute();
const lang = Array.isArray(route.params.lang) ? route.params.lang[0] : route.params.lang;

if (!lang || !isLocale(lang)) {
  throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}

const locale = lang as Locale;
const { t } = useLocale();

const title = `${translate(profile.role, locale)} ${translate(profile.location, locale)} — ${fullName}`;
const description = translate(profile.tagline, locale);

const paths = Object.fromEntries(locales.map((value) => [value, `/${value}`])) as Record<
  Locale,
  string
>;

useSiteHead({ locale, title, description, paths, xDefault: "/" });

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  givenName: profile.name,
  familyName: profile.lastName,
  jobTitle: translate(profile.role, locale),
  address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
  knowsAbout: profile.expertise,
  description,
  email: `mailto:${profile.email}`,
  url: absolute(`/${locale}`),
  image: absolute("/nolan.jpg"),
  knowsLanguage: ["fr", "en"],
  alumniOf: {
    "@type": "EducationalOrganization",
    name: experience[experience.length - 1]!.organisation,
  },
  sameAs: profile.socials.filter((social) => social.icon !== "mail").map((social) => social.href),
};

useHead({
  script: [{ type: "application/ld+json", innerHTML: JSON.stringify(personJsonLd) }],
});
</script>

<template>
  <div class="lg:pl-60">
    <a
      href="#main"
      class="label sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-[60] focus-visible:rounded-full focus-visible:bg-accent focus-visible:px-4 focus-visible:py-3 focus-visible:text-accent-contrast"
    >
      {{ t(ui.actions.skipToContent) }}
    </a>

    <SiteNav />

    <main id="main">
      <Hero />
      <About />
      <Services />
      <Projects />
      <TechMarquee />
      <Contact />
    </main>

    <SiteFooter />
  </div>
</template>
