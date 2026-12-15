import Link from "next/link";
import Logo from "@/components/Logo";

type FooterLink = { label: string; href: string; external?: boolean };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Practise",
    links: [
      { label: "At the doctor", href: "/practice/doctor" },
      { label: "Job interview", href: "/practice/job-interview" },
      { label: "At the pharmacy", href: "/practice/pharmacy" },
    ],
  },
  {
    title: "Your learning",
    links: [
      { label: "All situations", href: "/practice" },
      { label: "Word bank", href: "/words" },
      { label: "My progress", href: "/progress" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Why Svenska Buddy", href: "/#about" },
      { label: "How it works", href: "/#how-it-works" },
      {
        label: "GitHub",
        href: "https://github.com/SuneethaBandaru/svenska-buddy",
        external: true,
      },
    ],
  },
  {
    title: "Helpful in Sweden",
    links: [
      {
        label: "1177 – health advice",
        href: "https://www.1177.se",
        external: true,
      },
      {
        label: "Ny i Sverige podcast – Arbetsförmedlingen",
        href: "https://arbetsformedlingen.se/play/podcast/ny-i-sverige-podden/forbered-dig-for-anstallningsintervjun-pa-latt-svenska",
        external: true,
      },
    ],
  },
];

const linkClass =
  "rounded text-blue-100 underline-offset-4 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-sweden-yellow";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 bg-sweden-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Link
            href="/#top"
            className="inline-flex items-center gap-2 rounded-lg text-xl font-extrabold focus:outline-none focus:ring-2 focus:ring-sweden-yellow"
          >
            <Logo className="h-10 w-10" />
            Svenska Buddy
          </Link>
          <p className="mt-3 text-blue-100">
            Practise everyday Swedish in a safe place.
          </p>
          <p lang="sv" className="mt-4 font-semibold text-sweden-yellow">
            Lycka till med din svenska!
          </p>
        </div>

        {columns.map((col) => (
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
                      <span className="sr-only"> (opens in a new tab)</span>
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
            © {year} Svenska Buddy · Graduation project by Suneetha
            Siddabathuni
          </p>
        </div>
      </div>
    </footer>
  );
}