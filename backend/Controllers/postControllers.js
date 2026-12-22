import Post from "../Models/postModels.js";
import path from "path";
import fs from "fs";

const createPost = async (req, res) => {
  try {
    // fields from FormData are strings when using multer
    const { title, message, creator } = req.body;

    if (!title || !creator) {
      return res
        .status(400)
        .json({ message: "Title and creator are required" });
    }

    // tags parsing: support JSON string, tags[] or comma separated
    let tags = [];
    if (req.body.tags) {
      try {
        // first try JSON.parse (client sends JSON.stringify([...]))
        const parsed = JSON.parse(req.body.tags);
        if (Array.isArray(parsed))
          tags = parsed.map((t) => String(t).trim()).filter(Boolean);
      } catch (err) {
        // fallback: maybe a comma separated string
        tags = String(req.body.tags)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }
    } else if (req.body["tags[]"]) {
      // if sent as separate fields 'tags[]'
      tags = Array.isArray(req.body["tags[]"])
        ? req.body["tags[]"]
        : [req.body["tags[]"]];
      tags = tags.map((t) => String(t).trim()).filter(Boolean);
    }

    // file handling: multer stores file at req.file
    let coverImageUrl = null;
    if (req.file) {
      // assuming your multer storage saves files in uploads folder and you serve it statically
      const uploadDirName = path.basename(
        path.resolve(process.cwd(), "uploads")
      );
      // store path as "/uploads/filename.ext"
      coverImageUrl = `/${uploadDirName}/${req.file.filename}`;
    }

    const postData = {
      title,
      message: message || "",
      creator,
      creatorId: req.user?.id || undefined,
      tags,
      coverImageUrl,
    };

    const post = await Post.create(postData);
    return res.status(201).json({ message: "Post created", post });
  } catch (err) {
    console.error("createPost error:", err);
    return res.status(500).json({ message: "Failed to create post" });
  }
};

const getPosts = async (req, res) => {
  try {
    // support query ?creatorId=... or pagination later
    const posts = await Post.find().sort({ createdAt: -1 }).limit(200);
    return res.json({ posts });
  } catch (err) {
    console.error("getPosts error:", err);
    return res.status(500).json({ message: "Failed to fetch posts" });
  }
};

const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    return res.json({ post });
  } catch (err) {
    console.error("getPost error:", err);
    return res.status(500).json({ message: "Failed to fetch post" });
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Authorization: allow only creatorId owner to delete (adjust as needed)
    if (
      post.creatorId &&
      req.user?.id &&
      String(post.creatorId) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (post.coverImageUrl) {
      const filePath = path.join(process.cwd(), post.coverImageUrl);
      fs.unlink(filePath, (err) => {
        if (err) console.warn("Failed to delete file:", err);
      });
    }

    await post.deleteOne();
    return res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("deletePost error:", err);
    return res.status(500).json({ message: "Failed to delete post" });
  }
};

const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user.id;

    // If user already liked → unlike
    const alreadyLiked = post.likedBy.includes(userId);

    if (alreadyLiked) {
      post.likedBy = post.likedBy.filter((id) => String(id) !== String(userId));
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy.push(userId);
      post.likes += 1;
    }

    await post.save();

    res.json({
      message: alreadyLiked ? "Unliked" : "Liked",
      likes: post.likes,
      likedBy: post.likedBy,
    });
  } catch (err) {
    console.error("likePost error:", err);
    res.status(500).json({ message: "Failed to update like" });
  }
};

export default { createPost, getPosts, getPost, deletePost, likePost };
