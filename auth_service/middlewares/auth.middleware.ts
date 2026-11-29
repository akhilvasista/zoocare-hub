import { Response, NextFunction } from "express";
import User from "../models/user.model";
import { AuthRequest } from "../interfaces/user/user.reqType";
import { AuthRequestFarmer } from "../interfaces/farmer/farmer.reqType";
import Farmer from "../models/farmer.model";
import { verifyToken } from "../Utils/jwt.util";

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({ message: "No token provided" });
    return;
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const protectFarmer = async (
  req: AuthRequestFarmer,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({ message: "No token provided" });
    return;
  }

  try {
    const decoded = verifyToken(token);
    const farmer = await Farmer.findById(decoded.id);

    if (!farmer) {
      res.status(404).json({ message: "Farmer not found" });
      return;
    }

    req.user = farmer;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.user_role)) {
      res.status(403).json({
        message: `Role "${req.user?.user_role}" is not allowed to access this resource`,
      });
      return;
    }
    next();
  };
};

export const authorizeRoleFarmer = (...allowedRoles: string[]) => {
  return (req: AuthRequestFarmer, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.farmer_role)) {
      res.status(403).json({
        message: `Role "${req.user?.farmer_role}" is not allowed to access this resource`,
      });
      return;
    }
    next();
  };
};
