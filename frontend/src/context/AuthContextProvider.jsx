import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { BaseUrl } from "../utils/utils";

const AuthContext = createContext(null);

const api = axios.create({
  baseURL: `${BaseUrl}/api/v1`,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const [loading, setLoading] = useState(Boolean(token));
  const [authError, setAuthError] = useState(null);

  // Restore user session after refresh
  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await api.get("/user/me");

        if (active) {
          setUser(response.data.user ?? response.data);
        }
      } catch (error) {
        if (active) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      active = false;
    };
  }, [token]);

  const saveAuth = (data) => {
    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
    }

    setUser(data.user);
  };

  // LOGIN
  const login = async (email, password) => {
    setAuthError(null);

    if (!email || !password) {
      return {
        success: false,
        message: "Email and password are required.",
      };
    }

    try {
      const response = await api.post("/user/login", {
        email,
        password,
      });

      const data = response.data;

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      saveAuth(data);

      return {
        success: true,
        message: data.message || "Login successful!",
        user: data.user,
      };
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Login failed.";

      setAuthError(message);

      return {
        success: false,
        message,
      };
    }
  };

  // REGISTER
  const register = async (formData) => {
    setAuthError(null);

    try {
      const response = await api.post("/user/register", formData);

      const data = response.data;

      if (!data.token || !data.user) {
        throw new Error("Invalid registration response from server.");
      }

      saveAuth(data);

      return {
        success: true,
        message: data.message || "Registration successful!",
        user: data.user,
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Registration failed.";

      setAuthError(message);

      return {
        success: false,
        message,
      };
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
    setAuthError(null);
  };

  const value = {
    user,
    token,
    loading,
    authError,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-gray-500">Checking session...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};

export default AuthProvider;
