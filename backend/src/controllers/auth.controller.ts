import { Request, Response } from "express";
import { User } from "../models/User";
import { hashPassword, comparePassword } from "../utils/hash";
import { signJWT } from "../utils/jwt";
import { z } from "zod";

// Zod schema for registration
const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["student", "admin"]).optional()
});

export const register = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { name, email, password, role } = parsed.data;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email already in use" });

  const hashed = await hashPassword(password);

  const user = await User.create({ name, email, password: hashed, role: role || "student" });

  // Cast _id as string to fix TS error
  const token = signJWT({ id: (user._id as string).toString(), role: user.role });

  res.status(201).json({ user: { id: user._id, name, email, role: user.role }, token });
};

// Zod schema for login
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const login = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { email, password } = parsed.data;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await comparePassword(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = signJWT({ id: (user._id as string).toString(), role: user.role });

  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
};

// Get current user
export const me = async (req: Request, res: Response) => {
  const auth = (req as any).user as { id: string; role: string } | undefined;
  if (!auth) return res.status(401).json({ message: "Unauthorized" });

  const user = await User.findById(auth.id).select("-password");
  res.json({ user });
};
