import app from "../server/src/app.js";
import { connectDB } from "../server/src/config/db.js";

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error("DB connection error:", err.message);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: "სერვერის შეცდომა" }));
    return;
  }
  return app(req, res);
}
