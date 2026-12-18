// Inserts the built-in invitation templates. Run once with: npm run seed
// Safe to run again: it updates templates by name instead of duplicating them.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./db.js";
import { Template } from "./models/Template.js";

const templates = [
  {
    name: "Ivory Classic",
    description: "Timeless and elegant, with a gold accent and a framed card.",
    layout: "classic",
    styles: { primaryColor: "#9a7b4f", fontHeading: "Playfair Display", background: "#fdf8f0" },
  },
  {
    name: "Rose Garden",
    description: "Romantic script lettering in soft rose tones.",
    layout: "classic",
    styles: { primaryColor: "#b5536b", fontHeading: "Great Vibes", background: "#fff5f6" },
  },
  {
    name: "Midnight Modern",
    description: "Bold and modern, with gold on a deep navy background.",
    layout: "modern",
    styles: { primaryColor: "#d4af37", fontHeading: "Montserrat", background: "#1c2333" },
  },
  {
    name: "Sage Minimal",
    description: "Clean, airy and minimal in sage green.",
    layout: "modern",
    styles: { primaryColor: "#5b7553", fontHeading: "Cormorant Garamond", background: "#f4f6f1" },
  },
  {
    name: "Blush Botanical",
    description: "Leafy branches and flowing script on a soft blush card.",
    layout: "floral",
    styles: { primaryColor: "#c06c84", fontHeading: "Parisienne", background: "#fdf1f3" },
  },
  {
    name: "Olive Grove",
    description: "Olive branches and calm greens for garden and outdoor weddings.",
    layout: "floral",
    styles: { primaryColor: "#6b7a3c", fontHeading: "Great Vibes", background: "#f8f6ec" },
  },
  {
    name: "Terracotta Arch",
    description: "A warm boutique arch, inspired by desert and Mediterranean venues.",
    layout: "arch",
    styles: { primaryColor: "#b85c38", fontHeading: "Cinzel", background: "#fbf3ea" },
  },
  {
    name: "Emerald Night",
    description: "Gold details inside an arch on deep emerald, for evening celebrations.",
    layout: "arch",
    styles: { primaryColor: "#d8b45c", fontHeading: "Playfair Display", background: "#123d33" },
  },
];

async function seed() {
  await connectDB();
  for (const t of templates) {
    await Template.updateOne({ name: t.name, ownerId: null }, { $set: t }, { upsert: true });
    console.log(`Seeded template: ${t.name}`);
  }
  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch(async (err) => {
  console.error("Seeding failed:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
