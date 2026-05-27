"use client";

import { supabase } from "@/lib/supabase";

import { useEffect, useState } from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import { useUser }
from "@/hooks/useUser";

import WishlistButton from "@/components/WishlistButton";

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
      <main className="min-h-screen bg-[#f7ecde] flex items-center justify-center px-4">
        <div className="rounded-3xl border border-[#d8b893]/55 bg-[#fff7ee]/70 p-8 text-center">
          <h1 className="font-serif text-3xl text-[#2d1e15] md:text-4xl">
            Listing not found
          </h1>
          <button
            onClick={() => router.push("/marketplace")}
            className="mt-4 rounded-full bg-[#3d281d] px-5 py-2 text-sm font-medium text-[#fdf4ea]"
          >
            Back to marketplace
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7ecde] px-4 py-12 md:px-8 md:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-14">

        <div className="rounded-[1.75rem] border border-[#d7b590]/60 bg-[#fff7ee]/70 p-4 shadow-[0_20px_48px_rgba(74,43,22,0.11)]">
          <img
            src={
              listing.image ||
              "https://placehold.co/600x900"
            }
            alt={listing.title}
            className="w-full rounded-[1.25rem] border border-[#e2c6a7] object-cover"
          />
        </div>

        <div className="space-y-7">

          <div>

            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#986543]">
              Community Marketplace
            </p>

            <h1 className="font-serif text-4xl leading-tight text-[#2d1e15] md:text-5xl">
              {listing.title}
            </h1>

            <p className="mt-3 text-lg text-[#6b4d3a] md:text-xl">
              by {listing.authors?.join(", ")}
            </p>
          </div>

          <div className="flex items-end justify-between rounded-3xl border border-[#d8b792]/55 bg-[#fff7ee]/70 p-5">
            <span className="text-4xl font-semibold text-[#8a5a3b] md:text-5xl">
              ₹{listing.price}
            </span>

            <span className="rounded-full border border-[#d4b18d] bg-[#fff3e4] px-3 py-1 text-sm text-[#6b4d3a]">
              {listing.condition}
            </span>
          </div>

          <div className="rounded-3xl border border-[#d8b792]/55 bg-[#fff7ee]/80 p-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9a6744]">
              Seller
            </p>
            <p className="mt-2 font-serif text-2xl text-[#2d1e15]">
              {listing.seller_name || "Anonymous Reader"}
            </p>
            {listing.seller_bio && (
              <p className="mt-2 text-sm leading-relaxed text-[#624938]">
                {listing.seller_bio}
              </p>
            )}
            {listing.notes && (
              <p className="mt-4 text-sm leading-relaxed text-[#6f5241]">
                {listing.notes}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {listing.categories?.map((category) => (
              <span
                key={category}
                className="rounded-full border border-[#d9b28b] bg-[#fff2e2] px-3 py-1 text-xs text-[#8b5d3e] md:text-sm"
              >
                {category}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={addToCart}
              className="rounded-2xl bg-[#3d2b1f] px-7 py-3 text-sm font-medium text-[#fdf4ea] transition hover:bg-[#523a2a]"
            >
              Add to Cart
            </button>

            <WishlistButton
              item={{
                id: listing.id,
                title: listing.title,
                authors: listing.authors ?? [],
                image:
                  listing.image ||
                  "https://placehold.co/300x450",
                price: listing.price,
                condition: listing.condition,
                source: "marketplace",
                productType: listing.is_ebook
                  ? "ebook"
                  : "physical",
              }}
            />

            <button
              onClick={messageSeller}
              disabled={loadingMessage}
              className="rounded-2xl border border-[#ba9168] bg-[#fff4e6] px-7 py-3 text-sm font-medium text-[#5b3c2b] transition hover:bg-[#f7e6d0]"
            >
              {loadingMessage
                ? "Opening..."
                : "Message Seller"}
            </button>

            <button
              onClick={reportListing}
              className="rounded-2xl border border-[#efc1b8] bg-[#fae7e2] px-7 py-3 text-sm font-medium text-[#9d4a3c]"
            >
              Report Listing
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}