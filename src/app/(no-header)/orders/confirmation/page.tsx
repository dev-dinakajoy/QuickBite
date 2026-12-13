import { Suspense } from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import Link from "next/link";
import { CheckCircle2, PackageCheck } from "lucide-react";

import User from "@/models/User";
import Order from "@/models/Order";

import connectDB from "@/lib/mongodb";

import { OrderItems } from "@/types/order";

const formatPrice = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

type ConfirmationPageProps = {
  searchParams: Promise<{ orderId?: string | string[] }>;
};

export default function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[60vh] flex items-center justify-center">
          <p className="text-[#716d65]">Loading order confirmation...</p>
        </main>
      }
    >
      <ConfirmationContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ConfirmationContent({ searchParams }: ConfirmationPageProps) {
  const { orderId } = await searchParams;

  // Validate order ID
  if (
    typeof orderId !== "string" ||
    !mongoose.Types.ObjectId.isValid(orderId)
  ) {
    notFound();
  }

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

  let userId: string;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    if (!payload.sub || !mongoose.Types.ObjectId.isValid(payload.sub)) {
      redirect("/login");
    }

    userId = payload.sub;
  } catch {
    redirect("/login");
  }

  // Connect to database
  await connectDB();

  // Confirm that the user still exists
  const user = await User.findById(userId).select("_id");

  if (!user) {
    redirect("/login");
  }

  // Fetch only this user's order
  const order = await Order.findOne({
    _id: orderId,
    userId,
  }).lean();

  // Do not reveal orders belonging to other users
  if (!order) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fbf8f3] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Success message */}
        <section className="mb-8 text-center">
          <CheckCircle2 size={64} className="mx-auto mb-4 text-[#8d8d51]" />

          <h1 className="text-3xl font-bold text-[#25251f]">
            Order placed successfully!
          </h1>

          <p className="mt-2 text-[#716d65]">
            Thank you for ordering with QuickBite. Your order has been received.
          </p>
        </section>

        {/* Order details */}
        <section className="rounded-2xl border border-[#e8e1d8] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee8e0] pb-5">
            <div>
              <p className="text-sm text-[#716d65]">Order number</p>
              <p className="mt-1 font-semibold text-[#25251f]">
                #{order._id.toString()}
              </p>
            </div>

            <span className="rounded-full bg-[#f0f0e5] px-4 py-2 text-sm font-medium text-[#6f713e]">
              {order.status}
            </span>
          </div>

          <div className="space-y-3 border-b border-[#eee8e0] py-5">
            <div className="flex items-center gap-2 font-semibold text-[#25251f]">
              <PackageCheck size={20} />
              Order items
            </div>

            {order.items.map((item: OrderItems, index: number) => (
              <div
                key={`${item.menuItemId}-${index}`}
                className="flex justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#25251f]">{item.name}</p>
                  <p className="mt-1 text-[#716d65]">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>

                <p className="font-medium text-[#25251f]">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Customer details */}
          <div className="space-y-2 border-b border-[#eee8e0] py-5">
            <h2 className="font-semibold text-[#25251f]">
              Delivery information
            </h2>

            <p className="text-sm text-[#716d65]">{order.customer.name}</p>

            <p className="text-sm text-[#716d65]">{order.customer.phone}</p>

            {order.customer.address && (
              <p className="text-sm text-[#716d65]">{order.customer.address}</p>
            )}
          </div>

          {/* Payment summary */}
          <div className="space-y-3 pt-5">
            <div className="flex justify-between text-sm">
              <span className="text-[#716d65]">Subtotal</span>
              <span className="font-medium text-[#25251f]">
                {formatPrice(order.subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-[#716d65]">Delivery fee</span>
              <span className="font-medium text-[#25251f]">
                {formatPrice(order.deliveryFee)}
              </span>
            </div>

            <div className="flex justify-between border-t border-[#eee8e0] pt-4">
              <span className="font-semibold text-[#25251f]">Total</span>
              <span className="text-xl font-bold text-[#d85f35]">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/restaurants"
            className="rounded-lg bg-[#d85f35] px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-[#b94a26]"
          >
            Continue shopping
          </Link>

          <Link
            href="/orders"
            className="rounded-lg border border-[#d85f35] px-6 py-3 text-center font-semibold text-[#d85f35] transition-colors hover:bg-[#fff1e9]"
          >
            View my orders
          </Link>
        </div>

        <p className="mt-6 text-center text-sm text-[#716d65]">
          Payment is simulated for this demo. No actual payment was made.
        </p>
      </div>
    </main>
  );
}
