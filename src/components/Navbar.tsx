"use client";

import Link from "next/link";
import { useState } from "react";

import { useUser } from "@/hooks/useUser";

import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const { user } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const primaryLinks = [
    { href: "/discover", label: "Discover" },
    { href: "/store", label: "Store" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/search", label: "Search" },
  ];

  const memberLinks = user
    ? [
        { href: "/library", label: "Library" },
        { href: "/orders", label: "Orders" },
        { href: "/wishlist", label: "Wishlist" },
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 border-b border-[#d4b58f]/45 bg-[#f9efe2]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-3 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-3">
          <img
            src="/logo.png"
            alt="The Reading Room"
            className="h-11 w-11 rounded-xl object-contain shadow-sm"
          />
          <div className="min-w-0">
            <h1 className="truncate font-serif text-xl leading-none text-[#2b1c14] md:text-2xl">
              The Reading Room
            </h1>
            <p className="mt-1 hidden text-[10px] uppercase tracking-[0.26em] text-[#9c7148] sm:block">
              Curated Literary Sanctuary
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          <nav className="flex items-center gap-1 rounded-full border border-[#dfc3a2] bg-[#fff8ef]/90 px-2 py-1">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2 text-sm text-[#4e3427] transition hover:bg-[#f4e4d0] hover:text-[#2b1c14]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {user && (
            <nav className="flex items-center gap-1 rounded-full border border-[#dfc3a2] bg-[#fff8ef]/75 px-2 py-1">
              {memberLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-2 text-sm text-[#6a4a35] transition hover:bg-[#f4e4d0] hover:text-[#2b1c14]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}

          {user ? (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
              className="rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea] shadow-sm transition hover:bg-[#553727]"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm text-[#4e3427] transition hover:bg-[#f4e4d0]"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea] shadow-sm transition hover:bg-[#553727]"
              >
                Join
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setIsMenuOpen((current) => !current)}
          className="rounded-xl border border-[#dfc3a2] bg-[#fff8ef] px-3 py-2 text-sm font-medium text-[#4e3427] transition hover:bg-[#f4e4d0] lg:hidden"
          aria-label="Toggle menu"
        >
          Menu
        </button>
      </div>

        {isMenuOpen && (
          <div className="mt-3 rounded-2xl border border-[#dfc3a2] bg-[#fff8ef]/95 p-3 shadow-sm lg:hidden">
            <nav className="grid grid-cols-2 gap-2 text-sm">
              {primaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-[#4e3427] transition hover:bg-[#f4e4d0]"
                >
                  {link.label}
                </Link>
              ))}
              {memberLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-[#4e3427] transition hover:bg-[#f4e4d0]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 border-t border-[#ead8c2] pt-3">
              <button
                onClick={async () => {
                  if (user) {
                    await supabase.auth.signOut();
                    window.location.href = "/";
                    return;
                  }
                  setIsMenuOpen(false);
                  window.location.href = "/login";
                }}
                className="w-full rounded-xl bg-[#3d281d] px-4 py-2 text-sm font-medium text-[#fdf4ea] transition hover:bg-[#553727]"
              >
                {user ? "Logout" : "Go to Login"}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}