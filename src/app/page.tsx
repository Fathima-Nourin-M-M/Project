"use client";
import RecommendedBooks
from "@/components/RecommendedBooks";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  editorialCollections,
} from "@/data/editorialCollections";

export default function HomePage() {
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

  const featuredLists = lists.slice(0, 3);
  const marketplaceDiscoveries =
    marketplace.slice(0, 6);
  const atmosphereCollections =
    editorialCollections.slice(0, 3);

  return (
    <main className="min-h-screen bg-[#f7ecde]">

      {/* HERO */}
      <section className="border-b border-[#d9b996]/50 px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 overflow-hidden rounded-[2rem] border border-[#d9b996]/60 bg-gradient-to-br from-[#f7e8d6] via-[#f2ddc4] to-[#ddbe9a] p-7 shadow-[0_30px_80px_rgba(74,43,22,0.16)] md:grid-cols-[1.2fr_0.8fr] md:p-12">
          <div className="relative z-10">
            <p className="mb-5 inline-flex rounded-full border border-[#d3ac81] bg-[#fff3e3]/70 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#8d5f3e]">
              Curated for Slow Evenings
            </p>

            <h1 className="max-w-3xl font-serif text-3xl leading-tight text-[#2b1c14] sm:text-4xl md:text-5xl">
              A quiet place for good books.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#5d4334] md:text-base">
              Browse thoughtful collections, discover new titles, and read at your own pace.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/marketplace"
                className="rounded-full bg-[#3d281d] px-6 py-3 text-sm font-medium text-[#fdf4ea] shadow-sm transition hover:bg-[#553727]"
              >
                Explore Marketplace
              </Link>

              <Link
                href="/lists"
                className="rounded-full border border-[#a87f5a]/50 bg-[#fff6ea]/70 px-6 py-3 text-sm font-medium text-[#4a2f22] transition hover:bg-[#f4e1ca]"
              >
                Browse Literary Lists
              </Link>

              <Link
                href="/library"
                className="rounded-full border border-[#a87f5a]/50 bg-[#fff6ea]/70 px-6 py-3 text-sm font-medium text-[#4a2f22] transition hover:bg-[#f4e1ca]"
              >
                Enter My Library
              </Link>
            </div>
          </div>

          <div className="relative min-h-[280px] rounded-[1.5rem] border border-[#d7b590]/60 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.6),transparent_55%),radial-gradient(circle_at_80%_15%,rgba(198,138,90,0.35),transparent_60%),linear-gradient(160deg,#9c613f_0%,#6c3f29_52%,#3f271d_100%)] p-6 text-[#f8e9d5] shadow-inner">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#f0d2b5]/85">
              Evening Shelf
            </p>
            <p className="mt-5 font-serif text-xl leading-snug md:text-2xl">
              "Stay a little longer."
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#f3dbc0]">
              Warm light, quiet shelves, and stories worth keeping close.
            </p>
            <div className="absolute bottom-5 right-5 h-20 w-20 rounded-full bg-[#ffd39e]/35 blur-2xl" />
          </div>
        </div>
      </section>

      {/* PERSONALIZED RECOMMENDATIONS */}
      <section className="border-b border-[#d9b996]/45 px-4 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <RecommendedBooks />
        </div>
      </section>

      {/* CURATED LITERARY LISTS */}
      <section className="border-b border-[#d9b996]/45 px-4 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9b6842]">
                Curated Literary Lists
              </p>
              <h2 className="font-serif text-3xl text-[#2b1c14] md:text-4xl">
                Shelves from the community
              </h2>
            </div>
            <Link
              href="/lists"
              className="text-sm text-[#7d5134] underline-offset-4 hover:underline"
            >
              View all lists
            </Link>
          </div>

          {featuredLists.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {featuredLists.map((list: any, index: number) => (
                <Link
                  key={list.id || index}
                  href={list.id ? `/lists/${list.id}` : "/lists"}
                  className="rounded-3xl border border-[#dab995]/60 bg-[#fff7ee]/75 p-6 shadow-[0_15px_40px_rgba(74,43,22,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_46px_rgba(74,43,22,0.12)]"
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#9c6b49]">
                    {list.tags?.[0] || "Literary List"}
                  </p>
                  <h3 className="mt-3 font-serif text-2xl leading-snug text-[#2b1c14]">
                    {list.title || "Untitled List"}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#614737]">
                    {list.description || "A curated list for your next reading session."}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-8 text-[#5f4637]">
              <p className="font-serif text-2xl text-[#2b1c14]">
                Start curating your own shelf.
              </p>
              <p className="mt-2 text-sm">
                Create a literary list and your homepage will begin to reflect your reading taste.
              </p>
              <Link
                href="/lists/create"
                className="mt-4 inline-flex rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea]"
              >
                Create a list
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* MARKETPLACE DISCOVERIES */}
      <section className="border-b border-[#d9b996]/45 px-4 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9b6842]">
                Marketplace Discoveries
              </p>
              <h2 className="font-serif text-3xl text-[#2b1c14] md:text-4xl">
                Finds worth taking home
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="text-sm text-[#7d5134] underline-offset-4 hover:underline"
            >
              Browse marketplace
            </Link>
          </div>

          {marketplaceDiscoveries.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {marketplaceDiscoveries.map((book: any, index: number) => (
                <Link
                  href={book.id ? `/marketplace/${book.id}` : "/marketplace"}
                  key={book.id || index}
                  className="group overflow-hidden rounded-2xl border border-[#d5b18c]/60 bg-[#fff9f1] shadow-[0_8px_24px_rgba(74,43,22,0.08)]"
                >
                  <img
                    src={book.image || book.cover_image || "https://placehold.co/300x420"}
                    alt={book.title || "Marketplace book"}
                    className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="p-3">
                    <p className="line-clamp-2 font-serif text-base leading-snug text-[#2b1c14]">
                      {book.title || "Untitled"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-8 text-[#5f4637]">
              <p className="font-serif text-2xl text-[#2b1c14]">
                The marketplace is warming up.
              </p>
              <p className="mt-2 text-sm">
                New discoveries will appear here as listings are added.
              </p>
              <Link
                href="/sell"
                className="mt-4 inline-flex rounded-full border border-[#b1835d] bg-[#fff3e4] px-5 py-2 text-sm font-medium text-[#583a2a]"
              >
                List a book
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* EDITORIAL ATMOSPHERE */}
      <section className="border-b border-[#d9b996]/45 px-4 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9b6842]">
              Editorial Atmosphere
            </p>
            <h2 className="font-serif text-3xl text-[#2b1c14] md:text-4xl">
              Reading moods for tonight
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {atmosphereCollections.map((collection) => (
              <article
                key={collection.id}
                className="rounded-3xl border border-[#d9b996]/60 bg-gradient-to-br from-[#fff5e8] to-[#f2dcc1] p-6 shadow-[0_15px_36px_rgba(74,43,22,0.09)]"
              >
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9b6842]">
                  {collection.tags.slice(0, 2).join(" · ")}
                </p>
                <h3 className="mt-3 font-serif text-2xl text-[#2b1c14]">
                  {collection.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5f4637]">
                  {collection.description}
                </p>
                <p className="mt-4 text-xs text-[#8f6346]">
                  {collection.books.slice(0, 2).join(" · ")}
                </p>
              </article>
            ))}
          </div>

          {trendingTags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {trendingTags.slice(0, 8).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#cda982]/60 bg-[#fff3e4]/85 px-3 py-1 text-xs text-[#7b5338]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CONTINUE READING / LIBRARY */}
      <section className="px-4 py-14 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9b6842]">
                Personal Reading
              </p>
              <h2 className="font-serif text-3xl text-[#2b1c14] md:text-4xl">
                Continue reading
              </h2>
            </div>
            <Link
              href="/library"
              className="text-sm text-[#7d5134] underline-offset-4 hover:underline"
            >
              Open library
            </Link>
          </div>

          {readingBooks.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {readingBooks.map((book) => {
                const progress = Number(
                  localStorage.getItem(
                    `reading-progress-${book.id}`
                  ) || 0
                );

                return (
                  <Link
                    href={`/reader/${book.id}`}
                    key={book.id}
                    className="overflow-hidden rounded-3xl border border-[#d8b48e]/60 bg-[#fff7ee]/90 shadow-[0_15px_40px_rgba(74,43,22,0.09)]"
                  >
                    <img
                      src={
                        book.image ||
                        "https://placehold.co/300x450"
                      }
                      alt={book.title}
                      className="aspect-[3/4] w-full object-cover"
                    />
                    <div className="space-y-3 p-5">
                      <div>
                        <h3 className="font-serif text-xl text-[#2d1e15]">
                          {book.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#6d5242]">
                          {book.authors?.join(", ")}
                        </p>
                      </div>
                      <div>
                        <div className="mb-2 flex justify-between text-xs text-[#7c5a46]">
                          <span>
                            Progress
                          </span>
                          <span>
                            {progress}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e9d6c2]">
                          <div
                            className="h-full bg-[#5a3a2a]"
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
          ) : (
            <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-8 text-[#5f4637]">
              <p className="font-serif text-2xl text-[#2b1c14]">
                Your next chapter is waiting.
              </p>
              <p className="mt-2 text-sm">
                Start reading from your library and your progress will appear here.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/library"
                  className="rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea]"
                >
                  Go to library
                </Link>
                <Link
                  href="/store"
                  className="rounded-full border border-[#b1835d] bg-[#fff3e4] px-5 py-2 text-sm font-medium text-[#583a2a]"
                >
                  Explore store
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}