"use client";

import { supabase } from "@/lib/supabase";

import { useEffect, useState } from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import { useUser }
from "@/hooks/useUser";

interface Listing {

  id: string;

  title: string;

  authors: string[];

  image: string;

  categories: string[];

  condition: string;

  price: string;

  notes: string;

  seller_id?: string;

  seller_name: string;

  seller_bio: string;

  is_ebook: boolean;

  ebook_file_name?: string;

  ebook_url?: string;

  created_at: string;
}

export default function MarketplaceListingPage() {

  const params = useParams();

  const router = useRouter();

  const { user } =
    useUser();

  const [listing, setListing] =
    useState<Listing | null>(null);

  const [loadingMessage,
  setLoadingMessage] =
    useState(false);

  useEffect(() => {

    async function fetchListing() {

      const { data, error } =
        await supabase
          .from("listings")
          .select("*")
          .eq("id", params.id)
          .single();

      if (error) {

        console.error(error);

        return;
      }

      setListing(data);
    }

    fetchListing();

  }, [params.id]);

  function addToCart() {

    if (!listing) return;

    const existingCart =
      JSON.parse(
        localStorage.getItem(
          "cart"
        ) || "[]"
      );

    const alreadyExists =
      existingCart.find(
        (item: any) =>
          item.id === listing.id
      );

    if (alreadyExists) {

      alert(
        "Already in cart"
      );

      return;
    }

    existingCart.push({

      id: listing.id,

      title: listing.title,

      image: listing.image,

      price: listing.price,

      type: "physical",

      seller_id:
        listing.seller_id || null,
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

  async function reportListing() {

    if (!user || !listing) {

      alert(
        "Please login first"
      );

      return;
    }

    const reason =
      prompt(
        "Why are you reporting this listing?"
      );

    if (!reason) return;

    const { error } =
      await supabase
        .from("reports")
        .insert([
          {
            reporter_id:
              user.id,

            target_type:
              "listing",

            target_id:
              listing.id,

            reason,
          },
        ]);

    if (error) {

      console.error(error);

      alert(
        "Failed to submit report"
      );

      return;
    }

    alert(
      "Report submitted"
    );
  }

  async function messageSeller() {

    if (!user) {

      alert(
        "Please login first"
      );

      return;
    }

    if (!listing) return;

    try {

      setLoadingMessage(true);

      const {
        data: existingConversation,
      } =
        await supabase
          .from("conversations")
          .select("*")
          .eq(
            "buyer_id",
            user.id
          )
          .eq(
            "seller_id",
            listing.seller_id
          )
          .eq(
            "listing_id",
            listing.id
          )
          .single();

      if (
        existingConversation
      ) {

        router.push(
          `/messages/${existingConversation.id}`
        );

        return;
      }

      const {
        data,
        error,
      } =
        await supabase
          .from("conversations")
          .insert([
            {
              buyer_id:
                user.id,

              seller_id:
                listing.seller_id,

              listing_id:
                listing.id,
            },
          ])
          .select()
          .single();

      if (error) {

        console.error(error);

        return;
      }

      router.push(
        `/messages/${data.id}`
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoadingMessage(false);
    }
  }

  if (!listing) {

    return (
      <main className="min-h-screen bg-[#fdf9f3] flex items-center justify-center">

        <div className="text-center">

          <h1 className="text-4xl font-serif text-[#2d1e15]">
            Listing not found
          </h1>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">

        <div>

          <img
            src={
              listing.image ||
              "https://placehold.co/600x900"
            }
            alt={listing.title}
            className="w-full rounded-3xl shadow-2xl border border-orange-100"
          />
        </div>

        <div className="space-y-8">

          <div>

            <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
              Community Marketplace
            </p>

            <h1 className="text-5xl font-serif text-[#2d1e15] leading-tight">
              {listing.title}
            </h1>

            <p className="mt-4 text-xl text-[#6b4d3a]">
              by {listing.authors?.join(", ")}
            </p>
          </div>

          <div className="flex items-center gap-4">

            <span className="text-4xl font-bold text-[#c2784e]">
              ₹{listing.price}
            </span>

            <span className="px-4 py-2 rounded-full bg-[#f3ebe2] text-[#6b4d3a]">
              {listing.condition}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 pt-4">

            <button
              onClick={addToCart}
              className="px-8 py-4 bg-[#3d2b1f] text-white rounded-2xl"
            >
              Add to Cart
            </button>

            <button
              onClick={messageSeller}
              disabled={loadingMessage}
              className="px-8 py-4 border border-[#3d2b1f]/20 rounded-2xl"
            >
              {loadingMessage
                ? "Opening..."
                : "Message Seller"}
            </button>

            <button
              onClick={reportListing}
              className="px-8 py-4 bg-red-100 text-red-700 rounded-2xl"
            >
              Report Listing
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}