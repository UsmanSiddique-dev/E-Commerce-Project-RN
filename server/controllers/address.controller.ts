import type { Request, Response } from "express";
import Address from "../models/Address.model.ts";

// Get user addresses
// GET /api/addresses
export const getAddesses = async (req: Request, res: Response) => {
  try {
    const addresses = await Address.find({
      user: req.user._id,
    }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.json({
      success: true,
      data: addresses,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add new address
// GET /api/addresses
export const addAddress = async (req: Request, res: Response) => {
  try {
    const { type, street, city, state, zipCode, country, isDefault } = req.body;
    if (isDefault) {
      await Address.updateMany(
        {
          user: req.user._id,
        },
        { isDefault: false },
      );
    }
    const newAddress = await Address.create({
      user: req.user._id,
      type,
      street,
      city,
      state,
      zipCode,
      country,
      isDefault: isDefault || false,
    });
    res.status(201).json({
      success: true,
      data: newAddress,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update  address
// PUT /api/addresses/:id
export const updateAddress = async (req: Request, res: Response) => {
  try {
    const { type, street, city, state, zipCode, country, isDefault } = req.body;
    let addressItem = await Address.findById(req.params.id);
    if (!addressItem) {
      return res.status(404).json({
        success: false,
        message: "Address Not Found",
      });
    }
    // Ensure user ows address
    if (addressItem.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }

    if (isDefault) {
      await Address.updateMany(
        {
          user: req.user._id,
        },
        { isDefault: false },
      );
    }
    addressItem = await Address.findByIdAndUpdate(req.params.id, {
      type,
      street,
      city,
      state,
      zipCode,
      country,
      isDefault
    },{
        new:true
    });
    res.status(200).json({
      success: true,
      data: addressItem,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Delete  address
// DELETE /api/addresses/:id
export const deleteAddress = async (req: Request, res: Response) => {
  try {
    let address = await Address.findById(req.params.id);
    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address Not Found",
      });
    }
    // Ensure user ows address
    if (address.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized",
      });
    }
    await address.deleteOne();

   
    res.status(201).json({
      success: true,
      message: "Address Removed",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};