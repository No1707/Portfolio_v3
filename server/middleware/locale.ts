import { defaultLocale, isLocale, locales } from "#shared/lib/i18n";

function resolveLocale(header: string | undefined) {
  if (!header) return defaultLocale;

  const preferred = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((value) => value.trim().startsWith("q="))?.split("=")[1];
      return { tag: (tag ?? "").toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { tag } of preferred) {
    const base = tag.split("-")[0];
    if (base && isLocale(base)) return base;
  }

  return defaultLocale;
}

export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  const { pathname } = url;

  if (pathname.startsWith("/api") || pathname.startsWith("/_") || pathname.includes(".")) return;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return;

  const locale = resolveLocale(getRequestHeader(event, "accept-language"));
  const target = `/${locale}${pathname === "/" ? "" : pathname}${url.search}`;

  return sendRedirect(event, target, 307);
});
