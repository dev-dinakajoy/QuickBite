import { ObjectId } from "mongoose";

export type CartItem = {
  id: ObjectId;
  restaurantId: ObjectId;
  restaurant: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  imageAlt: string;
};

export type AddToCartButtonProps = {
  item: {
    id: ObjectId;
    restaurantId: ObjectId;
    restaurant: string;
    name: string;
    price: number;
    image: string;
    imageAlt: string;
  };
};
