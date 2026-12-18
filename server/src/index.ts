import "dotenv/config"; // loads server/.env into process.env (must be first)
import { connectDB } from "./db.js";
import app from "./app.js";
import { warmUpModel } from "./routes/assistant.js";

const port = Number(process.env.PORT) || 5000;

// Connect to the database first, and only then start accepting requests.
connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
      warmUpModel(); // load the AI model now, so the first chat question is fast
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
