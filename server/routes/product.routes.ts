import { Router } from 'express';
import { createProduct, getProduct, getProducts } from '../controllers/product.controller.ts';
import upload from '../middlewares/upload.middleware.ts';
import { authorize, protect } from '../middlewares/auth.middleware.ts';

const ProductRouter=Router()

// GET all Products
ProductRouter.get('/',getProducts)

// GET single Product
ProductRouter.get('/:id',getProduct)

// POST Create Product(Admin only)
ProductRouter.post('/',upload.array("images",5),protect,authorize('admin'),createProduct)

