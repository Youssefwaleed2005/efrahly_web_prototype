import mongoose from "mongoose";

// Connects to MongoDB Atlas using the connection string from server/.env.
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes("<user>")) {
    throw new Error(
      "MONGO_URI is missing. Copy server/.env.example to server/.env and paste your Atlas connection string."
    );
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
