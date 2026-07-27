import { Router } from "express";
import { getStats, upsertStat, deleteStat } from "../controllers/statController.js";
import authMiddleware from "../middleware/auth/authorization.js";
import staffAuthorization from "../middleware/auth/staffAuthorization.js";

const router = Router();

// public - anyone can view
router.get("/", getStats);

// admin & manager - modifications
router.post("/", authMiddleware, staffAuthorization, upsertStat);
router.delete("/:id", authMiddleware, staffAuthorization, deleteStat);

export default router;
