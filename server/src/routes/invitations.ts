import { Router } from "express";
import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { Invitation } from "../models/Invitation.js";
import { Template } from "../models/Template.js";
import { User } from "../models/User.js";
import { RsvpResponse } from "../models/RsvpResponse.js";
import { isHexColor, isNonEmptyString } from "../validation.js";

const router = Router();

// Random 8-character id for the public link, e.g. /i/3f9a1c2b
function makeSlug() {
  return randomBytes(4).toString("hex");
}

// POST /api/invitations  → create an invitation
// { userId, templateId, coupleNames, date, venue, message?, styleOverrides? }
router.post("/", async (req, res) => {
  const { userId, templateId, coupleNames, date, venue, message, styleOverrides } = req.body ?? {};

  if (!isValidObjectId(userId) || !(await User.exists({ _id: userId }))) {
    return res.status(400).json({ error: "You must be logged in to create an invitation" });
  }
  if (!isValidObjectId(templateId) || !(await Template.exists({ _id: templateId }))) {
    return res.status(400).json({ error: "Please choose a template" });
  }
  if (!isNonEmptyString(coupleNames)) {
    return res.status(400).json({ error: "Couple names are required" });
  }
  if (!isNonEmptyString(venue)) {
    return res.status(400).json({ error: "Venue is required" });
  }
  const weddingDate = new Date(date);
  if (!date || Number.isNaN(weddingDate.getTime())) {
    return res.status(400).json({ error: "Please enter a valid date" });
  }
  if (weddingDate.getTime() < Date.now()) {
    return res.status(400).json({ error: "The wedding date must be in the future" });
  }
  const primaryColor = styleOverrides?.primaryColor;
  if (primaryColor !== undefined && !isHexColor(primaryColor)) {
    return res.status(400).json({ error: "Invalid color" });
  }

  // Practically never collides, but check anyway.
  let slug = makeSlug();
  while (await Invitation.exists({ slug })) slug = makeSlug();

  const invitation = await Invitation.create({
    userId,
    templateId,
    coupleNames,
    date: weddingDate,
    venue,
    message: typeof message === "string" ? message : "",
    styleOverrides: primaryColor ? { primaryColor } : {},
    slug,
  });

  res.status(201).json(invitation);
});

// GET /api/invitations?userId=...  → the host's invitations (for the dashboard)
router.get("/", async (req, res) => {
  const { userId } = req.query;
  if (typeof userId !== "string" || !isValidObjectId(userId)) {
    return res.status(400).json({ error: "userId is required" });
  }

  const invitations = await Invitation.find({ userId })
    .populate("templateId") // replace templateId with the full template object
    .sort({ createdAt: -1 });
  res.json(invitations);
});

// GET /api/invitations/slug/:slug  → public invitation page (what guests open)
router.get("/slug/:slug", async (req, res) => {
  const invitation = await Invitation.findOne({ slug: req.params.slug }).populate("templateId");
  if (!invitation) {
    return res.status(404).json({ error: "Invitation not found" });
  }
  res.json(invitation);
});

// GET /api/invitations/:id/responses  → RSVPs for one invitation (dashboard)
router.get("/:id/responses", async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Invitation not found" });
  }
  const responses = await RsvpResponse.find({ invitationId: req.params.id }).sort({ createdAt: -1 });
  res.json(responses);
});

export default router;
