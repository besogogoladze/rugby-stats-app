import express from "express";

import {
  signUp,
  login,
  forgotPassword,
  verifyForgotPassword,
  logOut,
  verifyCode,
  changePassword,
  verifyChangePassword,
} from "../controllers/auth.js";
import authMiddleware from "../middleware/auth/authorization.js";

const router = express.Router();

// public routes
router.post("/signup", signUp);
router.post("/login", login);
router.post("/verify-code", verifyCode);
router.post("/forgot-password", forgotPassword);
router.post("/verify-forgot-password", verifyForgotPassword);

// authenticated routes
router.post("/logout", authMiddleware, logOut);
router.patch("/change-password", authMiddleware, changePassword);
router.post("/verify-change-password", authMiddleware, verifyChangePassword);

// current logged-in user info
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    success: true,
    email: req.userInfo.email,
    role: req.userInfo.role,
    deactivation: req.userInfo.deactivation,
  });
});

export default router;
