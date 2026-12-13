import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    // Get authentication cookie
    const token = request.cookies.get("quickbite_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 },
      );
    }

    // Verify JWT
    const secret = process.env.AUTH_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error("Invalid authentication configuration.");
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    // Get authenticated user's ID
    const userId = payload.sub;

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid authentication token." },
        { status: 401 },
      );
    }

    // Connect to database
    await connectDB();

    // Find user
    const user = await User.findById(userId).select("_id name email");

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 401 });
    }

    return NextResponse.json(
      {
        message: "User authenticated successfully.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    // Invalid or expired JWT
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

    console.error("Authentication error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
