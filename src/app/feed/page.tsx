"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

interface FeedReview {

  id: string;

  product_id: string;

  rating: number;

  review: string;

  created_at: string;

  profiles?: {
    username: string;
  };

  products?: {
    title: string;
    cover_image: string;
  };
}

export default function FeedPage() {

  const { user } = useUser();

  const [reviews, setReviews] =
    useState<FeedReview[]>([]);

  useEffect(() => {

    async function fetchFeed() {

      if (!user) return;

      /*
        GET FOLLOWED USERS
      */
      const {
        data: follows,
      } =
        await supabase
          .from("follows")
          .select("*")
          .eq(
            "follower_id",
            user.id
          );

      const followingIds =
        follows?.map(
          (f) =>
            f.following_id
        ) || [];

      if (
        followingIds.length === 0
      ) {

        return;
      }

      /*
        FETCH REVIEWS
      */
      const {
        data,
        error,
      } =
        await supabase
          .from("reviews")
          .select(`
            *,
            profiles(username),
            products(title, cover_image)
          `)
          .in(
            "user_id",
            followingIds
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

      setReviews(data || []);
    }

    fetchFeed();

  }, [user]);

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-5xl mx-auto">

        {/* HERO */}
        <div className="mb-14">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Literary Network
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Activity Feed
          </h1>
        </div>

        <div className="space-y-8">

          {reviews.map((item) => (

            <div
              key={item.id}
              className="bg-white rounded-3xl border border-orange-100 p-8 shadow-sm"
            >

              <div className="flex gap-6">

                <img
                  src={
                    item.products
                      ?.cover_image ||
                    "https://placehold.co/120x180"
                  }
                  alt={
                    item.products
                      ?.title
                  }
                  className="w-28 rounded-2xl object-cover"
                />

                <div className="flex-1 space-y-4">

                  <div>

                    <Link
                      href={`/u/${item.profiles?.username}`}
                      className="font-bold text-[#c2784e]"
                    >
                      @
                      {
                        item.profiles
                          ?.username
                      }
                    </Link>

                    <span className="text-slate-500 ml-2">
                      reviewed
                    </span>
                  </div>

                  <h2 className="text-3xl font-serif text-[#2d1e15]">
                    {
                      item.products
                        ?.title
                    }
                  </h2>

                  <p className="text-amber-500 font-bold">
                    {"★".repeat(
                      item.rating
                    )}
                  </p>

                  <p className="text-slate-700 leading-relaxed">
                    {item.review}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}