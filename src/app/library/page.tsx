"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

interface LibraryBook {

  id: string;

  book_id: string;

  title: string;

  authors: string[];

  cover_image: string;

  source: string;
}

interface Purchase {

  id: string;

  product_id: string;

  title: string;

  cover_image: string;

  amount: string;

  product_type: string;
}

export default function LibraryPage() {

  const { user } = useUser();

  const [wishlist, setWishlist] =
    useState<any[]>([]);

  const [marketplace, setMarketplace] =
    useState<any[]>([]);

  const [savedBooks, setSavedBooks] =
    useState<LibraryBook[]>([]);

  const [purchases, setPurchases] =
    useState<Purchase[]>([]);

  const [readingProgress, setReadingProgress] =
    useState<
      Record<string, number>
    >({});

  useEffect(() => {

    const storedWishlist =
      JSON.parse(
        localStorage.getItem(
          "wishlist"
        ) || "[]"
      );

    const storedMarketplace =
      JSON.parse(
        localStorage.getItem(
          "marketplace"
        ) || "[]"
      );

    setWishlist(storedWishlist);

    setMarketplace(storedMarketplace);

    const progressMap:
      Record<string, number> = {};

    storedMarketplace.forEach(
      (book: any) => {

        const progress =
          localStorage.getItem(
            `reading-progress-${book.id}`
          );

        if (progress) {

          progressMap[book.id] =
            Number(progress);
        }
      }
    );

    setReadingProgress(progressMap);

    async function fetchSavedBooks() {

      if (!user) return;

      const { data, error } =
        await supabase
          .from("library")
          .select("*")
          .eq(
            "user_id",
            user.id
          )
          .order(
            "created_at",
            {
              ascending: false,
            }
          );

      if (error) {

        console.error(error);

        return;
      }

      setSavedBooks(data || []);

      const {
        data: purchaseData,
        error: purchaseError,
      } =
        await supabase
          .from("purchases")
          .select("*")
          .eq(
            "user_id",
            user.id
          )
          .order(
            "created_at",
            {
              ascending: false,
            }
          );

      if (purchaseError) {

        console.error(
          purchaseError
        );

      } else {

        setPurchases(
          purchaseData || []
        );
      }
    }

    fetchSavedBooks();

  }, [user]);

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto space-y-20">

        {/* HERO */}
        <section>

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Personal Literary Space
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Your Library
          </h1>
        </section>

        {/* CONTINUE READING */}
        <section>

          <div className="mb-8">

            <h2 className="text-4xl font-serif text-[#2d1e15]">
              Continue Reading
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {marketplace
              .filter(
                (book) =>
                  readingProgress[
                    book.id
                  ] > 0
              )

              .map((book) => (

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

                      <h3 className="font-serif text-2xl text-[#2d1e15]">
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
                          {
                            readingProgress[
                              book.id
                            ]
                          }
                          %
                        </span>
                      </div>

                      <div className="w-full h-3 bg-black/10 rounded-full overflow-hidden">

                        <div
                          className="h-full bg-[#3d2b1f]"
                          style={{
                            width: `${
                              readingProgress[
                                book.id
                              ]
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </section>

        {/* SAVED BOOKS */}
        <section>

          <div className="mb-8">

            <h2 className="text-4xl font-serif text-[#2d1e15]">
              Saved Books
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {savedBooks.map((book) => (

              <Link
                href={`/read/${book.book_id}`}
                key={book.id}
                className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
              >

                <img
                  src={
                    book.cover_image ||
                    "https://placehold.co/300x450"
                  }
                  alt={book.title}
                  className="w-full aspect-[3/4] object-cover"
                />

                <div className="p-5 space-y-3">

                  <h3 className="font-serif text-xl text-[#2d1e15]">
                    {book.title}
                  </h3>

                  <p className="text-sm text-slate-600">
                    {book.authors?.join(", ")}
                  </p>

                  <div>

                    <span className="px-2 py-1 bg-[#3d2b1f] text-white rounded-full text-xs">
                      {book.source}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* PURCHASED BOOKS */}
        <section>

          <div className="mb-8">

            <h2 className="text-4xl font-serif text-[#2d1e15]">
              Purchased Books
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {purchases.map((book) => (

              <div
                key={book.id}
                className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
              >

                <img
                  src={
                    book.cover_image ||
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

                    <p className="text-sm text-slate-600 mt-2 capitalize">
                      {book.product_type}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">

                    <span className="text-[#c2784e] font-bold">
                      ₹{book.amount}
                    </span>

                    {book.product_type ===
                    "ebook" ? (

                      <Link
                        href={`/read/${book.product_id}`}
                        className="px-4 py-2 bg-[#3d2b1f] text-white rounded-xl text-sm"
                      >
                        Read
                      </Link>

                    ) : (

                      <span className="text-xs text-slate-500">
                        Physical Book
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WISHLIST */}
        <section>

          <div className="mb-8">

            <h2 className="text-4xl font-serif text-[#2d1e15]">
              Wishlist
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {wishlist.map((book) => (

              <Link
                href={`/marketplace/${book.id}`}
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

                <div className="p-5 space-y-3">

                  <h3 className="font-serif text-xl text-[#2d1e15]">
                    {book.title}
                  </h3>

                  <p className="text-sm text-slate-600">
                    {book.authors?.join(", ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}