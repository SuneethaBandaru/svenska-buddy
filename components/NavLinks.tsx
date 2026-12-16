"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

const links = [
  { href: "/practice", key: "practise" },
  { href: "/words", key: "words" },
  { href: "/progress", key: "progress" },
] as const;

const base =
  "rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
const normal =
  "font-medium text-gray-800 hover:bg-blue-50 hover:text-sweden-blue";
const active = "bg-sweden-blue font-semibold text-white";

export default function NavLinks() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <>
      {links.map((l) => {
        
        const isActive =
          pathname === l.href || pathname.startsWith(`${l.href}/`);

        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive ? "page" : undefined}
            className={`${base} ${isActive ? active : normal}`}
          >
            {t.nav[l.key]}
          </Link>
        );
      })}
    </>
  );
}
