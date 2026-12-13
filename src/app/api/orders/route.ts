import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import MenuItem from "@/models/MenuItem";
import Order from "@/models/Order";

const DELIVERY_FEE = 1500;

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const token = request.cookies.get("quickbite_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 },
      );
    }

    const secret = process.env.AUTH_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error("Invalid authentication configuration.");
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    const userId = payload.sub;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: "Invalid authentication token." },
        { status: 401 },
      );
    }

    // Connect to database and verify user
    await connectDB();

    const user = await User.findById(userId).select("_id");

    if (!user) {
      return NextResponse.json(
        { message: "User not found. Please log in again." },
        { status: 401 },
      );
    }

    // Read and validate request body
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 },
      );
    }

    const { customer, items } = body;

    if (
      !customer ||
      typeof customer.name !== "string" ||
      !customer.name.trim() ||
      typeof customer.phone !== "string" ||
      !customer.phone.trim()
    ) {
      return NextResponse.json(
        { message: "Customer name and phone are required." },
        { status: 400 },
      );
    }

    if (
      customer.name.trim().length > 100 ||
      customer.phone.trim().length > 30 ||
      (customer.address &&
        (typeof customer.address !== "string" ||
          customer.address.trim().length > 300))
    ) {
      return NextResponse.json(
        { message: "Customer information is invalid." },
        { status: 400 },
      );
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return NextResponse.json(
        { message: "Your cart is empty or invalid." },
        { status: 400 },
      );
    }

    // Validate item IDs and quantities
    const seenIds = new Set<string>();

    for (const item of items) {
      if (
        !item ||
        typeof item.menuItemId !== "string" ||
        !mongoose.Types.ObjectId.isValid(item.menuItemId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99
      ) {
        return NextResponse.json(
          { message: "One or more cart items are invalid." },
          { status: 400 },
        );
      }

      if (seenIds.has(item.menuItemId)) {
        return NextResponse.json(
          { message: "Duplicate cart items are not allowed." },
          { status: 400 },
        );
      }

      seenIds.add(item.menuItemId);
    }

    // Fetch actual menu items and prices from MongoDB
    const menuItems = await MenuItem.find({
      _id: {
        $in: items.map((item: { menuItemId: string }) => item.menuItemId),
      },
      available: true,
    })
      .select("_id restaurantId name price image")
      .lean();

    if (menuItems.length !== items.length) {
      return NextResponse.json(
        {
          message:
            "One or more items are unavailable. Please update your cart.",
        },
        { status: 400 },
      );
    }

    // Ensure all items belong to the same restaurant
    const restaurantId = menuItems[0].restaurantId.toString();

    const hasDifferentRestaurant = menuItems.some(
      (item) => item.restaurantId.toString() !== restaurantId,
    );

    if (hasDifferentRestaurant) {
      return NextResponse.json(
        { message: "You can only order from one restaurant at a time." },
        { status: 400 },
      );
    }

    // Build order items using database values
    const menuItemMap = new Map(
      menuItems.map((item) => [item._id.toString(), item]),
    );

    const orderItems = items.map(
      (cartItem: { menuItemId: string; quantity: number }) => {
        const menuItem = menuItemMap.get(cartItem.menuItemId)!;

        return {
          menuItemId: menuItem._id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: cartItem.quantity,
          image: menuItem.image,
        };
      },
    );

    // Calculate totals on the server
    const subtotal = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    const total = subtotal + DELIVERY_FEE;

    // Create order
    const order = await Order.create({
      userId: user._id,
      restaurantId: menuItems[0].restaurantId,
      items: orderItems,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address?.trim() || "",
      },
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total,
      status: "Placed",
      paymentMethod: "Demo",
      paymentStatus: "Not Required",
    });

    return NextResponse.json(
      {
        message: "Order placed successfully.",
        orderId: order._id.toString(),
      },
      { status: 201 },
    );
  } catch (error) {
    // Handle invalid or expired JWT
    if (
      error instanceof Error &&
      [
        "JWTExpired",
        "JWTInvalid",
        "JWSInvalid",
        "JWSSignatureVerificationFailed",
      ].includes(error.name)
    ) {
      const response = NextResponse.json(
        { message: "Session expired or invalid. Please log in again." },
        { status: 401 },
      );

      response.cookies.set("quickbite_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    console.error("Order creation error:", error);

    return NextResponse.json(
      { message: "Something went wrong while placing your order." },
      { status: 500 },
    );
  }
}
