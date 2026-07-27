import { Router } from "express";
import {
  getPlayers,
  getPlayerById,
  getPlayerStats,
  createPlayer,
  updatePlayer,
  deletePlayer,
  assignPlayerToTeam,
  uploadPlayerPhoto,
} from "../controllers/playerController.js";
import { upload, setUploadFolder } from "../middleware/upload.js";
import authMiddleware from "../middleware/auth/authorization.js";
import staffAuthorization from "../middleware/auth/staffAuthorization.js";

const router = Router();

// public - anyone can view
router.get("/", getPlayers);
router.get("/:id", getPlayerById);
router.get("/:id/stats", getPlayerStats);

// admin & manager - modifications
router.post("/", authMiddleware, staffAuthorization, createPlayer);
router.put("/:id", authMiddleware, staffAuthorization, updatePlayer);
router.delete("/:id", authMiddleware, staffAuthorization, deletePlayer);
router.post(
  "/:id/assign-team",
  authMiddleware,
  staffAuthorization,
  assignPlayerToTeam,
);
router.post(
  "/:id/photo",
  authMiddleware,
  staffAuthorization,
  setUploadFolder("players"),
  upload.single("photo"),
  uploadPlayerPhoto,
);

export default router;
