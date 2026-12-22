import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContextProvider";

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
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setImageFile(file);
      setImageFileName(file.name);
    } else {
      setImageFile(null);
      setImageFileName("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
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
      setMessage("Password and Confirm Password do not match.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("password", form.password);
    if (imageFile) {
      formData.append("profileImage", imageFile);
    }

    const result = await register(formData);
    setLoading(false);

    if (!result.success) {
      setMessageType("error");
      setMessage(result.message);
      return;
    }

    setMessageType("success");
    setMessage(result.message || "Registered successfully! 🎉");

    // navigate to home or login
    setTimeout(() => {
      navigate("/"); // "navigate to home"
    }, 500);

    // try {
    //   const formData = new FormData();
    //   formData.append("name", form.name);
    //   formData.append("email", form.email);
    //   formData.append("password", form.password);
    //   if (imageFile) {
    //     formData.append("profileImage", imageFile);
    //   }

    //   const response = await fetch("http://localhost:5000/api/register", {
    //     method: "POST",
    //     body: formData,
    //   });

    //   const data = await response.json();

    //   if (!response.ok) {
    //     throw new Error(data.message || "Registration failed");
    //   }

    //   setMessageType("success");
    //   setMessage("Registered successfully! 🎉");

    //   setForm({
    //     name: "",
    //     email: "",
    //     password: "",
    //     confirmPassword: "",
    //   });
    //   setImageFile(null);
    //   setImageFileName("");
    // } catch (error) {
    //   setMessageType("error");
    //   setMessage(error.message || "Server Error");
    // } finally {
    //   setLoading(false);
    // }
  };

  return (
    <div className="h-[calc(100vh-10px)] flex justify-center items-center">
      <div className="w-full max-w-sm mx-auto bg-white shadow-md rounded px-8 pb-8 mb-4">
        <h2 className="text-xl font-semibold mb-4">Please SignUp</h2>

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
            {imageFileName && <p className="text-xs">{imageFileName}</p>}
          </div>

          {message && (
            <p
              className={`text-xs ${
                messageType === "error" ? "text-red-500" : "text-green-600"
              }`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`py-2 px-8 rounded text-white font-bold ${
              loading ? "bg-gray-400" : "bg-blue-500 hover:bg-blue-700"
            }`}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Already have an Account?{" "}
          <Link to="/login" className="text-blue-600 font-bold">
            Login
          </Link>
        </p>

        <button className="w-full mt-4 bg-black text-white py-2 rounded">
          Sign in with Google
        </button>

        <p className="mt-5 text-center text-xs text-gray-500">
          ©2025 Memories . SONU VERMA
        </p>
      </div>
    </div>
  );
}

export default Register;
