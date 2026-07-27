import { Router } from "express";
import {
  getMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
} from "../controllers/matchController.js";
import authMiddleware from "../middleware/auth/authorization.js";
import staffAuthorization from "../middleware/auth/staffAuthorization.js";

const router = Router();

// public - anyone can view
router.get("/", getMatches);
router.get("/:id", getMatchById);

// admin & manager - modifications
router.post("/", authMiddleware, staffAuthorization, createMatch);
router.put("/:id", authMiddleware, staffAuthorization, updateMatch);
router.delete("/:id", authMiddleware, staffAuthorization, deleteMatch);

export default router;
