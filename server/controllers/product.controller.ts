import type { Request, Response } from "express";
import Product from "../models/Product.model.ts";
import cloudinary from "../config/cloudinary.ts";

// Get All Products
// GET /api/products
export const getProducts = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const query: any = {
      isActive: true,
    };
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single product
// Get api/products/:id
export const getProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(500).json({
        success: false,
        message: "Product Not Found",
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create producr
// Post /api/products
export const createProduct = async (req: Request, res: Response) => {
  try {
    let images = [];
    // Handle File uploads
    if (req.files && (req.files as any).length > 0) {
      const uploadPromises = (req.files as any).map((file: any) => {
        return new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: "ecomm-app/products",
            },
            (error: any, result: any) => {
              if (error) reject(error);
              else resolve(result!.secure_url);
            },
          );
          uploadStream.end(file.buffer);
        });
      });
    }
    let sizes = req.body.sizes || [];
    if (typeof sizes === "string") {
      try {
        sizes = JSON.parse(sizes);
      } catch (error) {
        sizes = sizes
          .split(",")
          .map((s: string) => s.trim())
          .filter((s: string) => s !== "");
      }
    }
    if (!Array.isArray(sizes)) {
      sizes = [sizes];
    }
    const productData = {
      ...req.body,
      images: images,
      sizes,
    };
    if (images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload atleast one image for the product",
      });
    }
    const product = await Product.create(productData);
    res.status(201).json({
      success:true,
      data:product
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
