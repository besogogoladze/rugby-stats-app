import express from "express";
import {
  createUser,
  listUsers,
  deleteUser,
  deactivateUser,
  reactivationUser,
  updateUserInfo,
} from "../controllers/user.js";
import authMiddleware from "../middleware/auth/authorization.js";
import adminAuthorization from "../middleware/auth/adminAuthorization.js";

const router = express.Router();

// admin only - user management
router.get("/", authMiddleware, adminAuthorization, listUsers);
router.post("/", authMiddleware, adminAuthorization, createUser);
router.delete("/:id", authMiddleware, adminAuthorization, deleteUser);
router.patch(
  "/:id/deactivate",
  authMiddleware,
  adminAuthorization,
  deactivateUser,
);
router.patch(
  "/:id/reactivate",
  authMiddleware,
  adminAuthorization,
  reactivationUser,
);

// authenticated - self service
router.patch("/me", authMiddleware, updateUserInfo);

export default router;
