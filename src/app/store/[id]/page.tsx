"use client";

import { useEffect, useState } from "react";

import { useParams } from "next/navigation";

import Link from "next/link";

import WishlistButton from "@/components/WishlistButton";
import { asStringArray } from "@/lib/productDisplay";
import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

interface Product {

  id: string;

  title: string;

  authors: string[];

  cover_image: string;

  description: string;

  categories: string[];

  tags: string[];

  product_type: string;

  price: string;

  inventory: number;

  ebook_url?: string;

  featured: boolean;
}

export default function StoreProductPage() {

  const params = useParams();

  const { user } = useUser();

  const [product, setProduct] =
    useState<Product | null>(null);

  const [reviews, setReviews] =
    useState<any[]>([]);

  const [rating, setRating] =
    useState(5);

  const [review, setReview] =
    useState("");

  useEffect(() => {

    async function fetchProduct() {

      const { data, error } =
        await supabase
          .from("products")
          .select("*")
          .eq(
            "id",
            params.id
          )
          .single();

      if (error) {

        console.error(error);

        return;
      }

      setProduct(data);

      const {
        data: reviewData,
        error: reviewError,
      } =
        await supabase
          .from("reviews")
          .select("*")
          .eq(
            "product_id",
            params.id
          )
          .order(
            "created_at",
            {
              ascending: false,
            }
          );

      if (!reviewError) {

        setReviews(
          reviewData || []
        );
      }
    }

    fetchProduct();

  }, [params.id]);

  function addToCart() {

    if (!product) return;

    const existingCart =
      JSON.parse(
        localStorage.getItem(
          "cart"
        ) || "[]"
      );

    const alreadyExists =
      existingCart.find(
        (item: any) =>
          item.id === product.id
      );

    if (alreadyExists) {

      alert(
        "Already in cart"
      );

      return;
    }

    existingCart.push({

      id: product.id,

      title: product.title,

      image:
        product.cover_image,

      price:
        product.price,

      type:
        product.product_type,

      seller_id: null,
    });

    localStorage.setItem(
      "cart",
      JSON.stringify(
        existingCart
      )
    );

    alert(
      "Added to cart!"
    );
  }

  async function submitReview() {

    if (!user) {

      alert(
        "Please login first"
      );

      return;
    }

    const { error } =
      await supabase
        .from("reviews")
        .insert([
          {
            user_id:
              user.id,

            product_id:
              params.id,

            rating,

            review,
          },
        ]);

    if (error) {

      console.error(error);

      alert(
        "Failed to submit review"
      );

      return;
    }

    alert(
      "Review submitted!"
    );

    window.location.reload();
  }

  if (!product) {

    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f7ecde] px-4">
        <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-8 text-center">
          <p className="font-serif text-3xl text-[#2b1c14]">
            Product not found.
          </p>
          <Link
            href="/store"
            className="mt-4 inline-flex rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea]"
          >
            Return to store
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7ecde] px-4 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-2 md:gap-14">

          {/* COVER */}
          <div className="rounded-[1.75rem] border border-[#d7b590]/60 bg-[#fff7ee]/70 p-4 shadow-[0_20px_48px_rgba(74,43,22,0.11)]">
            <img
              src={
                product.cover_image ||
                "https://placehold.co/600x900"
              }
              alt={product.title}
              className="w-full rounded-[1.25rem] border border-[#e2c6a7] object-cover"
            />
          </div>

          {/* CONTENT */}
          <div className="space-y-7">
            <div>
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#3d2b1f] px-3 py-1 text-xs text-[#f7ead8]">
                  {product.product_type}
                </span>

                {product.featured && (

                  <span className="rounded-full border border-[#ddb887] bg-[#fff2de] px-3 py-1 text-xs text-[#8e5f3d]">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="font-serif text-4xl leading-tight text-[#2d1e15] md:text-5xl">
                {product.title}
              </h1>

              <p className="mt-3 text-lg text-[#6b4d3a] md:text-xl">
                by {product.authors?.join(", ")}
              </p>
            </div>

            {/* PRICE */}
            <div className="flex items-end justify-between rounded-3xl border border-[#d8b792]/55 bg-[#fff7ee]/70 p-5">
              <span className="text-4xl font-semibold text-[#8a5a3b] md:text-5xl">
                ₹{product.price}
              </span>

              <span className="text-sm text-[#6f5241]">
                {product.inventory} in stock
              </span>
            </div>

            {/* DESCRIPTION */}
            <div className="rounded-3xl border border-[#d8b792]/55 bg-[#fff7ee]/80 p-6 shadow-[0_12px_30px_rgba(74,43,22,0.08)] md:p-8">
              <h2 className="mb-3 font-serif text-2xl text-[#2d1e15]">
                Description
              </h2>

              <p className="text-base leading-relaxed text-[#624938] md:text-lg">
                {product.description}
              </p>
            </div>

            {/* CATEGORIES */}
            <div className="flex flex-wrap gap-2">

              {product.categories?.map(
                (category) => (

                  <span
                    key={category}
                    className="rounded-full border border-[#d9b28b] bg-[#fff2e2] px-3 py-1 text-xs text-[#8b5d3e] md:text-sm"
                  >
                    {category}
                  </span>
                )
              )}
            </div>

            {/* TAGS */}
            <div className="flex flex-wrap gap-2">

              {product.tags?.map(
                (tag) => (

                  <span
                    key={tag}
                    className="rounded-full bg-[#4b3124] px-3 py-1 text-xs text-[#f7ead8] md:text-sm"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap gap-3 pt-3">
              <button
                onClick={addToCart}
                className="rounded-2xl bg-[#3d2b1f] px-7 py-3 text-sm font-medium text-[#fdf4ea] transition hover:bg-[#523a2a]"
              >
                Add to Cart
              </button>

              <WishlistButton
                item={{
                  id: product.id,
                  title: product.title,
                  authors: asStringArray(product.authors),
                  image:
                    product.cover_image ||
                    "https://placehold.co/300x450",
                  price: product.price,
                  source: "store",
                  productType:
                    product.product_type === "ebook"
                      ? "ebook"
                      : "physical",
                }}
              />

              {product.product_type === "ebook" && (
                <Link
                  href={`/read/${product.id}`}
                  className="rounded-2xl border border-[#ba9168] bg-[#fff4e6] px-7 py-3 text-sm font-medium text-[#5b3c2b] transition hover:bg-[#f7e6d0]"
                >
                  Preview Ebook
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* REVIEWS */}
        <section className="mt-16 md:mt-20">
          <h2 className="mb-6 font-serif text-3xl text-[#2d1e15] md:text-4xl">
            Community Reviews
          </h2>

          {/* WRITE REVIEW */}
          <div className="mb-8 space-y-4 rounded-3xl border border-[#d8b792]/55 bg-[#fff7ee]/80 p-6 md:p-8">

            <select
              value={rating}
              onChange={(e) =>
                setRating(
                  Number(
                    e.target.value
                  )
                )
              }
              className="w-full rounded-2xl border border-[#ddbea0] bg-[#fffdf9] px-4 py-3"
            >
              <option value={5}>
                5 Stars
              </option>

              <option value={4}>
                4 Stars
              </option>

              <option value={3}>
                3 Stars
              </option>

              <option value={2}>
                2 Stars
              </option>

              <option value={1}>
                1 Star
              </option>
            </select>

            <textarea
              value={review}
              onChange={(e) =>
                setReview(
                  e.target.value
                )
              }
              placeholder="Share your thoughts..."
              className="min-h-[130px] w-full rounded-2xl border border-[#ddbea0] bg-[#fffdf9] px-4 py-3"
            />

            <button
              onClick={submitReview}
              className="rounded-2xl bg-[#3d2b1f] px-7 py-3 text-sm font-medium text-[#fdf4ea]"
            >
              Submit Review
            </button>
          </div>

          {/* REVIEW LIST */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-6 text-sm text-[#6f5241]">
                No reviews yet. Be the first to share your thoughts.
              </div>
            ) : (
              reviews.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-[#d8b792]/55 bg-[#fff9f2] p-6"
                >

                  <div className="mb-3 flex items-center justify-between">

                    <span className="font-semibold text-[#b17246]">
                      {"★".repeat(
                        item.rating
                      )}
                    </span>
                  </div>

                  <p className="leading-relaxed text-[#584131]">
                    {item.review}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}