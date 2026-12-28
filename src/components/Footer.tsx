import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import { ui } from "@/content/ui";
import { profile } from "@/content/site";
import { pageHref, services } from "@/content/pages";

export function Footer({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-10 sm:px-8">
        <nav aria-label={t(ui.sections.services, locale)}>
          <p className="label text-faint">{t(ui.sections.services, locale)}</p>
          <ul className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-10">
            {services.map((page) => (
              <li key={page.id}>
                <Link
                  href={pageHref(page, locale)}
                  className="text-sm text-muted transition-colors duration-200 hover:text-accent"
                >
                  {t(page.name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-16 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="label text-faint">
            © {year} {profile.name} · {t(ui.footer.rights, locale)}
          </p>
          <p className="label text-faint">{t(ui.footer.builtWith, locale)}</p>
        </div>
      </div>
    </footer>
  );
}
