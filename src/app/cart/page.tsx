"use client";

import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

interface CartItem {

  id: string;

  title: string;

  image: string;

  price: string;

  type: string;

  seller_id?: string | null;
}

export default function CartPage() {

  const { user } = useUser();

  const [cart, setCart] =
    useState<CartItem[]>([]);

  useEffect(() => {

    const storedCart =
      JSON.parse(
        localStorage.getItem(
          "cart"
        ) || "[]"
      );

    setCart(storedCart);

  }, []);

  function removeItem(id: string) {

    const updatedCart =
      cart.filter(
        (item) =>
          item.id !== id
      );

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(
        updatedCart
      )
    );
  }

  async function handleCheckout() {

    if (!user) {

      alert(
        "Please login first"
      );

      return;
    }

    try {

      for (const item of cart) {

        /* PURCHASES */
        await supabase
          .from("purchases")
          .insert([
            {
              user_id:
                user.id,

              product_id:
                item.id,

              title:
                item.title,

              cover_image:
                item.image,

              amount:
                item.price,

              product_type:
                item.type,
            },
          ]);

        /* PURCHASE NOTIFICATION */
        await supabase
          .from("notifications")
          .insert([
            {
              user_id:
                user.id,

              type:
                "purchase",

              content:
                `You purchased ${item.title}`,
            },
          ]);

        /* ORDERS */
        await supabase
          .from("orders")
          .insert([
            {
              user_id:
                user.id,

              seller_id:
                item.seller_id || null,

              product_id:
                item.id,

              title:
                item.title,

              cover_image:
                item.image,

              amount:
                item.price,

              product_type:
                item.type,

              order_status:
                "processing",
            },
          ]);

        /* EBOOK LIBRARY ACCESS */
        if (
          item.type === "ebook"
        ) {

          await supabase
            .from("library")
            .insert([
              {
                user_id:
                  user.id,

                book_id:
                  item.id,

                title:
                  item.title,

                cover_image:
                  item.image,

                source:
                  "purchase",
              },
            ]);
        }
      }

      localStorage.removeItem(
        "cart"
      );

      setCart([]);

      alert(
        "Purchase successful!"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Checkout failed"
      );
    }
  }

  const total =
    cart.reduce(
      (sum, item) =>
        sum +
        Number(item.price),
      0
    );

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-6xl mx-auto">

        {/* HERO */}
        <div className="mb-14">

          <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
            Commerce
          </p>

          <h1 className="text-6xl font-serif text-[#2d1e15]">
            Your Cart
          </h1>
        </div>

        {cart.length === 0 ? (

          <div className="bg-white rounded-3xl border border-orange-100 p-12 text-center">

            <h2 className="text-3xl font-serif text-[#2d1e15]">
              Your cart is empty
            </h2>
          </div>

        ) : (

          <div className="grid lg:grid-cols-[1fr_350px] gap-10">

            {/* ITEMS */}
            <div className="space-y-6">

              {cart.map((item) => (

                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-orange-100 p-6 flex gap-6"
                >

                  <img
                    src={
                      item.image ||
                      "https://placehold.co/150x220"
                    }
                    alt={item.title}
                    className="w-28 rounded-2xl object-cover"
                  />

                  <div className="flex-1 flex flex-col justify-between">

                    <div>

                      <h2 className="text-2xl font-serif text-[#2d1e15]">
                        {item.title}
                      </h2>

                      <p className="mt-2 text-slate-600 capitalize">
                        {item.type}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">

                      <p className="text-2xl font-bold text-[#c2784e]">
                        ₹{item.price}
                      </p>

                      <button
                        onClick={() =>
                          removeItem(
                            item.id
                          )
                        }
                        className="px-4 py-2 bg-red-100 text-red-700 rounded-xl"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* SUMMARY */}
            <div className="bg-white rounded-3xl border border-orange-100 p-8 h-fit sticky top-28">

              <h2 className="text-3xl font-serif text-[#2d1e15] mb-8">
                Summary
              </h2>

              <div className="flex items-center justify-between mb-6">

                <span className="text-slate-600">
                  Total
                </span>

                <span className="text-3xl font-bold text-[#2d1e15]">
                  ₹{total}
                </span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-4 bg-[#3d2b1f] text-white rounded-2xl text-lg hover:bg-[#523a2a] transition"
              >
                Complete Purchase
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}