import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContextProvider.jsx";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.email.trim() || !form.password) {
      setMessageType("error");
      setMessage("Please enter email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await login(form.email.trim(), form.password);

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
        <h2 className="text-xl font-semibold mb-4">Login</h2>

        <form onSubmit={handleSubmit}>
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
              className="shadow rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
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
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="shadow rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {message && (
            <p
              className={`text-xs mb-3 ${
                messageType === "error" ? "text-red-500" : "text-green-600"
              }`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-8 rounded ${
              loading ? "opacity-60 cursor-not-allowed" : ""
            }`}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="text-blue-600 hover:text-blue-800 font-bold">
            Register
          </Link>
        </p>

        <p className="mt-5 text-center text-gray-500 text-xs">©2026 Memories</p>
      </div>
    </div>
  );
}

export default Login;
