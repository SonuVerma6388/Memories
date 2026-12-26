import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Post title is required"],
      trim: true,
    },

    message: {
      type: String,
      default: "",
      trim: true,
    },

    creator: {
      type: String,
      required: true,
      trim: true,
    },

    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    tags: {
      type: [String],
      default: [],
    },

    coverImageUrl: {
      type: String,
      default: null,
    },

    // Cloudinary public ID for image deletion
    coverImagePublicId: {
      type: String,
      default: null,
    },

    likes: {
      type: Number,
      default: 0,
      min: 0,
    },

    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

const Post = mongoose.model("Post", postSchema);

export default Post;
