import { Request, Response } from 'express';
import User from '../models/user.model';
import { AuthRequest } from '../interfaces/user/user.reqType';

export const getDoctorsByHospitalId = async (req: Request, res: Response): Promise<void> => {
  const { hospitalId } = req.params;
  const authRequest = req as AuthRequest;
  const authenticatedHospitalId = authRequest.user?._id.toString();

  if (!authenticatedHospitalId || hospitalId !== authenticatedHospitalId) {
    res.status(403).json({ message: "Cannot view another hospital's doctors" });
    return;
  }

  try {
    const doctors = await User.find({ hospital_id: authenticatedHospitalId, user_role: "doctor" }).select("-user_password -govt_id -govt_id_image");

    if (!doctors || doctors.length === 0) {
      res.status(404).json({ message: 'No doctors found for this hospital' });
    return
    }

    res.status(200).json({ doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


export const updateDoctor = async (req: Request, res: Response):Promise<void> => {
  try {
    const userId = req.params.id;
    const authRequest = req as AuthRequest;
    const hospitalId = authRequest.user?._id.toString();
    if (!hospitalId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    // Extract body fields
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
      specialization,
      govt_id,
      approved,
    } = req.body;

    // Build update object
    const updateFields: any = {
      user_name,
      user_email,
      user_phone,
      city,
      taluk,
      district,
      state,
      country,
      pin_code,
      specialization,
      govt_id,
    };

    // Convert approved to Boolean
    if (approved !== undefined) {
      updateFields.approved = approved === "true" || approved === true;
    }

    // Attach image if file was uploaded
    if (req.file) {
      updateFields.govt_id_image = req.file.filename;
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: userId, hospital_id: hospitalId, user_role: "doctor" },
      updateFields,
      { new: true }
    ).select("-user_password -govt_id");

    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
    return;
  } catch (error) {
    console.error("Doctor update error:", error instanceof Error ? error.message : "Unknown error");
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export const deleteDoctor = async (req: Request, res: Response):Promise<void> => {
  try {
    const { id } = req.params;
    const hospitalId = (req as AuthRequest).user?._id.toString();
    if (!hospitalId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const deleted = await User.findOneAndDelete({ _id: id, hospital_id: hospitalId, user_role: "doctor" });

    if (!deleted) {
      res.status(404).json({ message: 'Doctor not found' });
      return;
    }

    res.status(200).json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
};
