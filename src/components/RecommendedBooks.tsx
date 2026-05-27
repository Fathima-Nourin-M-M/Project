"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

interface Product {

  id: string;

  title: string;

  cover_image: string;

  tags: string[];

  categories: string[];

  price: string;

  product_type: string;
}

interface RankedProduct
  extends Product {

  score: number;
}

export default function RecommendedBooks() {

  const { user } =
    useUser();

  const [books, setBooks] =
    useState<Product[]>([]);

  useEffect(() => {

    async function fetchRecommendations() {

      if (!user) return;

      /*
        USER PURCHASES
      */
      const {
        data: purchases,
      } =
        await supabase
          .from("purchases")
          .select("*")
          .eq(
            "user_id",
            user.id
          );

      const purchasedIds =
        purchases?.map(
          (p) =>
            p.product_id
        ) || [];

      /*
        FETCH PRODUCTS
      */
      const {
        data: products,
        error,
      } =
        await supabase
          .from("products")
          .select("*");

      if (error) {

        console.error(error);

        return;
      }

      /*
        REMOVE PURCHASED PRODUCTS
      */
      const recommendations =
        products?.filter(
          (product) =>
            !purchasedIds.includes(
              product.id
            )
        ) || [];

      /*
        GET PURCHASED PRODUCTS
      */
      const purchasedProducts =
        products?.filter(
          (product) =>
            purchasedIds.includes(
              product.id
            )
        ) || [];

      /*
        EXTRACT PREFERRED TAGS
      */
      const preferredTags =
        purchasedProducts.flatMap(
          (product) =>
            product.tags || []
        );

      /*
        EXTRACT PREFERRED CATEGORIES
      */
      const preferredCategories =
        purchasedProducts.flatMap(
          (product) =>
            product.categories || []
        );

      /*
        RANK PRODUCTS
      */
      const ranked:
        RankedProduct[] =

        recommendations.map(
          (product) => {

            let score = 0;

            /*
              TAG MATCHES
            */
            product.tags?.forEach(
              (tag) => {

                if (
                  preferredTags.includes(
                    tag
                  )
                ) {

                  score += 3;
                }
              }
            );

            /*
              CATEGORY MATCHES
            */
            product.categories?.forEach(
              (category) => {

                if (
                  preferredCategories.includes(
                    category
                  )
                ) {

                  score += 2;
                }
              }
            );

            return {
              ...product,
              score,
            };
          }
        )

        .sort(
          (a, b) =>
            b.score - a.score
        )

        .slice(0, 8);

      /*
        FALLBACK RANDOM
      */
      if (
        ranked.length === 0
      ) {

        const shuffled =
          recommendations.sort(
            () =>
              0.5 -
              Math.random()
          );

        setBooks(
          shuffled.slice(
            0,
            8
          )
        );

        return;
      }

      setBooks(ranked);
    }

    fetchRecommendations();

  }, [user]);

  if (!books.length) {

    return null;
  }

  return (
    <section className="mt-24">

      <div className="mb-10">

        <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
          Discovery Engine
        </p>

        <h2 className="text-5xl font-serif text-[#2d1e15]">
          Recommended For You
        </h2>

        <p className="mt-4 text-slate-600 text-lg">
          Personalized recommendations
          based on your interests
          and purchases.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

        {books.map((book) => (

          <Link
            href={`/store/${book.id}`}
            key={book.id}
            className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition"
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
              </div>

              {/* TAGS */}
              <div className="flex flex-wrap gap-2">

                {book.tags
                  ?.slice(0, 3)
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

                <span className="text-[#c2784e] font-bold text-lg">
                  ₹{book.price}
                </span>

                <span className="text-xs text-slate-500 capitalize">
                  {book.product_type}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}