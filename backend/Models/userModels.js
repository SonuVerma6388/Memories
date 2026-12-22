import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Enter Name"] },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profileImage: String,
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
