"use client";

import { useEffect, useState }
from "react";

import Link from "next/link";

import { supabase }
from "@/lib/supabase";

interface Listing {

  id: string;

  title: string;

  authors: string[];

  image: string;

  tags: string[];

  description: string;

  categories: string[];

  price: string;

  type?: string;
}

export default function SearchPage() {

  const [query, setQuery] =
    useState("");

  const [allListings,
  setAllListings] =
    useState<Listing[]>([]);

  const [results,
  setResults] =
    useState<Listing[]>([]);

  /*
    FILTER STATES
  */
  const [selectedCategory,
  setSelectedCategory] =
    useState("all");

  const [selectedType,
  setSelectedType] =
    useState("all");

  const [sortBy,
  setSortBy] =
    useState("relevance");

  /*
    FETCH LISTINGS
  */
  useEffect(() => {

    async function fetchListings() {

      const { data, error } =
        await supabase
          .from("listings")
          .select("*");

      if (error) {

        console.error(error);

        return;
      }

      setAllListings(data || []);

      setResults(data || []);
    }

    fetchListings();

  }, []);

  /*
    SEARCH + FILTER
  */
  useEffect(() => {

    if (!query.trim()) {

      setResults(allListings);

      return;
    }

    const searchTerms =
      query
        .toLowerCase()
        .split(" ");

    let ranked =
      allListings.map(
        (listing) => {

          let score = 0;

          const title =
            listing.title
              ?.toLowerCase() || "";

          const tags =
            listing.tags
              ?.join(" ")
              .toLowerCase() || "";

          const categories =
            listing.categories
              ?.join(" ")
              .toLowerCase() || "";

          const description =
            listing.description
              ?.toLowerCase() || "";

          searchTerms.forEach(
            (term) => {

              /*
                TITLE
              */
              if (
                title.includes(term)
              ) {

                score += 10;
              }

              /*
                TAGS
              */
              if (
                tags.includes(term)
              ) {

                score += 7;
              }

              /*
                CATEGORIES
              */
              if (
                categories.includes(term)
              ) {

                score += 5;
              }

              /*
                DESCRIPTION
              */
              if (
                description.includes(term)
              ) {

                score += 3;
              }
            }
          );

          return {
            listing,
            score,
          };
        }
      )

      /*
        FILTER SCORE
      */
      .filter(
        (item) =>
          item.score > 0
      )

      /*
        CATEGORY FILTER
      */
      .filter((item) => {

        if (
          selectedCategory !==
            "all" &&
          !item.listing.categories?.includes(
            selectedCategory
          )
        ) {

          return false;
        }

        return true;
      })

      /*
        TYPE FILTER
      */
      .filter((item) => {

        if (
          selectedType !==
            "all" &&
          item.listing.type !==
            selectedType
        ) {

          return false;
        }

        return true;
      })

      /*
        RELEVANCE SORT
      */
      .sort(
        (a, b) =>
          b.score - a.score
      );

    /*
      PRICE SORT
    */
    if (sortBy === "low") {

      ranked.sort(
        (a, b) =>
          Number(
            a.listing.price
          ) -
          Number(
            b.listing.price
          )
      );
    }

    if (sortBy === "high") {

      ranked.sort(
        (a, b) =>
          Number(
            b.listing.price
          ) -
          Number(
            a.listing.price
          )
      );
    }

    setResults(
      ranked.map(
        (item) =>
          item.listing
      )
    );

  }, [
    query,
    allListings,
    selectedCategory,
    selectedType,
    sortBy,
  ]);

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        {/* HERO */}
        <div className="mb-14">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            AI Discovery Engine
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Semantic Search
          </h1>

          <p className="mt-5 text-xl text-slate-600 max-w-3xl leading-relaxed">
            Search by mood,
            themes,
            aesthetics,
            emotions,
            and literary vibes.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-8">

          <input
            type="text"
            value={query}
            onChange={(e) =>
              setQuery(
                e.target.value
              )
            }
            placeholder='Try: "dark academia mystery"'
            className="w-full px-8 py-6 rounded-3xl border border-orange-100 bg-white text-xl outline-none shadow-sm"
          />
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-4 mb-12">

          {/* CATEGORY */}
          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(
                e.target.value
              )
            }
            className="px-5 py-3 rounded-2xl border border-orange-100 bg-white"
          >

            <option value="all">
              All Categories
            </option>

            <option value="Fantasy">
              Fantasy
            </option>

            <option value="Philosophy">
              Philosophy
            </option>

            <option value="Mystery">
              Mystery
            </option>

            <option value="Romance">
              Romance
            </option>
          </select>

          {/* TYPE */}
          <select
            value={selectedType}
            onChange={(e) =>
              setSelectedType(
                e.target.value
              )
            }
            className="px-5 py-3 rounded-2xl border border-orange-100 bg-white"
          >

            <option value="all">
              All Formats
            </option>

            <option value="ebook">
              Ebook
            </option>

            <option value="physical">
              Physical
            </option>
          </select>

          {/* SORT */}
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value
              )
            }
            className="px-5 py-3 rounded-2xl border border-orange-100 bg-white"
          >

            <option value="relevance">
              Relevance
            </option>

            <option value="low">
              Price: Low to High
            </option>

            <option value="high">
              Price: High to Low
            </option>
          </select>
        </div>

        {/* RESULTS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {results.map(
            (listing) => (

              <Link
                href={`/marketplace/${listing.id}`}
                key={listing.id}
                className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition"
              >

                <img
                  src={
                    listing.image ||
                    "https://placehold.co/300x450"
                  }
                  alt={listing.title}
                  className="w-full aspect-[3/4] object-cover"
                />

                <div className="p-5 space-y-4">

                  <div>

                    <h2 className="font-serif text-2xl text-[#2d1e15]">
                      {listing.title}
                    </h2>

                    <p className="text-sm text-slate-600 mt-2">
                      {listing.authors?.join(", ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">

                    {listing.tags
                      ?.slice(0, 4)
                      .map((tag) => (

                        <span
                          key={tag}
                          className="px-2 py-1 bg-orange-100 text-[#a35e36] rounded-full text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>

                  <div className="flex items-center justify-between">

                    <span className="text-[#c2784e] text-xl font-bold">
                      ₹{listing.price}
                    </span>
                  </div>
                </div>
              </Link>
            )
          )}
        </div>
      </div>
    </main>
  );
}