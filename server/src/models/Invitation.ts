import { Schema, model } from "mongoose";

const invitationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: Schema.Types.ObjectId, ref: "Template", required: true },
    // Optional changes on top of the template's styles (e.g. a different color)
    styleOverrides: {
      primaryColor: { type: String },
    },
    coupleNames: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true, trim: true },
    message: { type: String, default: "", trim: true },
    // Random id used in the public link: /i/<slug>
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Invitation = model("Invitation", invitationSchema);
