import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../controllers/wishlist.controller.ts";
import { protect } from "../middlewares/auth.middleware.ts";

const wishlistRouter = Router();

wishlistRouter.get("/", protect, getWishlist);
wishlistRouter.post("/add", protect, addToWishlist);
wishlistRouter.delete("/:productId", protect, removeFromWishlist);

export default wishlistRouter;
