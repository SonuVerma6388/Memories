import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { BaseUrl } from "../utils/utils";

const AuthContext = createContext(null);

// axios instance (used only here; you can move it to src/api/axios.js later)
const API_BASE = `${BaseUrl}/api/v1`;
const api = axios.create({
  baseURL: API_BASE,
  headers: { Accept: "application/json" },
});

// Attach token from localStorage for every request (keeps requests consistent)
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    /* ignore */
  }
  return config;
});

export const AuthProvider = ({ children }) => {
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [user, setUser] = useState(null); // { id, name, email, profileImage, ... }
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("token");
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token)); // only loading if we have a token to verify
  const [authError, setAuthError] = useState(null);

  // fetch /user/me to validate token and populate user
  useEffect(() => {
    const run = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setAuthError(null);
      try {
        // use api which already reads token from localStorage
        const res = await api.get("/user/me");
        if (!mountedRef.current) return;
        // server might return user directly or nested object
        const u = res.data.user ?? res.data;
        setUser(u);
      } catch (err) {
        console.warn("fetchMe error:", err?.response?.data ?? err.message);
        // invalid token -> clear
        if (mountedRef.current) {
          setUser(null);
          setToken(null);
          localStorage.removeItem("token");
        }
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };
    run();
  }, [token]);

  // Helper to normalize server responses and save token/user consistently
  const saveAuth = (maybeToken, maybeUser) => {
    if (!mountedRef.current) return;
    if (maybeToken) {
      try {
        localStorage.setItem("token", maybeToken);
      } catch {}
      setToken(maybeToken);
    }
    if (maybeUser) {
      setUser(maybeUser);
    }
  };

  // LOGIN
  // Accepts either login(email, password) OR login({ email, password })
  const login = async (a, b) => {
    setAuthError(null);

    // normalize args
    let email, password;
    if (typeof a === "object" && a !== null) {
      email = a.email;
      password = a.password;
    } else {
      email = a;
      password = b;
    }

    if (!email || !password) {
      return { success: false, message: "Email and password are required" };
    }

    try {
      const res = await api.post("/user/login", { email, password });
      // server shapes:
      // Option A: { token, user: {...}, message }
      // Option B: { message, user: { token, id, ... } } (older)
      const data = res.data ?? {};
      const tokenFromTop = data.token;
      const userFromTop = data.user;
      // some controllers return token inside data.user.token
      const tokenFromNested = userFromTop?.token;
      const finalToken = tokenFromTop || tokenFromNested;
      const finalUser = userFromTop?.token
        ? { ...userFromTop, token: undefined }
        : userFromTop || data;

      if (finalToken) {
        saveAuth(finalToken, finalUser);
      } else if (data.user && !data.token) {
        // some servers return user object with no token (maybe session-based)
        saveAuth(null, data.user);
      }

      return {
        success: true,
        message: data.message || "Login successful",
        user: finalUser,
      };
    } catch (err) {
      console.error("login error:", err);
      const message =
        err.response?.data?.message || err.message || "Login failed";
      setAuthError(message);
      return { success: false, message };
    }
  };

  // REGISTER
  // Accepts FormData (for profile image) or plain object
  const register = async (formDataOrObj) => {
    setAuthError(null);

    try {
      const isFormData = formDataOrObj instanceof FormData;
      const config = isFormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : undefined;
      const res = await api.post("/user/register", formDataOrObj, config);
      const data = res.data ?? {};
      // Same shape handling as login
      const tokenFromTop = data.token;
      const userFromTop = data.user;
      const tokenFromNested = userFromTop?.token;
      const finalToken = tokenFromTop || tokenFromNested;
      const finalUser = userFromTop?.token
        ? { ...userFromTop, token: undefined }
        : userFromTop || data.user || data;

      if (finalToken) {
        saveAuth(finalToken, finalUser);
      } else if (finalUser) {
        // maybe server returned user but no token
        saveAuth(null, finalUser);
      }

      return {
        success: true,
        message: data.message || "Registered successfully",
        user: finalUser,
      };
    } catch (err) {
      console.error("register error:", err);
      const message =
        err.response?.data?.message || err.message || "Registration failed";
      setAuthError(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem("token");
    } catch {}
    setUser(null);
    setToken(null);
  };

  const value = {
    user,
    token,
    loading,
    authError,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };

  // while loading initial token verification, show a simple loader (same as you had)
  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p className="text-gray-500">Checking session...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
