import mongoose from "mongoose";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import connectDB from "@/lib/mongodb";

import Restaurant from "@/models/Restaurant";
import MenuItem from "@/models/MenuItem";

import AddToCartButton from "@/components/AddToCartButton";

type RestaurantPageProps = {
  params: Promise<{ id: string }>;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

function RestaurantLoading() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center gap-3 px-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#8d8d51]/20 border-t-[#bd5728]" />

      <p className="text-sm text-[#716d65]">Loading restaurant...</p>
    </div>
  );
}

export default function RestaurantPage({ params }: RestaurantPageProps) {
  return (
    <Suspense fallback={<RestaurantLoading />}>
      <RestaurantContent params={params} />
    </Suspense>
  );
}

async function RestaurantContent({ params }: RestaurantPageProps) {
  const { id } = await params;

  // Validate restaurant ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();

  // Retrieve restaurant details
  const restaurant = await Restaurant.findById(id).lean();

  if (!restaurant) {
    notFound();
  }

  // Retrieve available menu items
  const menuItems = await MenuItem.find({
    restaurantId: restaurant._id,
    available: true,
  })
    .sort({ featured: -1, name: 1 })
    .lean();

  return (
    <>
      {/* Restaurant Details */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="relative h-64 sm:h-80 lg:h-96">
            <img
              src={restaurant.image}
              alt={restaurant.imageAlt}
              className="h-full w-full object-cover"
            />

            {restaurant.featured && (
              <span className="absolute left-5 top-5 rounded-full bg-[#d85f35] px-4 py-2 text-xs font-bold text-white">
                Featured Restaurant
              </span>
            )}
          </div>

          <div className="p-5 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#bd5728]">
                  {restaurant.category}
                </p>

                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#25251f] sm:text-4xl">
                  {restaurant.name}
                </h1>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="rounded-xl bg-[#faf4e9] px-4 py-3">
                  <p className="text-xs text-[#716d65]">Rating</p>
                  <p className="mt-1 font-bold text-[#25251f]">
                    ⭐ {restaurant.rating}
                  </p>
                </div>

                <div className="rounded-xl bg-[#faf4e9] px-4 py-3">
                  <p className="text-xs text-[#716d65]">Delivery time</p>
                  <p className="mt-1 font-bold text-[#25251f]">
                    {restaurant.deliveryTime}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Restaurant Menu */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-extrabold tracking-[0.16em] text-[#bd5728]">
            EXPLORE OUR MENU
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-[#25251f] sm:text-3xl">
            What would you like to eat?
          </h2>

          <p className="mt-2 text-sm text-[#716d65]">
            {menuItems.length} {menuItems.length === 1 ? "item" : "items"}{" "}
            available at {restaurant.name}.
          </p>
        </div>

        {menuItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <article
                key={item._id.toString()}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Menu Image */}
                <div className="relative h-52">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover"
                  />

                  {item.featured && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#d85f35] px-3 py-1.5 text-xs font-bold text-white">
                      Popular
                    </span>
                  )}
                </div>

                {/* Menu Details */}
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#bd5728]">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-[#25251f]">
                    {item.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#716d65]">
                    {item.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-extrabold text-[#8d8d51]">
                      {formatPrice(item.price)}
                    </p>

                    <span className="rounded-lg bg-[#f5eee4] px-3 py-2 text-xs font-semibold text-[#716d65]">
                      Available
                    </span>

                    <AddToCartButton
                      item={{
                        id: item._id.toString(),
                        restaurantId: restaurant._id.toString(),
                        restaurant: restaurant.name,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        imageAlt: item.imageAlt,
                      }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#dfd4c8] bg-white px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-[#25251f]">
              No menu items available
            </h3>

            <p className="mt-2 text-sm text-[#716d65]">
              This restaurant has no available menu items at the moment. Please
              check back later.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
