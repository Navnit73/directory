"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

export const NAV = [
  { href: "/", label: "Launches" },
  { href: "/explore", label: "Explore" },
  { href: "/pricing", label: "Pricing" },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" || pathname.startsWith("/launches") : pathname.startsWith(href);

export function NavLinks({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  return NAV.map((n) => {
    const active = isActive(pathname, n.href);
    return (
      <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`text-sm ${active ? "text-ink" : "text-ink-2 hover:text-ink"} ${className}`}>
        {n.label}
      </Link>
    );
  });
}

/** Mobile menu; closes itself after navigation (the header persists across pages). */
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  return (
    <details ref={ref} className="relative ml-auto md:hidden">
      <summary aria-label="Menu" className="grid size-9 cursor-pointer list-none place-items-center rounded border border-line-strong [&::-webkit-details-marker]:hidden">
        <Menu size={18} strokeWidth={1.5} aria-hidden />
      </summary>
      <div className="absolute right-0 z-20 mt-2 flex w-56 flex-col gap-4 rounded border border-line-strong bg-card p-4">
        <NavLinks />
        <hr className="border-line" />
        {children}
      </div>
    </details>
  );
}
