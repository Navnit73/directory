import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "./Logo";
import { LogoutButton } from "./LogoutButton";
import { MobileMenu, NavLinks } from "./HeaderNav";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const account = user ? (
    <>
      {user.role === "ADMIN" && (
        <Link href="/admin" className="text-sm text-ink-2 hover:text-ink">
          Admin
        </Link>
      )}
      <Link href="/dashboard" className="text-sm text-ink-2 hover:text-ink">
        Dashboard
      </Link>
      <LogoutButton />
    </>
  ) : (
    <Link href="/login" className="text-sm text-ink-2 hover:text-ink">
      Log in
    </Link>
  );

  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          <NavLinks />
        </nav>
        <div className="ml-auto hidden items-center gap-5 md:flex">
          {account}
          <Link href="/submit" className="btn-primary h-8 px-3">
            Submit a product
          </Link>
        </div>
        <MobileMenu>
          {account}
          <Link href="/submit" className="btn-primary">
            Submit a product
          </Link>
        </MobileMenu>
      </div>
    </header>
  );
}
