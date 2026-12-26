import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContextProvider";
import { BaseUrl } from "../../utils/utils";

export default function CreatePost() {
  const { user, token, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    message: "",
    tags: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  useEffect(() => {
    if (!loading && (!user || !token)) {
      navigate("/login", { replace: true });
    }
  }, [loading, user, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    setError("");

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccessMsg("");

    if (!token || !user) {
      setError("Please login to create a memory.");
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter a title.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("message", form.message.trim());

      const creator = user.name || user.email || "Unknown";

      formData.append("creator", creator);

      const tags = form.tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean);

      formData.append("tags", JSON.stringify(tags));

      if (imageFile) {
        formData.append("coverImage", imageFile);
      }

      await axios.post(`${BaseUrl}/api/v1/post/createPost`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccessMsg("Memory posted successfully!");

      setForm({
        title: "",
        message: "",
        tags: "",
      });

      setImageFile(null);

      setTimeout(() => {
        navigate("/");
      }, 800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create memory.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Checking authentication...</p>
      </div>
    );
  }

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
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Creator
                </label>

                <input
                  type="text"
                  value={user.name || user.email || "You"}
                  disabled
                  className="mt-1 block w-full rounded-md bg-gray-100 p-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700">
                  Title (required)
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="A short title for your memory"
                  required
                  maxLength={150}
                  className="mt-1 block w-full rounded-md border p-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium text-gray-700">
                  Tags
                </label>

                <input
                  id="tags"
                  name="tags"
                  type="text"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="travel, family, 2025"
                  className="mt-1 block w-full rounded-md border p-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-4">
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
                  className="mt-1 block w-full rounded-md border p-2 text-sm resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="file-upload"
                  className="block text-sm font-medium text-gray-700">
                  Cover Image
                </label>

                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-2 w-full text-sm"
                />

                {imageFile && (
                  <p className="mt-1 text-xs text-gray-500">{imageFile.name}</p>
                )}

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Memory preview"
                    className="mt-3 w-full h-52 object-cover rounded-md border"
                  />
                )}
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-2 rounded-md text-white font-medium ${
                  submitting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}>
                {submitting ? "Posting..." : "Post Memory"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
