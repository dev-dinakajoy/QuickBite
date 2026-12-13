import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Restaurant from "@/models/Restaurant";

export async function GET() {
  try {
    await connectDB();
    const restaurants = await Restaurant.find().select("-__v").lean();
    return NextResponse.json(restaurants);
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    return NextResponse.json(
      { error: "Failed to fetch restaurants" },
      { status: 500 },
    );
  }
}
