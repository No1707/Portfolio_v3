import { defaultLocale, isLocale, t as translate, type I18nString, type Locale } from "#shared/lib/i18n";

export function useLocale() {
  const route = useRoute();

  const locale = computed<Locale>(() => {
    const lang = route.params.lang;
    const value = Array.isArray(lang) ? lang[0] : lang;
    return value && isLocale(value) ? value : defaultLocale;
  });

  const t = (value: I18nString) => translate(value, locale.value);

  return { locale, t };
}
