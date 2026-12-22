import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, default: "" },
    creator: { type: String, required: true },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    tags: { type: [String], default: [] },

    coverImageUrl: { type: String, default: null },

    // NEW FIELD
    likes: { type: Number, default: 0 },

    // If you want per-user likes:
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
