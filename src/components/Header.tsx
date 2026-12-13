"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Utensils } from "lucide-react";

import { getCart } from "@/lib/cart";

export default function Header() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Check authentication status
  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });

        setIsLoggedIn(response.ok);
      } catch (error) {
        console.error("Authentication check failed:", error);
        setIsLoggedIn(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  useEffect(() => {
    function updateCartCount() {
      const cart = getCart();

      const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

      setCartCount(totalItems);
    }

    updateCartCount();

    window.addEventListener("cartUpdated", updateCartCount);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
    };
  }, []);

  // Sign out
  async function handleLogout() {
    try {
      setIsSigningOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setIsLoggedIn(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#eae3d9] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="QuickBite home"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#25251f] sm:text-2xl"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-[#d85f35] text-white">
            <Utensils size={19} aria-hidden="true" />
          </span>
          QuickBite<span className="text-[#d85f35]">.</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-3 sm:gap-5"
        >
          <Link
            href="/restaurants"
            className="rounded-lg px-2 py-2 text-sm font-semibold text-[#45413b] hover:text-[#b94a26] sm:px-3"
          >
            Restaurants
          </Link>
          {isLoggedIn && (
            <Link
              href="/orders"
              className="rounded-lg px-2 py-2 text-sm font-semibold text-[#45413b] hover:text-[#b94a26] sm:px-3"
            >
              My Orders
            </Link>
          )}

          {!isLoading && (
            <>
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  disabled={isSigningOut}
                  className="rounded-lg bg-[#d85f35] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#b94a26] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
                >
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg px-2 py-2 text-sm font-semibold text-[#45413b] hover:text-[#b94a26] sm:px-3"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="rounded-lg bg-[#d85f35] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#b94a26] sm:px-4"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </>
          )}

          <Link
            href="/cart"
            className="relative flex items-center justify-center size-7 text-[#37342f99] hover:bg-[#fbf8f3]"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-6 w-6" />

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
