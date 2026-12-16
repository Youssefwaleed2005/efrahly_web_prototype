import { Schema, model } from "mongoose";

// Named RsvpResponse (not Response) to avoid confusion with Express's Response type.
// Saved in the "responses" collection.
export const MEAL_CHOICES = ["Chicken", "Beef", "Fish", "Vegetarian"] as const;
export type MealChoice = (typeof MEAL_CHOICES)[number];

const rsvpResponseSchema = new Schema(
  {
    invitationId: { type: Schema.Types.ObjectId, ref: "Invitation", required: true },
    guestName: { type: String, required: true, trim: true },
    attending: { type: Boolean, required: true },
    guestCount: { type: Number, required: true, min: 0, max: 10 },
    mealChoice: { type: String, enum: [...MEAL_CHOICES, null], default: null },
    message: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const RsvpResponse = model("RsvpResponse", rsvpResponseSchema, "responses");
