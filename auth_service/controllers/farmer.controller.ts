import { Request, Response } from "express";
import { generateToken } from "../Utils/jwt.util";
import Farmer from "../models/farmer.model";

export const registerFarmer = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      farmer_name,
      farmer_password,
      farmer_role,
      farmer_phone,
      farmer_city,
      farmer_taluk,
      farmer_district,
      farmer_state,
      farmer_country,
      farmer_pin_code,
    } = req.body;

    const existingFarmer = await Farmer.findOne({ farmer_phone });
    if (existingFarmer) {
      res.status(400).json({ message: "Farmer already exists" });
      return;
    }

    const farmer = await Farmer.create({
      farmer_name,
      farmer_password,
      farmer_role,
      farmer_phone,
      farmer_city,
      farmer_taluk,
      farmer_district,
      farmer_state,
      farmer_country,
      farmer_pin_code,
    });

    res.status(201).json({
      message: "Farmer registration successful",
      farmer: {
        id: farmer._id,
        farmer_name: farmer.farmer_name,
        farmer_phone: farmer.farmer_phone,
        farmer_city: farmer.farmer_city,
        farmer_taluk: farmer.farmer_taluk,
        farmer_district: farmer.farmer_district,
        farmer_state: farmer.farmer_state,
        farmer_country: farmer.farmer_country,
        farmer_pin_code: farmer.farmer_pin_code,
        farmer_role: farmer.farmer_role,
      },
    });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateFarmer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { farmerId } = req.params;
    const {
      farmer_name,
      farmer_phone,
      farmer_city,
      farmer_taluk,
      farmer_district,
      farmer_state,
      farmer_country,
      farmer_pin_code,
    } = req.body;

    const farmer = await Farmer.findById(farmerId).select("-farmer_password");
    if (!farmer) {
      res.status(404).json({ message: "Farmer not found" });
      return;
    }

    if (farmer_name !== undefined) farmer.farmer_name = farmer_name;
    if (farmer_phone !== undefined) farmer.farmer_phone = farmer_phone;
    if (farmer_city !== undefined) farmer.farmer_city = farmer_city;
    if (farmer_taluk !== undefined) farmer.farmer_taluk = farmer_taluk;
    if (farmer_district !== undefined) farmer.farmer_district = farmer_district;
    if (farmer_state !== undefined) farmer.farmer_state = farmer_state;
    if (farmer_country !== undefined) farmer.farmer_country = farmer_country;
    if (farmer_pin_code !== undefined) farmer.farmer_pin_code = farmer_pin_code;

    await farmer.save();

    res.status(200).json({
      message: "Farmer updated successfully",
      farmer: {
        id: farmer._id,
        farmer_name: farmer.farmer_name,
        farmer_phone: farmer.farmer_phone,
        farmer_city: farmer.farmer_city,
        farmer_taluk: farmer.farmer_taluk,
        farmer_district: farmer.farmer_district,
        farmer_state: farmer.farmer_state,
        farmer_country: farmer.farmer_country,
        farmer_pin_code: farmer.farmer_pin_code,
        farmer_role: farmer.farmer_role,
      },
    });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteFarmer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { farmerId } = req.params;

    const farmer = await Farmer.findByIdAndDelete(farmerId);
    if (!farmer) {
      res.status(404).json({ message: "Farmer not found" });
      return;
    }

    res.status(200).json({ message: "Farmer deleted successfully" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const loginFarmer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { farmer_phone, farmer_password } = req.body;
    const farmer = await Farmer.findOne({ farmer_phone });

    if (!farmer) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const isMatch = await farmer.comparePassword(farmer_password);
    if (!isMatch) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const token = generateToken(farmer._id.toString(), farmer.farmer_role);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Farmer login successful",
      farmer: {
        id: farmer._id,
        farmer_name: farmer.farmer_name,
        farmer_phone: farmer.farmer_phone,
        farmer_role: farmer.farmer_role,
      },
    });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
