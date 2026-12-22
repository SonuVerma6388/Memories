import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../../context/AuthContextProvider";
import { BaseUrl } from "../../utils/utils";

export default function CreatePost() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    message: "",
    tags: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // preview URL
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  // optional auth-guard (you can uncomment redirect if desired)
  useEffect(() => {
    if (!user && !token) {
      // navigate("/login");
    }
  }, [user, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      setImageFile(file);
    } else {
      setImageFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!user && !token) {
      setError("You must be logged in to create a memory.");
      return;
    }
    if (!form.title.trim()) {
      setError("Please enter a title.");
      return;
    }

    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("message", form.message);

      // send creator display name (backend also sets creatorId from JWT)
      const creatorValue =
        user?.name ?? user?.email ?? String(user?.id ?? "unknown");
      fd.append("creator", creatorValue);

      // tags as JSON string (server tries JSON.parse first)
      const tagArray = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      fd.append("tags", JSON.stringify(tagArray));

      if (imageFile) fd.append("coverImage", imageFile);

      // NOTE: Do NOT set Content-Type manually; let browser set boundary.
      // Send Authorization header with token (protect middleware expects Bearer <token>)
      const res = await axios.post(`${BaseUrl}/api/v1/post/createPost`, fd, {
        headers: {
          Authorization: `Bearer ${token}`,
          // 'Content-Type' intentionally omitted so browser sets boundary
        },
      });

      setSuccessMsg("Memory posted successfully!");
      // clear form & preview
      setForm({ title: "", message: "", tags: "" });
      setImageFile(null);
      setTimeout(() => navigate("/"), 900);
    } catch (err) {
      console.error("Create post error:", err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create post";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 md:p-6">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
            Create New Memory
          </h2>

          {error && (
            <div className="mb-4 px-3 py-2 bg-red-50 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 px-3 py-2 bg-green-50 text-green-700 rounded-md text-sm">
              {successMsg}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left column (inputs) */}
            <div className="space-y-4">
              {/* Creator (disabled) */}
              <div>
                <label
                  htmlFor="creator"
                  className="block text-sm font-medium text-gray-700">
                  Creator
                </label>
                <input
                  id="creator"
                  name="creator"
                  type="text"
                  value={
                    user
                      ? user.username ?? user.name ?? user.email ?? "You"
                      : ""
                  }
                  disabled
                  className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 p-2 text-sm focus:outline-none"
                />
              </div>

              {/* Title */}
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700">
                  Title{" "}
                  <span className="text-gray-400 text-xs">(required)</span>
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="A short title for your memory"
                  className="mt-1 block w-full rounded-md border-gray-300 p-2 text-sm focus:ring-2 focus:ring-blue-200"
                  required
                />
              </div>

              {/* Tags */}
              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium text-gray-700">
                  Tags{" "}
                </label>
                <input
                  id="tags"
                  name="tags"
                  type="text"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="e.g. travel, family, 2025"
                  className="mt-1 block w-full rounded-md border-gray-300 p-2 text-sm focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {/* Submit on small screens */}
              <div className="md:hidden">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-2 rounded-md text-white font-medium ${
                    submitting
                      ? "bg-gray-400"
                      : "bg-green-600 hover:bg-green-700"
                  }`}>
                  {submitting ? "Posting..." : "Post Memory"}
                </button>
              </div>
            </div>

            {/* Right column (message + image preview) */}
            <div className="space-y-4">
              {/* Message (full height textarea) */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-gray-700">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={8}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write about this memory..."
                  className="mt-1 block w-full rounded-md border-gray-300 p-2 text-sm focus:ring-2 focus:ring-blue-200 resize-none"
                />
              </div>

              {/* Image input + preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Cover Image
                </label>

                <div className="mt-2 flex items-center gap-3">
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center px-3 py-2 border rounded-md text-sm cursor-pointer bg-white hover:bg-gray-50">
                    <input
                      id="file-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <span className="text-sm text-gray-700">Choose file</span>
                  </label>

                  <div className="text-sm text-gray-500">
                    {imageFile ? imageFile.name : <span>No file selected</span>}
                  </div>
                </div>

                {imagePreview && (
                  <div className="mt-3">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 md:h-56 object-cover rounded-md border"
                    />
                  </div>
                )}
              </div>

              {/* Submit on md+ screens */}
              <div className="hidden md:block">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-2 rounded-md text-white font-medium ${
                    submitting
                      ? "bg-gray-400"
                      : "bg-green-600 hover:bg-green-700"
                  }`}>
                  {submitting ? "Posting..." : "Post Memory"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
