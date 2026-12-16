import Link from "next/link";
import Logo from "@/components/Logo";
import { situationText } from "@/lib/i18n/situations";
import { text, type Lang } from "@/lib/i18n/text";
import { situations } from "@/lib/situations";

type FooterLink = { label: string; href: string; external?: boolean };

function getColumns(lang: Lang): { title: string; links: FooterLink[] }[] {
  const t = text[lang].footer;

  return [
    {
      title: t.practise,
      links: situations.map((s) => ({
        label: situationText(s.id, undefined, lang)!.title,
        href: `/practice/${s.id}`,
      })),
    },
    {
      title: t.learning,
      links: [
        { label: t.allSituations, href: "/practice" },
        { label: t.words, href: "/words" },
        { label: t.progress, href: "/progress" },
      ],
    },
    {
      title: t.about,
      links: [
        { label: t.why, href: "/#about" },
        { label: t.how, href: "/#how-it-works" },
        {
          label: "GitHub",
          href: "https://github.com/SuneethaBandaru/svenska-buddy",
          external: true,
        },
      ],
    },
    {
      title: t.helpful,
      links: [
        {
          label: t.health,
          href: "https://www.1177.se",
          external: true,
        },
        {
          label: t.podcast,
          href: "https://arbetsformedlingen.se/play/podcast/ny-i-sverige-podden/forbered-dig-for-anstallningsintervjun-pa-latt-svenska",
          external: true,
        },
      ],
    },
  ];
}

const linkClass =
  "rounded text-blue-100 underline-offset-4 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-sweden-yellow";

export default function Footer({ lang = "en" }: { lang?: Lang }) {
  const year = new Date().getFullYear();
  const t = text[lang];

  return (
    <footer className="mt-8 bg-sweden-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Link
            href="/#top"
            className="inline-flex items-center gap-2 rounded-lg text-xl font-extrabold focus:outline-none focus:ring-2 focus:ring-sweden-yellow"
          >
            <Logo className="h-10 w-10" />
            <span translate="no">Svenska Buddy</span>
          </Link>
          <p className="mt-3 text-blue-100">{t.footer.tagline}</p>
          <p lang="sv" className="mt-4 font-semibold text-sweden-yellow">
            Lycka till med din svenska!
          </p>
        </div>

        {getColumns(lang).map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-sweden-yellow">
              {col.title}
            </h2>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {l.label}
                      <span className="sr-only"> {t.common.newTab}</span>
                    </a>
                  ) : (
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto max-w-6xl px-6 py-5 text-center text-base text-blue-100">
          <p>
            © {year} Svenska Buddy · {t.footer.project}
          </p>
        </div>
      </div>
    </footer>
  );
}
