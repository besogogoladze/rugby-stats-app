import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import playerRoutes from "./routes/playerRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import statRoutes from "./routes/statRoutes.js";
import multer from "multer";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://rugbystatsapp.vercel.app",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/stats", statRoutes);

// 404 handler
app.use((req, res) =>
  res.status(404).json({ message: "მარშრუტი ვერ მოიძებნა" }),
);

// Central error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "სურათი უნდა იყოს 5MB-ზე ნაკლები"
        : err.message;
    return res.status(400).json({ message });
  }

  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "სერვერის შეცდომა" });
});

export default app;
