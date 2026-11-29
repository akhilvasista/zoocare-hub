import jwt, { JwtPayload } from "jsonwebtoken";

const JWT_SECRET_MIN_LENGTH = 32;

export interface AuthTokenPayload extends JwtPayload {
  id: string;
  role: string;
}

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < JWT_SECRET_MIN_LENGTH) {
    throw new Error(
      `JWT_SECRET must be configured and contain at least ${JWT_SECRET_MIN_LENGTH} characters`
    );
  }

  return secret;
};

export const assertJwtConfiguration = (): void => {
  getJwtSecret();
};

export const generateToken = (id: string, role: string): string => {
  return jwt.sign({ id, role }, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "1d",
  });
};

export const verifyToken = (token: string): AuthTokenPayload => {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "string" ||
    typeof decoded.role !== "string"
  ) {
    throw new Error("Invalid authentication token payload");
  }

  return decoded as AuthTokenPayload;
};
