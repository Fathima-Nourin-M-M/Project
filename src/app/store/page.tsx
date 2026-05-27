"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { supabase } from "@/lib/supabase";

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

export default function StorePage() {

  const [products, setProducts] =
    useState<Product[]>([]);

  useEffect(() => {

    async function fetchProducts() {

      const { data, error } =
        await supabase
          .from("products")
          .select("*")
          .order(
            "created_at",
            { ascending: false }
          );

      if (error) {

        console.error(error);

        return;
      }

      setProducts(data || []);
    }

    fetchProducts();

  }, []);

  function addToCart(
    e: React.MouseEvent,
    product: Product
  ) {

    e.preventDefault();

    e.stopPropagation();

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

      /*
        PLATFORM PRODUCTS
        HAVE NO SELLER
      */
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

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        {/* HERO */}
        <div className="mb-14">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Official Store
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Literary Storefront
          </h1>

          <p className="mt-5 text-xl text-slate-600 max-w-3xl leading-relaxed">
            Discover official editions,
            premium ebooks,
            curated collections,
            and featured literary releases.
          </p>
        </div>

        {/* PRODUCTS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {products.map((product) => (

            <Link
              href={`/store/${product.id}`}
              key={product.id}
              className="bg-white rounded-3xl shadow-lg border border-orange-100 overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition"
            >

              <img
                src={
                  product.cover_image ||
                  "https://placehold.co/300x450"
                }
                alt={product.title}
                className="w-full aspect-[3/4] object-cover"
              />

              <div className="p-5 space-y-4">

                {/* TYPE */}
                <div className="flex items-center gap-2 flex-wrap">

                  <span className="px-2 py-1 bg-[#3d2b1f] text-white rounded-full text-xs">
                    {product.product_type}
                  </span>

                  {product.featured && (

                    <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs">
                      Featured
                    </span>
                  )}
                </div>

                {/* TITLE */}
                <div>

                  <h2 className="font-serif text-2xl text-[#2d1e15]">
                    {product.title}
                  </h2>

                  <p className="text-sm text-slate-600 mt-2">
                    {product.authors?.join(", ")}
                  </p>
                </div>

                {/* DESCRIPTION */}
                <p className="text-sm text-slate-500 line-clamp-3">
                  {product.description}
                </p>

                {/* PRICE */}
                <div className="flex items-center justify-between">

                  <span className="text-[#c2784e] text-xl font-bold">
                    ₹{product.price}
                  </span>

                  <span className="text-xs text-slate-500">
                    {product.inventory} left
                  </span>
                </div>

                {/* TAGS */}
                <div className="flex flex-wrap gap-2">

                  {product.tags?.slice(0, 3).map(
                    (tag) => (

                      <span
                        key={tag}
                        className="px-2 py-1 bg-orange-100 text-[#a35e36] rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>

                {/* ACTIONS */}
                <div className="pt-3">

                  <button
                    onClick={(e) =>
                      addToCart(
                        e,
                        product
                      )
                    }
                    className="w-full py-3 bg-[#3d2b1f] text-white rounded-2xl hover:bg-[#523a2a] transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}