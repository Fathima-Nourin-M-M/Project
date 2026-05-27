"use client";

import Link from "next/link";

import { useUser } from "@/hooks/useUser";

import { supabase } from "@/lib/supabase";

export default function Navbar() {

  const { user } = useUser();

  return (
    <header className="sticky top-0 z-50 bg-[#fdf9f3]/90 backdrop-blur-xl border-b border-orange-100">

      <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between">

        {/* BRANDING */}
        <Link
          href="/"
          className="flex items-center gap-4 shrink-0"
        >

          <img
            src="/logo.png"
            alt="The Reading Room"
            className="w-12 h-12 object-contain rounded-xl"
          />

          <div className="hidden sm:block">

            <h1 className="text-2xl font-serif text-[#2d1e15] leading-none">
              The Reading Room
            </h1>

            <p className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-[#a67c52] mt-1">
              Curated Literary Marketplace
            </p>
          </div>
        </Link>

        {/* NAVIGATION */}
        <nav className="flex items-center gap-3 md:gap-6 text-sm font-medium text-[#2d1e15] flex-wrap justify-end">

          <Link
            href="/discover"
            className="hover:text-[#c2784e] transition"
          >
            Discover
          </Link>

          <Link
            href="/store"
            className="hover:text-[#c2784e] transition"
          >
            Store
          </Link>

          <Link
            href="/marketplace"
            className="hover:text-[#c2784e] transition"
          >
            Marketplace
          </Link>

          <Link
            href="/search"
            className="hover:text-[#c2784e] transition"
          >
            Search
          </Link>

          <Link
            href="/wishlist"
            className="hover:text-[#c2784e] transition"
          >
            Wishlist
          </Link>

          {user ? (

            <>

              <Link
                href="/library"
                className="hover:text-[#c2784e] transition"
              >
                Library
              </Link>

              <Link
                href="/orders"
                className="hover:text-[#c2784e] transition"
              >
                Orders
              </Link>

              <Link
                href="/notifications"
                className="hover:text-[#c2784e] transition"
              >
                Notifications
              </Link>

              <button
                onClick={async () => {

                  await supabase.auth
                    .signOut();

                  window.location.href =
                    "/";
                }}
                className="px-4 py-2 bg-[#3d2b1f] hover:bg-[#523a2a] text-white rounded-xl transition shadow-sm"
              >
                Logout
              </button>
            </>

          ) : (

            <>

              <Link
                href="/login"
                className="hover:text-[#c2784e] transition"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="px-4 py-2 bg-[#3d2b1f] hover:bg-[#523a2a] text-white rounded-xl transition shadow-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}