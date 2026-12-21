import type { Request, Response } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.model.ts";
import Wishlist from "../models/Wishlist.model.ts";

const getProducts = async (userId: mongoose.Types.ObjectId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate("products");
  return wishlist?.products.filter(Boolean) ?? [];
};

export const getWishlist = async (req: Request, res: Response) => {
  try {
    const products = await getProducts(req.user._id);
    return res.json({
      success: true,
      data: products,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Unable to load wishlist",
    });
  }
};

export const addToWishlist = async (req: Request, res: Response) => {
  try {
    const { productId } = req.body;
    if (typeof productId !== "string" || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "A valid productId is required",
      });
    }

    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product Not Found",
      });
    }

    await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: { user: req.user._id },
        $addToSet: { products: productId },
      },
      { new: true, upsert: true },
    );

    const products = await getProducts(req.user._id);
    return res.json({
      success: true,
      data: products,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Unable to update wishlist",
    });
  }
};

export const removeFromWishlist = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "A valid productId is required",
      });
    }

    await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } },
    );

    const products = await getProducts(req.user._id);
    return res.json({
      success: true,
      data: products,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Unable to update wishlist",
    });
  }
};
