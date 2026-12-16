import type { Request, Response } from "express";
import User from "../models/User.model.ts";
import Product from "../models/Product.model.ts";
import Order from "../models/Order.model.ts";

// Get Dashboard Stats
// GET /api/admin/stats
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const validOrders = await Order.find({ orderStatus: { $ne: "cancelled" } });
    const totalRevenue = validOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0,
    );
    const recentOrders = await Order.find()
      .sort("-createdAt")
      .limit(5)
      .populate("user", "name email");

    res.json({
      success: true,
      data: {
        totalOrders,
        totalUsers,
        totalProducts,
        recentOrders,
        totalRevenue,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
