import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { Invitation } from "../models/Invitation.js";
import { MEAL_CHOICES, RsvpResponse } from "../models/RsvpResponse.js";
import type { MealChoice } from "../models/RsvpResponse.js";
import { isNonEmptyString } from "../validation.js";

const router = Router();

// POST /api/responses  → a guest submits an RSVP
// { invitationId, guestName, attending, guestCount, mealChoice?, message? }
router.post("/", async (req, res) => {
  const { invitationId, guestName, attending, guestCount, mealChoice, message } = req.body ?? {};

  if (!isValidObjectId(invitationId) || !(await Invitation.exists({ _id: invitationId }))) {
    return res.status(404).json({ error: "Invitation not found" });
  }
  if (!isNonEmptyString(guestName)) {
    return res.status(400).json({ error: "Your name is required" });
  }
  if (typeof attending !== "boolean") {
    return res.status(400).json({ error: "Please tell us if you will attend" });
  }

  let count = 0;
  let meal: MealChoice | null = null;
  if (attending) {
    count = Number(guestCount);
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      return res.status(400).json({ error: "Number of guests must be between 1 and 10" });
    }
    if (!MEAL_CHOICES.includes(mealChoice)) {
      return res.status(400).json({ error: "Please choose a meal" });
    }
    meal = mealChoice;
  }

  const response = await RsvpResponse.create({
    invitationId,
    guestName,
    attending,
    guestCount: count,
    mealChoice: meal,
    message: typeof message === "string" ? message : "",
  });

  res.status(201).json(response);
});

export default router;
