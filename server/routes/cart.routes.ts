import { Router } from "express";
import { protect } from "../middlewares/auth.middleware.ts";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../controllers/cart.controller.ts";

const cartRouter = Router();

// GET user cart
cartRouter.get("/", protect, getCart);

// Add item to cart
cartRouter.post("/add", protect, addToCart);

// update cart item quantity
cartRouter.put("/item/:productId", protect, updateCartItem);

// remove item from cart
cartRouter.delete("/item/:productId", protect, removeCartItem);

// clear cart
cartRouter.delete("/", protect, clearCart);

export default cartRouter;
