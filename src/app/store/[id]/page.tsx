"use client";

import { useEffect, useState } from "react";

import { useParams } from "next/navigation";

import Link from "next/link";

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
      <main className="min-h-screen flex items-center justify-center bg-[#fdf9f3]">

        <p className="text-xl text-slate-600">
          Product not found.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-6xl mx-auto">

        <div className="grid md:grid-cols-2 gap-16">

          {/* COVER */}
          <div>

            <img
              src={
                product.cover_image ||
                "https://placehold.co/600x900"
              }
              alt={product.title}
              className="w-full rounded-3xl shadow-2xl border border-orange-100"
            />
          </div>

          {/* CONTENT */}
          <div className="space-y-8">

            <div>

              <div className="flex flex-wrap gap-3 mb-5">

                <span className="px-3 py-1 bg-[#3d2b1f] text-white rounded-full text-xs">
                  {product.product_type}
                </span>

                {product.featured && (

                  <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-6xl font-serif text-[#2d1e15] leading-tight">
                {product.title}
              </h1>

              <p className="mt-5 text-2xl text-[#6b4d3a]">
                by {product.authors?.join(", ")}
              </p>
            </div>

            {/* PRICE */}
            <div className="flex items-center justify-between">

              <span className="text-5xl font-bold text-[#c2784e]">
                ₹{product.price}
              </span>

              <span className="text-sm text-slate-500">
                {product.inventory} in stock
              </span>
            </div>

            {/* DESCRIPTION */}
            <div className="bg-white rounded-3xl border border-orange-100 p-8 shadow-sm">

              <h2 className="text-2xl font-serif text-[#2d1e15] mb-4">
                Description
              </h2>

              <p className="text-slate-600 leading-relaxed text-lg">
                {product.description}
              </p>
            </div>

            {/* CATEGORIES */}
            <div className="flex flex-wrap gap-3">

              {product.categories?.map(
                (category) => (

                  <span
                    key={category}
                    className="px-3 py-1 bg-orange-100 text-[#a35e36] rounded-full text-sm"
                  >
                    {category}
                  </span>
                )
              )}
            </div>

            {/* TAGS */}
            <div className="flex flex-wrap gap-3">

              {product.tags?.map(
                (tag) => (

                  <span
                    key={tag}
                    className="px-3 py-1 bg-[#3d2b1f] text-white rounded-full text-sm"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap gap-4 pt-6">

              <button
                onClick={addToCart}
                className="px-8 py-4 bg-[#3d2b1f] text-white rounded-2xl font-medium hover:bg-[#523a2a] transition shadow-lg"
              >
                Add to Cart
              </button>

              {product.product_type === "ebook" && (

                <Link
                  href={`/read/${product.id}`}
                  className="px-8 py-4 border border-[#3d2b1f]/20 rounded-2xl font-medium hover:bg-white transition"
                >
                  Preview Ebook
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* REVIEWS */}
        <section className="mt-24">

          <h2 className="text-4xl font-serif text-[#2d1e15] mb-8">
            Community Reviews
          </h2>

          {/* WRITE REVIEW */}
          <div className="bg-white rounded-3xl border border-orange-100 p-8 mb-10 space-y-5">

            <select
              value={rating}
              onChange={(e) =>
                setRating(
                  Number(
                    e.target.value
                  )
                )
              }
              className="w-full px-5 py-4 rounded-2xl border border-orange-100"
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
              className="w-full min-h-[140px] px-5 py-4 rounded-2xl border border-orange-100"
            />

            <button
              onClick={submitReview}
              className="px-8 py-4 bg-[#3d2b1f] text-white rounded-2xl"
            >
              Submit Review
            </button>
          </div>

          {/* REVIEW LIST */}
          <div className="space-y-6">

            {reviews.map((item) => (

              <div
                key={item.id}
                className="bg-white rounded-3xl border border-orange-100 p-6"
              >

                <div className="flex items-center justify-between mb-4">

                  <span className="font-bold text-[#c2784e]">
                    {"★".repeat(
                      item.rating
                    )}
                  </span>
                </div>

                <p className="text-slate-700 leading-relaxed">
                  {item.review}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}