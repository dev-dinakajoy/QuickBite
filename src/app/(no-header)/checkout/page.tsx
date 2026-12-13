"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Utensils } from "lucide-react";

import Footer from "@/components/Footer";

import { getCart, saveCart } from "@/lib/cart";

import { CartItem } from "@/types/cart";

const DELIVERY_FEE = 1500;

const formatPrice = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    async function initializeCheckout() {
      try {
        const authResponse = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!authResponse.ok) {
          router.replace("/login");
          return;
        }

        const cart = getCart();

        if (cart.length === 0) {
          router.replace("/cart");
          return;
        }

        setItems(cart);
      } catch {
        setError("Unable to load checkout. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    initializeCheckout();
  }, [router]);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  const total = subtotal + DELIVERY_FEE;

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.fullName.trim() || !form.phone.trim()) {
      setError("Please provide your name and phone number.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: {
            name: form.fullName.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
          },
          items: items.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place your order.");
      }

      // Clear the cart only after successful order creation.
      saveCart([]);

      router.push(
        `/orders/confirmation?orderId=${encodeURIComponent(data.orderId)}`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbf8f3]">
        <p className="text-sm text-[#716d65]">Loading checkout...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf8f3] text-[#25251f]">
      <header className="border-b border-[#eae3d9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-extrabold"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-[#d85f35] text-white">
              <Utensils size={19} />
            </span>
            QuickBite<span className="text-[#d85f35]">.</span>
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#625d56] hover:text-[#b94a26]"
          >
            <ArrowLeft size={16} />
            Back to cart
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <p className="text-xs font-extrabold tracking-[0.16em] text-[#bd5728]">
          ALMOST THERE
        </p>

        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Checkout
        </h1>

        <p className="mt-3 text-sm text-[#716d65]">
          Provide your delivery details and review your order.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-[#e9c6b7] bg-[#fff1eb] px-4 py-3 text-sm text-[#8f3b20]"
          >
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]"
        >
          <section className="space-y-6">
            <div className="rounded-3xl border border-[#eae3d9] bg-white p-5 sm:p-7">
              <h2 className="text-lg font-bold">Delivery information</h2>

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Full name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#e4dbcf] px-4 py-3 text-sm outline-none focus:border-[#d85f35]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Phone number *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    className="w-full rounded-xl border border-[#e4dbcf] px-4 py-3 text-sm outline-none focus:border-[#d85f35]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Delivery address
                    <span className="ml-2 font-normal text-[#8a847c]">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter your delivery address"
                    className="w-full resize-none rounded-xl border border-[#e4dbcf] px-4 py-3 text-sm outline-none focus:border-[#d85f35]"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#eae3d9] bg-white p-5 sm:p-7">
              <h2 className="text-lg font-bold">Payment</h2>
              <div className="mt-4 rounded-xl bg-[#fbf8f3] p-4">
                <p className="text-sm font-semibold">Demo payment</p>
                <p className="mt-1 text-xs leading-5 text-[#716d65]">
                  This is a demo order. No real payment will be collected.
                </p>
              </div>
            </div>
          </section>

          <aside className="rounded-3xl border border-[#eae3d9] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold">Order summary</h2>

            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div key={item.id.toString()} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-14 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-[#716d65]">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-4 border-t border-[#eee8df] pt-5 text-sm">
              <div className="flex justify-between gap-4 text-[#716d65]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#25251f]">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-[#716d65]">
                <span>Delivery fee</span>
                <span className="font-semibold text-[#25251f]">
                  {formatPrice(DELIVERY_FEE)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-[#eee8df] pt-4 text-base font-extrabold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="mt-6 w-full rounded-xl bg-[#d85f35] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#b94a26] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Placing order..." : "Place order"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-[#8a847c]">
              By placing your order, you confirm that your order details are
              correct.
            </p>
          </aside>
        </form>
      </section>

      <Footer />
    </main>
  );
}
