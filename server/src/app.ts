import express from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import usersRouter from "./routes/users.js";
import templatesRouter from "./routes/templates.js";
import invitationsRouter from "./routes/invitations.js";
import responsesRouter from "./routes/responses.js";
import assistantRouter from "./routes/assistant.js";

const app = express();

// Middleware: allow the React app (another port) to call us, and parse JSON bodies.
app.use(cors());
app.use(express.json());

// Health check: open http://localhost:5000/api/health to see if the server is up.
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/users", usersRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/invitations", invitationsRouter);
app.use("/api/responses", responsesRouter);
app.use("/api/assistant", assistantRouter);

// Unknown API route
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: Express 5 sends any error thrown in an async route here.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

export default app;
