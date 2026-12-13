"use client";

import { useState, useCallback, useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import { addToCart, getCart } from "@/lib/cart";
import { Toast } from "@/components/Toast";
import { AddToCartButtonProps } from "@/types/cart";

export default function AddToCartButton({ item }: AddToCartButtonProps) {
  const [notice, setNotice] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [itemCount, setItemCount] = useState(0);

  const closeToast = useCallback(() => {
    setNotice(null);
  }, []);

  useEffect(() => {
    const cartItem = getCart().find((cartItem) => cartItem.id === item.id);

    setItemCount(cartItem?.quantity ?? 0);
  }, [item.id]);

  function handleAddToCart() {
    const result = addToCart({
      ...item,
      quantity: 1,
    });

    setNotice(result);

    if (result.success) {
      const cartItem = getCart().find((cartItem) => cartItem.id === item.id);

      setItemCount(cartItem?.quantity ?? 0);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleAddToCart}
        aria-label={`Shopping cart with ${itemCount} items`}
        className="relative inline-flex cursor-pointer items-center justify-center rounded-full p-2 text-[#514b43] transition hover:bg-[#f5e7d6] focus:outline-none"
      >
        <ShoppingCart size={24} strokeWidth={2} />

        {itemCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d85f35] px-1 text-[11px] font-bold text-white ring-2 ring-white">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </button>

      <Toast notice={notice} onClose={closeToast} />
    </div>
  );
}
