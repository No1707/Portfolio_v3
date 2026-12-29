import { defaultLocale, locales, type Locale } from "#shared/lib/i18n";
import { absolute } from "#shared/lib/site-url";
import { pagePaths, pages } from "#shared/content/pages";

type Entry = { paths: Record<Locale, string>; xDefault: string; priority: number };

function url(entry: Entry, locale: Locale, lastmod: string) {
  const alternates = [
    ...locales.map(
      (value) =>
        `    <xhtml:link rel="alternate" hreflang="${value}" href="${absolute(entry.paths[value])}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(entry.xDefault)}"/>`,
  ].join("\n");

  return [
    "  <url>",
    `    <loc>${absolute(entry.paths[locale])}</loc>`,
    alternates,
    `    <lastmod>${lastmod}</lastmod>`,
    "    <changefreq>monthly</changefreq>",
    `    <priority>${entry.priority}</priority>`,
    "  </url>",
  ].join("\n");
}

export default defineEventHandler((event) => {
  const lastmod = new Date().toISOString();

  const home = Object.fromEntries(locales.map((locale) => [locale, `/${locale}`])) as Record<
    Locale,
    string
  >;

  const entries: Entry[] = [
    { paths: home, xDefault: "/", priority: 1 },
    ...pages.map((page) => {
      const paths = pagePaths(page);
      return { paths, xDefault: paths[defaultLocale], priority: 0.8 };
    }),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.flatMap((entry) => locales.map((locale) => url(entry, locale, lastmod))),
    "</urlset>",
  ].join("\n");

  setHeader(event, "content-type", "application/xml");
  return body;
});
