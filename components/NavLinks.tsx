"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/practice", label: "Practise" },
  { href: "/words", label: "Word bank" },
  { href: "/progress", label: "Progress" },
];

const base =
  "rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
const normal =
  "font-medium text-gray-800 hover:bg-blue-50 hover:text-sweden-blue";
const active = "bg-sweden-blue font-semibold text-white";

export default function NavLinks() {
  const pathname = usePathname();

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
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
