import { Router } from "express";
import { authorize, protect } from "../middlewares/auth.middleware.ts";
import {
  createOrder,
  getAllOrders,
  getOrder,
  getOrders,
  updateOrderStatus,
} from "../controllers/order.controller.ts";

const OrderRouter = Router();

// Get user orders
OrderRouter.get("/", protect, getOrders);

// Get single Order
OrderRouter.get("/:id", protect, getOrder);

// Create order from cart
OrderRouter.post("/", protect, createOrder);

// Update order status (admin only)
OrderRouter.put("/:id/status", protect, authorize("admin"), updateOrderStatus);

// Get all orders (admin only)
OrderRouter.get("/admin/all", protect, authorize("admin"), getAllOrders);

export default OrderRouter;