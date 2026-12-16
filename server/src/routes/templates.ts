import { Router } from "express";
import { Template } from "../models/Template.js";

const router = Router();

// GET /api/templates  → all built-in templates
router.get("/", async (_req, res) => {
  const templates = await Template.find({ ownerId: null }).sort({ createdAt: 1 });
  res.json(templates);
});

export default router;
