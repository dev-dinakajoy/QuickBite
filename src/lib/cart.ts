import { CartItem } from "@/types/cart";

export const CART_STORAGE_KEY = "quickbite_cart";
export const MAX_ITEM_QUANTITY = 99;

export function getCart(): CartItem[] {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    return storedCart ? JSON.parse(storedCart) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));

  window.dispatchEvent(new Event("cartUpdated"));
}

export function addToCart(item: CartItem) {
  const cart = getCart();

  // Enforce one restaurant per cart.
  if (cart.length > 0 && cart[0].restaurantId !== item.restaurantId) {
    return {
      success: false,
      message: `Your cart contains items from ${cart[0].restaurant}. Remove them before adding items from another restaurant.`,
    };
  }

  const existingItem = cart.find((cartItem) => cartItem.id === item.id);

  if (existingItem) {
    if (existingItem.quantity >= MAX_ITEM_QUANTITY) {
      return {
        success: false,
        message: "Maximum quantity of 99 reached.",
      };
    }

    existingItem.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  saveCart(cart);

  return {
    success: true,
    message: `${item.name} added to your cart.`,
  };
}
