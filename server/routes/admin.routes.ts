import { Router } from "express";
import { authorize, protect } from "../middlewares/auth.middleware.ts";
import { getDashboardStats } from "../controllers/admin.controller.ts";



const AdminRouter= Router()

// Get dashboard stats
AdminRouter.get('/stats',protect,authorize('admin'),getDashboardStats)

export default AdminRouter