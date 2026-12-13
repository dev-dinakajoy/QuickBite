"use client";

import { useEffect, useState } from "react";

import { Hero } from "@/components/Hero";
import { RestaurantCard } from "@/components/RestaurantCard";

import { Restaurant } from "@/types/restaurant";

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await fetch("/api/restaurants");

        if (!response.ok) {
          throw new Error("Failed to fetch restaurants");
        }

        const data: Restaurant[] = await response.json();

        const featuredRestaurants = data?.filter(
          (restaurant) => restaurant.featured,
        );

        setRestaurants(featuredRestaurants);
      } catch (error) {
        setError("Unable to load restaurants. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  return (
    <>
      <Hero />

      <section
        id="restaurants"
        aria-labelledby="restaurants-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 pt-4 sm:px-6 sm:pb-20 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold tracking-[0.16em] text-[#bd5728]">
              MADE FOR YOUR CRAVINGS
            </p>

            <h2
              id="restaurants-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#8d8d51] sm:text-3xl"
            >
              Popular restaurants
            </h2>

            <p className="mt-2 text-sm text-[#716d65] sm:text-base">
              Discover places serving something delicious.
            </p>
          </div>
        </div>

        {loading ? (
          <div
            className="flex flex-col items-center justify-center gap-3 py-16"
            role="status"
            aria-live="polite"
          >
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#8d8d51]/20 border-t-[#bd5728]" />
            <p className="text-sm text-[#cfcabf]">Loading restaurants...</p>
          </div>
        ) : error ? (
          <p className="py-10 text-center text-sm text-red-500">{error}</p>
        ) : restaurants.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={String(restaurant._id)}
                restaurant={restaurant}
              />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-[#cfcabf]">
            No featured restaurants available at the moment.
          </p>
        )}
      </section>
    </>
  );
}
