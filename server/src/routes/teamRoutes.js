import { Router } from "express";
import {
  getTeams,
  getTeamById,
  getTeamStats,
  createTeam,
  updateTeam,
  deleteTeam,
  uploadTeamLogo,
} from "../controllers/teamController.js";
import { upload, setUploadFolder } from "../middleware/upload.js";
import authMiddleware from "../middleware/auth/authorization.js";
import staffAuthorization from "../middleware/auth/staffAuthorization.js";

const router = Router();

// public - anyone can view
router.get("/", getTeams);
router.get("/:id", getTeamById);
router.get("/:id/stats", getTeamStats);

// admin & manager - modifications
router.post("/", authMiddleware, staffAuthorization, createTeam);
router.put("/:id", authMiddleware, staffAuthorization, updateTeam);
router.delete("/:id", authMiddleware, staffAuthorization, deleteTeam);
router.post(
  "/:id/logo",
  authMiddleware,
  staffAuthorization,
  setUploadFolder("teams"),
  upload.single("logo"),
  uploadTeamLogo,
);

export default router;
