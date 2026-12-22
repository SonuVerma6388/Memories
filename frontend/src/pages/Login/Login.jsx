import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContextProvider.jsx";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error"); // "error" | "success"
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

    if (!form.email || !form.password) {
      setMessageType("error");
      setMessage("Please enter email and password.");
      return;
    }

    setLoading(true);

    const result = await login(form.email, form.password);
    setLoading(false);

    if (!result.success) {
      setMessageType("error");
      setMessage(result.message);
      return;
    }

    setMessageType("success");
    setMessage(result.message || "Login successful! 🎉");

    // redirect to home page
    setTimeout(() => {
      navigate("/");
    }, 400);
  };

  return (
    <div className="h-[calc(100vh-10px)] flex justify-center items-center">
      <div className="w-full max-w-sm mx-auto bg-white shadow-md rounded px-8 pb-8 mb-4">
        <h2 className="text-xl font-semibold mb-4">Login</h2>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Email
            </label>
            <input
              value={form.email}
              onChange={handleChange}
              type="email"
              name="email"
              placeholder="Enter your email"
              className="shadow appearance-none rounded w-full py-2 px-3 leading-tight focus:outline-none focus:shadow"
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Password
            </label>
            <input
              value={form.password}
              onChange={handleChange}
              type="password"
              name="password"
              placeholder="Enter your password"
              className="shadow appearance-none rounded w-full py-2 px-3 leading-tight focus:outline-none focus:shadow"
            />
          </div>

          {/* Message */}
          {message && (
            <p
              className={`text-xs italic mb-3 ${
                messageType === "error" ? "text-red-500" : "text-green-600"
              }`}>
              {message}
            </p>
          )}

          {/* Button */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-8 rounded ${
                loading ? "opacity-60 cursor-not-allowed" : ""
              }`}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>

        {/* Signup Link */}
        <p className="align-baseline font-medium mt-4 text-sm">
          Don&apos;t have an Account?{" "}
          <Link
            to="/register"
            className="text-blue-600 hover:text-blue-800 font-bold">
            Register
          </Link>
        </p>

        <div className="mt-4">
          <button className="w-full flex flex-wrap gap-1 items-center justify-center bg-black hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none">
            Sign in with Google
          </button>
        </div>

        <p className="mt-5 text-center text-gray-500 text-xs">
          ©2025 Memories . SONU VERMA
        </p>
      </div>
    </div>
  );
}

export default Login;
