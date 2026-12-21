import { Router } from "express";
import { protect } from "../middlewares/auth.middleware.ts";
import { addAddress, deleteAddress, getAddesses, updateAddress } from "../controllers/address.controller.ts";


const AddressRouter=Router()

AddressRouter.get('/',protect,getAddesses)
AddressRouter.post('/',protect,addAddress)
AddressRouter.put('/:id',protect,updateAddress)
AddressRouter.delete("/:id", protect, deleteAddress)

export default AddressRouter