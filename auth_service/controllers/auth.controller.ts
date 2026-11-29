import { Request, Response } from "express";
import User from "../models/user.model";
import { generateToken } from "../Utils/jwt.util";
import Farmer from "../models/farmer.model";
import FormData from "form-data";
import fs from "fs";
import axios from "axios";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      user_name,
      user_email,
      user_password,
      user_role,
      user_phone,
      city,
      taluk,
      district,
      state,
      country,
      pin_code,
      specialization,
      govt_id,
      gst_number,
      organisation_id,
    } = req.body;

    const allowedRegistrationRoles = [
      "doctor",
      "hospital",
      "pharmacy",
      "lab",
      "organisation",
      "vendor",
      "Animal Enthusiasts",
    ];

    if (!allowedRegistrationRoles.includes(user_role)) {
      res.status(400).json({ message: "Invalid registration role" });
      return;
    }

    const existingUser = await User.findOne({ user_email });
    if (existingUser) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const newUserData: any = {
      user_name,
      user_email,
      user_password,
      user_role,
      user_phone,
      city,
      taluk,
      district,
      state,
      country,
      pin_code,
    };

    if (user_role === "doctor") {
      if (req.file) {
        const mediaServiceToken = process.env.MEDIA_SERVICE_TOKEN;
        if (!mediaServiceToken || mediaServiceToken.length < 32) {
          res.status(503).json({ message: "Media service authentication is not configured" });
          return;
        }

        // Forward file to media service
        const formData = new FormData();
        formData.append("file", fs.createReadStream(req.file.path));

        const mediaResponse = await axios.post(
          `${process.env.MEDIA_URL}?folder=auth`,
          formData,
          {
            headers: { ...formData.getHeaders(), "x-media-service-token": mediaServiceToken },
          }
        );
        newUserData.govt_id_image = (mediaResponse as any).data.url;

        fs.unlinkSync(req.file.path);
      }
      if (specialization) {
        newUserData.specialization = specialization;
      }
      if (govt_id) {
        newUserData.govt_id = govt_id;
      }
      if (req.body.hospital_id) {
      newUserData.hospital_id = req.body.hospital_id;
  }
    }


    if (user_role === "doctor" && organisation_id) {
      newUserData.organisation_id = organisation_id;
    }

    if (user_role === "lab" && gst_number) {
      newUserData.gst_number = gst_number;
    }

    if (user_role === "hospital" && organisation_id) {
      newUserData.organisation_id = organisation_id;
    }

    const user = await User.create(newUserData);

    res.status(201).json({
      message: `${user_role} Registration successful`,
      user: {
        id: user._id,
        user_name: user.user_name,
        user_email: user.user_email,
        user_phone: user.user_phone,
        user_role: user.user_role,
        approved: user.approved,
      },
    });

  } catch (error) {
    console.error("Registration error:", error instanceof Error ? error.message : "Unknown error");
    res.status(500).json({ message: "Server error" });
  }
};


export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const {
      user_name,
      user_email,
      user_phone,
      city,
      taluk,
      district,
      state,
      country,
      pin_code,
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (user_name !== undefined) user.user_name = user_name;
    if (user_email !== undefined) user.user_email = user_email;
    if (user_phone !== undefined) user.user_phone = user_phone;
    if (city !== undefined) user.city = city;
    if (taluk !== undefined) user.taluk = taluk;
    if (district !== undefined) user.district = district;
    if (state !== undefined) user.state = state;
    if (country !== undefined) user.country = country;
    if (pin_code !== undefined) user.pin_code = pin_code;
    await user.save();

    res.status(200).json({
      message: "User updated successfully",
      user: {
        id: user._id,
        user_name: user.user_name,
        user_email: user.user_email,
        user_phone: user.user_phone,
        user_role: user.user_role,
        city: user.city,
        taluk: user.taluk,
        district: user.district,
        state: user.state,
        country: user.country,
        pin_code: user.pin_code,
        approved: user.approved,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params; // assuming userId is passed in the URL

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};


export const getUsersByRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.params;

    let users;

    if (role.toLowerCase() === "farmer") {
      users = await Farmer.find().select("-farmer_password");
    } else {
      users = await User.find({ user_role: role }).select("-user_password -govt_id");
    }

    if (!users || users.length === 0) {
      res.status(404).json({ message: `No users found for role: ${role}` });
      return;
    }

    res.status(200).json({
      message: `Users fetched successfully for role: ${role}`,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};


export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    // const { role } = req.params;

    const users = await User.find({ user_role: "doctor" }).select("-user_password -govt_id");

    if (!users || users.length === 0) {
      res.status(404).json({ message: `No users found for role: doctor` });
      return;
    }

    res.status(200).json({
      message: `Users fetched successfully for role: doctor`,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const getHospitals = async (req: Request, res: Response): Promise<void> => {
  try {
    // const { role } = req.params;

    const users = await User.find({ user_role: "hospital" }).select("-user_password -govt_id");

    if (!users || users.length === 0) {
      res.status(404).json({ message: `No users found for role: doctor` });
      return;
    }

    res.status(200).json({
      message: `Users fetched successfully for role: doctor`,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const getLabs = async (req: Request, res: Response) => {
  try {
    const labs = await User.find({ user_role: "lab" }).select("-user_password -govt_id");
    res.status(200).json({ message: 'Labs fetched successfully', users: labs });
  } catch (err) {
    console.error('Error fetching labs:', err);
    res.status(500).json({ message: 'Failed to fetch labs' });
  }
};


export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { user_email, user_password } = req.body;
    const user = await User.findOne({ user_email });
    if (!user) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    } else if (!user.approved) {
      res.status(403).json({ message: "User not approved yet" });
      return;
    }

    const isMatch = await user.comparePassword(user_password);
    if (!isMatch){
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }
    const token = generateToken(user._id.toString(), user.user_role);

    // Set the token in a secure cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    });

    res.status(200).json({
      message: `${user.user_role} Login successful`,
      user: {
        id: user._id,
        user_name: user.user_name,
        user_email: user.user_email,
        user_role: user.user_role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};


export const logout = (req: Request, res: Response): void => {
  try {
    // Clear the token cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};