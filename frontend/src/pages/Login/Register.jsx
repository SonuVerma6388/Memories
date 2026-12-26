import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContextProvider.jsx";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imageFileName, setImageFileName] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setImageFile(null);
      setImageFileName("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessageType("error");
      setMessage("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessageType("error");
      setMessage("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImageFileName(file.name);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setMessageType("error");
      setMessage("Please fill all the fields.");
      return;
    }

    if (form.password.length < 6) {
      setMessageType("error");
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim());
      formData.append("password", form.password);

      if (imageFile) {
        formData.append("profileImage", imageFile);
      }

      const result = await register(formData);

      if (!result.success) {
        setMessageType("error");
        setMessage(result.message);
        return;
      }

      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10px)] flex justify-center items-center px-4">
      <div className="w-full max-w-sm mx-auto bg-white shadow-md rounded px-8 py-8">
        <h2 className="text-xl font-semibold mb-4">Please Sign Up</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Name
            </label>

            <input
              value={form.name}
              onChange={handleChange}
              type="text"
              name="name"
              autoComplete="name"
              required
              placeholder="Enter your name"
              className="shadow rounded w-full py-2 px-3"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Email
            </label>

            <input
              value={form.email}
              onChange={handleChange}
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder="Enter your email"
              className="shadow rounded w-full py-2 px-3"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Password
            </label>

            <input
              value={form.password}
              onChange={handleChange}
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Enter your password"
              className="shadow rounded w-full py-2 px-3"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Confirm Password
            </label>

            <input
              value={form.confirmPassword}
              onChange={handleChange}
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Re-enter password"
              className="shadow rounded w-full py-2 px-3"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">
              Profile Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="border w-full"
            />

            {imageFileName && (
              <p className="mt-1 text-xs text-gray-600">{imageFileName}</p>
            )}
          </div>

          {message && (
            <p
              className={`mb-3 text-xs ${
                messageType === "error" ? "text-red-500" : "text-green-600"
              }`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`py-2 px-8 rounded text-white font-bold ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-700"
            }`}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-bold">
            Login
          </Link>
        </p>

        <p className="mt-5 text-center text-xs text-gray-500">©2026 Memories</p>
      </div>
    </div>
  );
}

export default Register;
