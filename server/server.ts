import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import connectDB from "./config/db.ts";
import { clerkMiddleware } from "@clerk/express";
import makeAdmin from "./scripts/makeAdmin.ts";
import ProductRouter from "./routes/product.routes.ts";
import cartRouter from "./routes/cart.routes.ts";
import OrderRouter from "./routes/order.routes.ts";
import AddressRouter from "./routes/address.route.ts";
import AdminRouter from "./routes/admin.routes.ts";
import { clerkWebhook } from "./controllers/webhooks.ts";
import { seedProducts } from "./scripts/seedProducts.ts";
import wishlistRouter from "./routes/wishlist.routes.ts";
const app = express();

// Connect To MongoDB
await connectDB();

app.post("/api/clerk", express.raw({ type: "application/json" }), clerkWebhook);

app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

const port = process.env.PORT || 3000;

app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Server is Live",
  });
});
app.use("/api/products", ProductRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", OrderRouter);
app.use("/api/addresses", AddressRouter);
app.use("/api/admin", AdminRouter);
app.use("/api/wishlist",wishlistRouter)

await makeAdmin();

// Seed dummy products if no products are present
await seedProducts(process.env.MONGODB_URI as string);
app.listen(port, () => {
  console.log("App is Running");
});
