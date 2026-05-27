"use client";

import { useEffect, useState } from "react";

import {
  addToWishlist,
  isInWishlist,
  removeFromWishlist,
  type WishlistItem,
} from "@/lib/wishlist";

interface WishlistButtonProps {
  item: WishlistItem;
  className?: string;
}

export default function WishlistButton({
  item,
  className = "",
}: WishlistButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isInWishlist(item.id));
  }, [item.id]);

  function toggleWishlist() {
    if (saved) {
      removeFromWishlist(item.id);
      setSaved(false);
      return;
    }

    addToWishlist(item);
    setSaved(true);
  }

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      className={
        className ||
        "rounded-2xl border border-[#ba9168] bg-[#fff4e6] px-4 py-2.5 text-sm font-medium text-[#5b3c2b] transition hover:bg-[#f7e6d0]"
      }
    >
      {saved ? "Saved" : "Add to Wishlist"}
    </button>
  );
}
