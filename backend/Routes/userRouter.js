import express from "express";
import userController from "../Controllers/userController.js";
import { upload } from "../utils/multer.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  upload.single("profileImage"),
  userController.register,
);

router.post("/login", userController.login);

router.get("/me", protect, userController.me);

export default router;
