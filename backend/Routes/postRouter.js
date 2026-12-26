import express from "express";
import postController from "../Controllers/postControllers.js";
import { upload } from "../utils/multer.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/createPost",
  protect,
  upload.single("coverImage"),
  postController.createPost,
);

router.get("/", postController.getPosts);

router.get("/:id", postController.getPost);

router.post("/:id/like", protect, postController.likePost);

router.delete("/:id/delete", protect, postController.deletePost);

export default router;
