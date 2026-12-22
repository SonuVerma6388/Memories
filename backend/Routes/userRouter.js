import express from "express";
import userController from "../Controllers/userController.js";
import { upload } from "../utils/multer.js";
import { protect } from "../middleware/authMiddleware.js";

const route = express.Router();

route.post("/register", upload.single("profileImage"), userController.register);
route.post("/login", userController.login);
route.get("/me", protect, userController.me);

export default route;
