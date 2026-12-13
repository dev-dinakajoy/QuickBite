import { ObjectId } from "mongoose";

export type Restaurant = {
  _id: ObjectId;
  name: string;
  category: string;
  deliveryTime: string;
  rating: number | string;
  image: string;
  imageAlt: string;
  featured: boolean;
};

export type MenuItem = {
  _id: ObjectId;
  restaurantId: ObjectId;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  available: boolean;
  featured: boolean;
};
