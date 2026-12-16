import dns from "node:dns";
import mongoose from "mongoose";

// Atlas "mongodb+srv://" addresses need a DNS SRV lookup. Many home routers and
// ISPs can't answer those (error: "querySrv ECONNREFUSED"), so use public DNS servers.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Connects to MongoDB Atlas using the connection string from server/.env.
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes("<user>") || uri.includes("YOUR_PASSWORD")) {
    throw new Error(
      "MONGO_URI is not set. Put your Atlas connection string (with the real password) in server/.env."
    );
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
