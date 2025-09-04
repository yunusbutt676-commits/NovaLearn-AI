import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

// Define the allowed string formats for expiresIn
type ExpiresIn = `${number}${"d" | "h" | "m" | "s"}`;

export const signJWT = (payload: object, expiresIn: ExpiresIn = "7d") => {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, env.JWT_SECRET as string, options);
};

export const verifyJWT = (token: string) =>
  jwt.verify(token, env.JWT_SECRET as string) as { id: string; role: string };
