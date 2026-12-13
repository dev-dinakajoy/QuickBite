import { ObjectId } from "mongoose";

export type OrderItems = {
  menuItemId: ObjectId;
  name: string;
  price: number;
  quantity: number;
  image: string;
  imageAlt?: string;
};
