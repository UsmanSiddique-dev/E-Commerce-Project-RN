import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  UpdateProduct,
} from "../controllers/product.controller.ts";
import upload from "../middlewares/upload.middleware.ts";
import { authorize, protect } from "../middlewares/auth.middleware.ts";

const ProductRouter = Router();

// GET all Products
ProductRouter.get("/", getProducts);

// GET single Product
ProductRouter.get("/:id", getProduct);

// POST Create Product(Admin only)
ProductRouter.post(
  "/",
  upload.array("images", 5),
  protect,
  authorize("admin"),
  createProduct,
);

// PUT Update Product(Admin only)
ProductRouter.put(
  "/:id",
  upload.array("images", 5),
  protect,
  authorize("admin"),
  UpdateProduct,
);

// DELETE Delete Product(Admin only)
ProductRouter.delete(
  "/:id",
  upload.array("images", 5),
  protect,
  authorize("admin"),
  deleteProduct,
);

export default ProductRouter
