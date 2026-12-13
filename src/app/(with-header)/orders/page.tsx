import { Suspense } from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

import User from "@/models/User";
import Order from "@/models/Order";

import connectDB from "@/lib/mongodb";

import { OrderItems } from "@/types/order";

const formatPrice = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function MyOrdersPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[60vh] flex items-center justify-center">
          <p className="text-[#716d65]">Loading your orders...</p>
        </main>
      }
    >
      <MyOrdersContent />
    </Suspense>
  );
}

async function MyOrdersContent() {
  // Verify authentication
  const cookieStore = await cookies();
  const token = cookieStore.get("quickbite_token")?.value;

  if (!token) {
    redirect("/login");
  }

  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Invalid authentication configuration.");
  }

  let userId: string | undefined;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    userId = payload.sub;
  } catch {
    redirect("/login");
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    redirect("/login");
  }

  // Connect to database and verify user
  await connectDB();

  const user = await User.findById(userId).select("_id");

  if (!user) {
    redirect("/login");
  }

  // Fetch only this user's orders
  const orders = await Order.find({ userId }).sort({ createdAt: -1 }).lean();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#25251f]">My Orders</h1>
        <p className="mt-2 text-[#716d65]">
          View your orders and track their status.
        </p>
      </div>

      {orders.length === 0 ? (
        <section className="rounded-2xl border border-[#e8e1d8] bg-white px-6 py-12 text-center">
          <ShoppingBag size={48} className="mx-auto mb-4 text-[#8d8d51]" />

          <h2 className="text-xl font-semibold text-[#25251f]">
            No orders yet
          </h2>

          <p className="mt-2 text-sm text-[#716d65]">
            You haven't placed any orders yet. Explore our restaurants and find
            something you love.
          </p>

          <Link
            href="/restaurants"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#d85f35] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#b94a26]"
          >
            Explore restaurants
            <ArrowRight size={18} />
          </Link>
        </section>
      ) : (
        <div className="space-y-5">
          <p className="text-md text-[#716d65] text-bold">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </p>

          {orders.map((order) => (
            <section
              key={order._id.toString()}
              className="rounded-2xl border border-[#e8e1d8] bg-white p-5 shadow-sm"
            >
              {/* Order header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eee8e0] pb-4">
                <div>
                  <p className="text-xs text-[#716d65]">Order number</p>

                  <p className="mt-1 font-semibold text-[#25251f]">
                    #{order._id.toString()}
                  </p>

                  <p className="mt-1 text-sm text-[#716d65]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span className="rounded-full bg-[#f0f0e5] px-3 py-1.5 text-xs font-medium text-[#6f713e]">
                  {order.status}
                </span>
              </div>

              {/* Ordered items */}
              <div className="space-y-3 py-4">
                {order.items.map((item: OrderItems, index: number) => (
                  <div
                    key={`${item.menuItemId}-${index}`}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#25251f]">{item.name}</p>

                      <p className="mt-1 text-[#716d65]">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="font-medium text-[#25251f]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order total */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8e0] pt-4">
                <div>
                  <p className="text-xs text-[#716d65]">Total amount</p>

                  <p className="mt-1 text-lg font-bold text-[#d85f35]">
                    {formatPrice(order.total)}
                  </p>
                </div>

                <Link
                  href={`/orders/confirmation?orderId=${order._id.toString()}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#d85f35] px-4 py-2.5 text-sm font-semibold text-[#d85f35] transition-colors hover:bg-[#fff1e9]"
                >
                  View details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
