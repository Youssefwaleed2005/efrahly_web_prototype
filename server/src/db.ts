import dns from "node:dns";
import mongoose from "mongoose";

// Atlas "mongodb+srv://" addresses need a DNS SRV lookup. Many home routers and
// ISPs can't answer those (error: "querySrv ECONNREFUSED"), so use public DNS servers.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const MAX_ATTEMPTS = 3;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Connects to MongoDB Atlas using the connection string from server/.env.
// On a slow network the first try can time out, so we try up to 3 times before giving up.
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes("<user>") || uri.includes("YOUR_PASSWORD")) {
    throw new Error(
      "MONGO_URI is not set. Put your Atlas connection string (with the real password) in server/.env."
    );
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 15_000 });
      console.log("MongoDB connected");
      return;
    } catch (err) {
      if (attempt === MAX_ATTEMPTS) throw err;
      console.log(`Could not reach MongoDB (${(err as Error).message}). Retrying (${attempt}/${MAX_ATTEMPTS - 1})...`);
      await wait(3000);
    }
  }
}
