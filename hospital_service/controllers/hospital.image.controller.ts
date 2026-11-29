import { Request, Response } from "express";
import { AuthRequest } from "../interfaces/user/user.reqType";
import HospitalImage from "../models/hospital.images";
import FormData from "form-data";
import fs from "fs";
import axios from "axios";
// Upload images
export const uploadImages = async (req: Request, res: Response): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];
    const authenticatedHospitalId = (req as AuthRequest).user?._id.toString();
    const requestedHospitalId = req.body.hospital_id;

    if (!authenticatedHospitalId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    if (requestedHospitalId && requestedHospitalId !== authenticatedHospitalId) {
      res.status(403).json({ message: "Cannot upload images for another hospital" });
      return;
    }

    if (!files || files.length === 0) {
      res.status(400).json({ message: "No files uploaded" });
      return;
    }

    const mediaServiceToken = process.env.MEDIA_SERVICE_TOKEN;
    if (!mediaServiceToken || mediaServiceToken.length < 32) {
      res.status(503).json({ message: "Media service authentication is not configured" });
      return;
    }

    const uploadedImages: any[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", fs.createReadStream(file.path));

      const mediaResponse = await axios.post(
        `${process.env.MEDIA_URL}?folder=hospital`,
        formData,
        {
          headers: { ...formData.getHeaders(), "x-media-service-token": mediaServiceToken },
        }
      );

      uploadedImages.push({
        imageUrl: (mediaResponse as any).data.url,  // url returned by media-service
        hospital_id: authenticatedHospitalId,
      });

      // Optionally delete temp uploaded file from local storage
      fs.unlinkSync(file.path);
    }

    const savedImages = await HospitalImage.insertMany(uploadedImages);
    res.json({ message: "Images uploaded successfully", images: savedImages });

  } catch (error) {
    console.error("Upload error:", error instanceof Error ? error.message : "Unknown error");
    res.status(500).json({ message: "Error uploading images" });
  }
};

// Get images (optionally filtered by organisation_id)
export const getImages = async (req: Request, res: Response) => {
  try {
    const authRequest = req as AuthRequest;
    const { hospital_id } = req.query;
    const filter = authRequest.user?.user_role === "hospital"
      ? { hospital_id: authRequest.user._id.toString() }
      : hospital_id ? { hospital_id } : {};
    const images = await HospitalImage.find(filter);
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: "Error fetching images", error });
  }
};

// Delete image by ID
export const deleteImage = async (req: Request, res: Response):Promise<void> => {
  try {
    const authRequest = req as AuthRequest;
    const image = await HospitalImage.findById(req.params.id);
    if (!image) {
      res.status(404).json({ message: "Image not found" });
      return 
    }
    if (image.hospital_id !== authRequest.user?._id.toString()) {
      res.status(403).json({ message: "Cannot delete another hospital's image" });
      return;
    }
    await image.deleteOne();
    res.json({ success: true, deleted: image });
  } catch (error) {
    res.status(500).json({ message: "Error deleting image", error });
  }
};
