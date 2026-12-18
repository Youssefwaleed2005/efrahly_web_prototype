import { Schema, model } from "mongoose";

// A design users can pick. Stored as data so user-made designs can be added later.
const templateSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    // Which React component renders it: "classic", "modern", "floral" or "arch"
    layout: { type: String, required: true, enum: ["classic", "modern", "floral", "arch"] },
    previewImage: { type: String, default: null },
    styles: {
      primaryColor: { type: String, required: true },
      fontHeading: { type: String, required: true },
      background: { type: String, required: true },
    },
    // null = built-in template. Later: the id of the user who designed it.
    ownerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const Template = model("Template", templateSchema);
