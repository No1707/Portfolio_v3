import { locales, type Locale } from "#shared/lib/i18n";
import { absolute } from "#shared/lib/site-url";

export function useSiteHead(options: {
  locale: Locale;
  title: string;
  description: string;
  paths: Record<Locale, string>;
  xDefault: string;
}) {
  const { locale, title, description, paths, xDefault } = options;

  useHead({
    htmlAttrs: { lang: locale },
    link: [
      { rel: "canonical" as const, href: absolute(paths[locale]) },
      ...locales.map((value) => ({
        rel: "alternate" as const,
        hreflang: value,
        href: absolute(paths[value]),
      })),
      { rel: "alternate" as const, hreflang: "x-default", href: absolute(xDefault) },
    ],
  });

  useSeoMeta({
    title,
    description,
    ogType: "website",
    ogLocale: locale === "fr" ? "fr_FR" : "en_US",
    ogLocaleAlternate: locale === "fr" ? "en_US" : "fr_FR",
    ogUrl: absolute(paths[locale]),
    ogTitle: title,
    ogDescription: description,
    ogSiteName: "Nolan Boisel",
    ogImage: absolute(`/og/${locale}.png`),
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterCard: "summary_large_image",
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: absolute(`/og/${locale}.png`),
  });
}
