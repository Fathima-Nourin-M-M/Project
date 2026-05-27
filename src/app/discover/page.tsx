"use client";

import { supabase } from "@/lib/supabase";
import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from "react";
import Link from "next/link";

interface GutendexBook {

  id: number;

  title: string;

  authors: {
    name: string;
  }[];

  subjects: string[];

  formats: Record<
    string,
    string
  >;
}

export default function DiscoverPage() {

  const { user } = useUser();

  const [books, setBooks] =
    useState<GutendexBook[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  useEffect(() => {

    async function fetchBooks() {

      try {

        setLoading(true);

        const response =
          await fetch(
            "https://gutendex.com/books"
          );

        const data =
          await response.json();

        setBooks(
          data.results || []
        );

      } catch (error) {

        console.error(error);

      } finally {

        setLoading(false);
      }
    }

    fetchBooks();

  }, []);

  const filteredBooks =
    books.filter((book) =>

      book.title
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        {/* HERO */}
        <div className="mb-12">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Global Literary Discovery
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Discover Free Ebooks
          </h1>

          <p className="mt-5 text-xl text-slate-600 max-w-3xl leading-relaxed">
            Explore thousands of public-domain
            literary works from the Gutendex
            ecosystem.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-12">

          <input
            type="text"
            placeholder="Search books..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="w-full px-6 py-5 rounded-2xl border border-orange-100 bg-white shadow-sm text-lg outline-none"
          />
        </div>

        {/* LOADING */}
        {loading ? (

          <div className="text-lg text-slate-500">
            Loading books...
          </div>

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {filteredBooks.map(
              (book) => {

                const cover =
                  book.formats[
                    "image/jpeg"
                  ];

                const epub =
                  book.formats[
                    "application/epub+zip"
                  ];

                const pdf =
                  book.formats[
                    "application/pdf"
                  ];

                return (

                  <div
                    key={book.id}
                    className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
                  >

                    <img
                      src={
                        cover ||
                        "https://placehold.co/300x450"
                      }
                      alt={book.title}
                      className="w-full aspect-[3/4] object-cover"
                    />

                    <div className="p-5 space-y-4">

                      <div>

                        <h2 className="font-serif text-2xl text-[#2d1e15]">
                          {book.title}
                        </h2>

                        <p className="text-sm text-slate-600 mt-2">
                          {book.authors
                            ?.map(
                              (author) =>
                                author.name
                            )
                            .join(", ")}
                        </p>
                      </div>

                      {/* SUBJECTS */}
                      <div className="flex flex-wrap gap-2">

                        {book.subjects
                          ?.slice(0, 3)
                          .map(
                            (subject) => (

                              <span
                                key={subject}
                                className="px-2 py-1 bg-orange-100 text-[#a35e36] rounded-full text-xs"
                              >
                                {subject}
                              </span>
                            )
                          )}
                      </div>

                      {/* ACTIONS */}
                      <div className="flex flex-wrap gap-3 pt-3">

                        {epub && (

                          <a
                            href={epub}
                            target="_blank"
                            className="px-4 py-2 bg-[#3d2b1f] text-white rounded-xl text-sm"
                          >
                            Read EPUB
                          </a>
                        )}

                        {pdf && (

                          <Link
                            href={`/read/${book.id}`}
                            className="px-4 py-2 border border-black/10 rounded-xl text-sm"
                          >
                            Read PDF
                          </Link>
                        )}

                        {/* SAVE BUTTON */}
                        <button
                          onClick={async () => {

                            if (!user) {

                              alert(
                                "Please login first"
                              );

                              return;
                            }

                            const { error } =
                              await supabase
                                .from("library")
                                .insert([
                                  {
                                    user_id:
                                      user.id,

                                    book_id:
                                      String(
                                        book.id
                                      ),

                                    title:
                                      book.title,

                                    authors:
                                      book.authors?.map(
                                        (
                                          author
                                        ) =>
                                          author.name
                                      ),

                                    cover_image:
                                      cover,

                                    source:
                                      "gutendex",
                                  },
                                ]);

                            if (error) {

                              console.error(
                                error
                              );

                              alert(
                                "Failed to save book"
                              );

                              return;
                            }

                            alert(
                              "Saved to library!"
                            );
                          }}
                          className="px-4 py-2 bg-amber-100 text-amber-800 rounded-xl text-sm"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>
    </main>
  );
}