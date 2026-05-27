"use client";
import RecommendedBooks
from "@/components/RecommendedBooks";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  editorialCollections,
} from "@/data/editorialCollections";

export default function HomePage() {

  const { user } = useUser();

  const [marketplace, setMarketplace] =
    useState<any[]>([]);

  const [lists, setLists] =
    useState<any[]>([]);

  const [trendingTags, setTrendingTags] =
    useState<string[]>([]);

  const [readingBooks, setReadingBooks] =
    useState<any[]>([]);

  useEffect(() => {

    const storedMarketplace =
      JSON.parse(
        localStorage.getItem(
          "marketplace"
        ) || "[]"
      );

    const storedLists =
      JSON.parse(
        localStorage.getItem(
          "literaryLists"
        ) || "[]"
      );

    setMarketplace(storedMarketplace);

    const inProgressBooks =
      storedMarketplace.filter(
        (book: any) => {

          const progress =
            localStorage.getItem(
              `reading-progress-${book.id}`
            );

          return (
            progress &&
            Number(progress) > 0
          );
        }
      );

    setReadingBooks(
      inProgressBooks
    );

    setLists(storedLists);

    // TAG EXTRACTION
    const tags = [

      ...storedMarketplace.flatMap(
        (item: any) =>
          item.tags || []
      ),

      ...storedLists.flatMap(
        (item: any) =>
          item.tags || []
      ),
    ];

    const frequencyMap:
      Record<string, number> = {};

    tags.forEach((tag) => {

      frequencyMap[tag] =
        (frequencyMap[tag] || 0) + 1;
    });

    const sortedTags =
      Object.entries(frequencyMap)

        .sort(
          (a, b) => b[1] - a[1]
        )

        .map((entry) => entry[0])

        .slice(0, 10);

    setTrendingTags(sortedTags);

  }, []);

  return (
    <main className="min-h-screen bg-[#fdf9f3]">

      {/* HERO */}
      <section className="px-8 py-24 border-b border-orange-100">

        <div className="max-w-7xl mx-auto">

          {/* AUTH BAR */}
          <div className="flex justify-end mb-10">

            <div className="flex items-center gap-4">

              {user ? (

                <>
                  <p className="text-sm text-slate-600">
                    {user.email}
                  </p>

                  <button
                    onClick={async () => {
                      await supabase.auth.signOut();
                    }}
                    className="px-4 py-2 border border-black/10 rounded-xl"
                  >
                    Logout
                  </button>
                </>

              ) : (

                <a
                  href="/auth"
                  className="px-4 py-2 bg-[#3d2b1f] text-white rounded-xl"
                >
                  Login
                </a>

              )}
            </div>
          </div>

          <p className="uppercase tracking-[0.25em] text-xs font-bold text-[#c2784e] mb-5">
            Literary Discovery Ecosystem
          </p>

          <h1 className="text-7xl font-serif text-[#2d1e15] leading-tight max-w-4xl">
            Discover books,
            collections,
            and literary worlds.
          </h1>

          <p className="mt-8 text-xl text-slate-600 max-w-2xl leading-relaxed">
            Explore community-curated lists,
            marketplace discoveries,
            editorial collections,
            and intelligent literary tagging.
          </p>

          <div className="flex flex-wrap gap-4 mt-10">

            <Link
              href="/marketplace"
              className="px-8 py-4 bg-[#3d2b1f] text-white rounded-2xl"
            >
              Explore Marketplace
            </Link>

            <Link
              href="/lists"
              className="px-8 py-4 border border-[#3d2b1f]/20 rounded-2xl"
            >
              Browse Literary Lists
            </Link>

            <Link
              href="/library"
              className="px-8 py-4 border border-[#3d2b1f]/20 rounded-2xl"
            >
              My Library
            </Link>
          </div>
        </div>
      </section>

      {/* CONTINUE READING */}
      {readingBooks.length > 0 && (

        <section className="px-8 py-16 border-b border-orange-100">

          <div className="max-w-7xl mx-auto">

            <div className="mb-10">
              <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
                Personal Reading
              </p>

              <h2 className="text-4xl font-serif text-[#2d1e15]">
                Continue Reading
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

              {readingBooks.map((book) => {

                const progress =
                  Number(
                    localStorage.getItem(
                      `reading-progress-${book.id}`
                    ) || 0
                  );

                return (

                  <Link
                    href={`/reader/${book.id}`}
                    key={book.id}
                    className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
                  >

                    <img
                      src={
                        book.image ||
                        "https://placehold.co/300x450"
                      }
                      alt={book.title}
                      className="w-full aspect-[3/4] object-cover"
                    />

                    <div className="p-5 space-y-4">

                      <div>
                        <h3 className="font-serif text-xl text-[#2d1e15]">
                          {book.title}
                        </h3>

                        <p className="text-sm text-slate-600 mt-2">
                          {book.authors?.join(", ")}
                        </p>
                      </div>

                      <div>

                        <div className="flex justify-between text-sm mb-2">

                          <span>
                            Progress
                          </span>

                          <span>
                            {progress}%
                          </span>
                        </div>

                        <div className="w-full h-3 bg-black/10 rounded-full overflow-hidden">

                          <div
                            className="h-full bg-[#3d2b1f]"
                            style={{
                              width: `${progress}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* rest of your existing sections remain unchanged */}
      <RecommendedBooks />
    </main>
  );
}