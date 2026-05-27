"use client";

import WishlistButton from "@/components/WishlistButton";
import type { Book } from "@/types/books";

interface BookDetailActionsProps {
  book: {
    id: string;
    title: string;
    authors: string[];
    coverUrl: string | null;
    isEbook: boolean;
    retailPrice?: { amount: number; currency: string } | null;
    listPrice?: { amount: number; currency: string } | null;
  };
}

function formatPrice(book: BookDetailActionsProps["book"]): string | undefined {
  const amount =
    book.retailPrice?.amount ??
    book.listPrice?.amount;

  if (amount == null) {
    return undefined;
  }

  const currency =
    book.retailPrice?.currency ??
    book.listPrice?.currency ??
    "USD";

  return `${currency} ${amount}`;
}

export default function BookDetailActions({
  book,
}: BookDetailActionsProps) {
  function addToCart() {
    const existingCart = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    const alreadyExists = existingCart.find(
      (item: { id: string }) => item.id === book.id
    );

    if (alreadyExists) {
      alert("Already in cart");
      return;
    }

    existingCart.push({
      id: book.id,
      title: book.title,
      image:
        book.coverUrl ||
        "https://placehold.co/300x450",
      price: formatPrice(book) ?? "0",
      type: book.isEbook ? "ebook" : "physical",
      seller_id: null,
    });

    localStorage.setItem(
      "cart",
      JSON.stringify(existingCart)
    );

    alert("Added to cart!");
  }

  return (
    <div className="flex flex-wrap gap-3 pt-2">
      <button
        type="button"
        onClick={addToCart}
        className="rounded-2xl bg-[#3d281d] px-7 py-3 text-sm font-medium text-[#fdf4ea] transition hover:bg-[#523a2a]"
      >
        Add to Cart
      </button>

      <WishlistButton
        item={{
          id: book.id,
          title: book.title,
          authors: book.authors,
          image:
            book.coverUrl ||
            "https://placehold.co/300x450",
          price: formatPrice(book),
          source: "google",
          productType: book.isEbook ? "ebook" : "physical",
        }}
      />
    </div>
  );
}
