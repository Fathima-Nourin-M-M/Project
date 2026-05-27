"use client";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Listing {
    
    id: string;

  title: string;

  authors: string[];

  image: string;

  categories: string[];

  condition: string;

  price: string;

  notes: string;

  seller_name: string;

  seller_bio: string;

  tags: string[];

  is_ebook: boolean;

  ebook_file_name?: string;
  ebook_url?: string;
  created_at: string;
}

export default function MarketplacePage() {

  const [listings, setListings] =
    useState<Listing[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [selectedCondition, setSelectedCondition] =
    useState("All");

  const [sortBy, setSortBy] =
    useState("Newest");

  const [selectedTags, setSelectedTags] =
    useState<string[]>([]);

  const allTags = Array.from(
    new Set(
      listings.flatMap(
        (listing) =>
          listing.tags || []
      )
    )
  );

  useEffect(() => {

    async function fetchListings() {

      const { data, error } =
        await supabase
          .from("listings")
          .select("*")
          .order(
            "created_at",
            { ascending: false }
          );

      if (error) {

        console.error(error);

        return;
      }

      setListings(data || []);
    }

    fetchListings();

  }, []);

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="mb-12">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Community Marketplace
          </p>

          <h1 className="text-5xl font-serif text-[#2d1e15]">
            Literary Marketplace
          </h1>
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-4 mb-10">

          {/* CATEGORY */}
          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(
                e.target.value
              )
            }
            className="px-4 py-3 rounded-xl border border-orange-100 bg-white"
          >
            <option>All</option>

            <option>
              Fiction
            </option>

            <option>
              Science Fiction
            </option>

            <option>
              Fantasy
            </option>

            <option>
              Literary Criticism
            </option>
          </select>

          {/* CONDITION */}
          <select
            value={selectedCondition}
            onChange={(e) =>
              setSelectedCondition(
                e.target.value
              )
            }
            className="px-4 py-3 rounded-xl border border-orange-100 bg-white"
          >
            <option>All</option>

            <option>
              Like New
            </option>

            <option>
              Very Good
            </option>

            <option>
              Good
            </option>

            <option>
              Acceptable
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
            className="px-4 py-3 rounded-xl border border-orange-100 bg-white"
          >
            <option>
              Newest
            </option>

            <option>
              Lowest Price
            </option>

            <option>
              Highest Price
            </option>
          </select>

          {/* TAG FILTERS */}
          <div className="w-full">

            <p className="text-sm font-medium text-[#2d1e15] mb-3">
              Discovery Tags
            </p>

            <div className="flex flex-wrap gap-3">

              {allTags.map((tag) => {

                const active =
                  selectedTags.includes(
                    tag
                  );

                return (

                  <button
                    key={tag}
                    onClick={() => {

                      if (active) {

                        setSelectedTags(
                          selectedTags.filter(
                            (t) =>
                              t !== tag
                          )
                        );

                      } else {

                        setSelectedTags([
                          ...selectedTags,
                          tag,
                        ]);
                      }
                    }}
                    className={`px-4 py-2 rounded-full border transition text-sm ${
                      active
                        ? "bg-[#3d2b1f] text-white border-[#3d2b1f]"
                        : "bg-white border-orange-100 text-[#6b4d3a]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* LISTINGS */}
        {listings.length === 0 ? (

          <div className="text-slate-500 text-lg">
            No listings yet.
          </div>

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {listings

              .filter((listing) => {

                const categoryMatch =

                  selectedCategory === "All" ||

                  listing.categories?.some(
                    (category) =>
                      category
                        .toLowerCase()
                        .includes(
                          selectedCategory.toLowerCase()
                        )
                  );

                const conditionMatch =

                  selectedCondition === "All" ||

                  listing.condition ===
                    selectedCondition;

                const tagMatch =

                  selectedTags.length === 0 ||

                  selectedTags.every(
                    (tag) =>
                      listing.tags?.includes(
                        tag
                      )
                  );

                return (
                  categoryMatch &&
                  conditionMatch &&
                  tagMatch
                );
              })

              .sort((a, b) => {

                if (
                  sortBy ===
                  "Lowest Price"
                ) {

                  return (
                    Number(a.price) -
                    Number(b.price)
                  );
                }

                if (
                  sortBy ===
                  "Highest Price"
                ) {

                  return (
                    Number(b.price) -
                    Number(a.price)
                  );
                }

                return (
                  new Date(
                    b.created_at
                  ).getTime() -

                  new Date(
                    a.created_at
                  ).getTime()
                );
              })

              .map((listing) => (

                <Link
                  href={`/marketplace/${listing.id}`}
                  key={listing.id}
                  className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden block hover:-translate-y-1 hover:shadow-2xl transition"
                >

                  <img
                    src={
                      listing.image ||
                      "https://placehold.co/300x450"
                    }
                    alt={listing.title}
                    className="w-full aspect-[3/4] object-cover"
                  />

                  <div className="p-5 space-y-3">

                    {/* EBOOK BADGE */}
                    {listing.is_ebook && (

                      <div className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs w-fit">
                        Ebook
                      </div>
                    )}

                    <h2 className="font-serif text-xl text-[#2d1e15]">
                      {listing.title}
                    </h2>

                    <p className="text-sm text-slate-600">
                      {listing.authors?.join(", ")}
                    </p>

                    {/* PRICE + CONDITION */}
                    <div className="flex items-center justify-between">

                      <span className="text-[#c2784e] font-semibold">
                        ₹{listing.price}
                      </span>

                      <span className="text-xs px-2 py-1 bg-[#f3ebe2] rounded-full text-[#6b4d3a]">
                        {listing.condition}
                      </span>
                    </div>

                    {/* NOTES */}
                    <p className="text-sm text-slate-500 line-clamp-3">
                      {listing.notes}
                    </p>

                    {/* SELLER */}
                    <div className="pt-2 border-t border-orange-50">

                      <p className="text-xs uppercase tracking-[0.15em] text-[#c2784e] mb-1">
                        Seller
                      </p>

                      <p className="text-sm text-[#2d1e15] font-medium">
                        {listing.seller_name ||
                          "Anonymous Reader"}
                      </p>
                    </div>

                    {/* TAGS */}
                    <div className="flex flex-wrap gap-2">

                      {listing.tags?.map(
                        (tag) => (

                          <span
                            key={tag}
                            className="px-2 py-1 bg-[#3d2b1f] text-white rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>

                    {/* CATEGORIES */}
                    <div className="flex flex-wrap gap-2">

                      {listing.categories?.map(
                        (category) => (

                          <span
                            key={category}
                            className="px-2 py-1 bg-orange-100 text-[#a35e36] rounded-full text-xs"
                          >
                            {category}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        )}
      </div>
    </main>
  );
}