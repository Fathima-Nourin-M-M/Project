"use client";

import { useEffect, useState }
from "react";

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

  createdAt: string;
}

export default function WishlistPage() {

  const [wishlist,
  setWishlist] =
    useState<Listing[]>([]);

  useEffect(() => {

    const storedWishlist =
      JSON.parse(
        localStorage.getItem(
          "wishlist"
        ) || "[]"
      );

    setWishlist(
      storedWishlist
    );

  }, []);

  function removeFromWishlist(
    id: string
  ) {

    const updated =
      wishlist.filter(
        (item) =>
          item.id !== id
      );

    setWishlist(updated);

    localStorage.setItem(
      "wishlist",
      JSON.stringify(updated)
    );
  }

  function addToCart(
    listing: Listing
  ) {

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

      title:
        listing.title,

      image:
        listing.image,

      price:
        listing.price,

      type:
        "physical",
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

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        <div className="mb-12">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Personal Library
          </p>

          <h1 className="text-5xl font-serif text-[#2d1e15]">
            Your Wishlist
          </h1>
        </div>

        {wishlist.length === 0 ? (

          <div className="text-slate-500 text-lg">
            Your wishlist is empty.
          </div>

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {wishlist.map(
              (listing) => (

                <div
                  key={listing.id}
                  className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden"
                >

                  <Link
                    href={`/marketplace/${listing.id}`}
                    className="block hover:opacity-95 transition"
                  >

                    <img
                      src={
                        listing.image ||
                        "https://placehold.co/300x450"
                      }
                      alt={listing.title}
                      className="w-full aspect-[3/4] object-cover"
                    />

                  </Link>

                  <div className="p-5 space-y-4">

                    <div>

                      <h2 className="font-serif text-xl text-[#2d1e15]">
                        {listing.title}
                      </h2>

                      <p className="text-sm text-slate-600 mt-2">
                        {listing.authors?.join(", ")}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">

                      <span className="text-[#c2784e] font-semibold">
                        ₹{listing.price}
                      </span>

                      <span className="text-xs px-2 py-1 bg-[#f3ebe2] rounded-full text-[#6b4d3a]">

                        {listing.condition}

                      </span>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex flex-col gap-3 pt-2">

                      <button
                        onClick={() =>
                          addToCart(
                            listing
                          )
                        }
                        className="w-full py-3 bg-[#3d2b1f] text-white rounded-2xl"
                      >
                        Add to Cart
                      </button>

                      <button
                        onClick={() =>
                          removeFromWishlist(
                            listing.id
                          )
                        }
                        className="w-full py-3 bg-red-100 text-red-700 rounded-2xl"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}