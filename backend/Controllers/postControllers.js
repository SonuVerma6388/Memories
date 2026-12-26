import Post from "../Models/postModels.js";
import User from "../Models/userModels.js";
import mongoose from "mongoose";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, "../uploads");

const removeUploadedFile = async (filename) => {
  if (!filename) return;

  try {
    await fs.unlink(path.join(uploadDir, path.basename(filename)));
  } catch (error) {
    console.warn("Image cleanup failed:", error.message);
  }
};

const parseTags = (value) => {
  if (!value) return [];

  let tags = value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      tags = Array.isArray(parsed) ? parsed : value.split(",");
    } catch {
      tags = value.split(",");
    }
  }

  if (!Array.isArray(tags)) {
    tags = [tags];
  }

  return [
    ...new Set(
      tags.map((tag) => String(tag).trim().replace(/^#/, "")).filter(Boolean),
    ),
  ];
};

// CREATE POST
const createPost = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const message = String(req.body.message || "").trim();

    if (!title) {
      await removeUploadedFile(req.file?.filename);

      return res.status(400).json({
        message: "Post title is required",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      await removeUploadedFile(req.file?.filename);

      return res.status(404).json({
        message: "User not found",
      });
    }

    const coverImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const post = await Post.create({
      title,
      message,
      creator: user.name,
      creatorId: user._id,
      tags: parseTags(req.body.tags || req.body["tags[]"]),
      coverImageUrl,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    await removeUploadedFile(req.file?.filename);

    console.error("Create post error:", error);

    return res.status(500).json({
      message: "Failed to create post",
    });
  }
};

// GET ALL POSTS
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(200).lean();

    return res.json({
      success: true,
      posts,
    });
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch posts",
    });
  }
};

// GET SINGLE POST
const getPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id).lean();

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    return res.json({
      success: true,
      post,
    });
  } catch (error) {
    console.error("Get post error:", error);

    return res.status(500).json({
      message: "Failed to fetch post",
    });
  }
};

// DELETE POST
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Only the creator can delete their post.
    if (!post.creatorId || String(post.creatorId) !== String(req.user.id)) {
      return res.status(403).json({
        message: "You are not authorized to delete this post",
      });
    }

    const imageFilename = post.coverImageUrl
      ? path.basename(post.coverImageUrl)
      : null;

    await post.deleteOne();

    if (imageFilename) {
      await removeUploadedFile(imageFilename);
    }

    return res.json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete post error:", error);

    return res.status(500).json({
      message: "Failed to delete post",
    });
  }
};

// LIKE / UNLIKE POST
const likePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const userId = String(req.user.id);

    const alreadyLiked = post.likedBy.some(
      (likedUserId) => String(likedUserId) === userId,
    );

    if (alreadyLiked) {
      post.likedBy = post.likedBy.filter(
        (likedUserId) => String(likedUserId) !== userId,
      );

      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy.push(req.user.id);
      post.likes += 1;
    }

    await post.save();

    return res.json({
      success: true,
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likes: post.likes,
      likedBy: post.likedBy,
    });
  } catch (error) {
    console.error("Like post error:", error);

    return res.status(500).json({
      message: "Failed to update like",
    });
  }
};

export default {
  createPost,
  getPosts,
  getPost,
  deletePost,
  likePost,
};
