import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { isNonEmptyString, isValidEmail } from "../validation.js";

const router = Router();

// Only these fields are ever sent back. The password hash never leaves the server.
function publicUser(user: { _id: unknown; name: string; email: string }) {
  return { _id: user._id, name: user.name, email: user.email };
}

// POST /api/users/register  { name, email, password }
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(publicUser(user));
});

// POST /api/users/login  { email, password }
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // Same message for "no such user" and "wrong password", so we don't reveal which emails exist.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.json(publicUser(user));
});

export default router;
