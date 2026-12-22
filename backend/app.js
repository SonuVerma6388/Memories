import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";
import userRoute from "./Routes/userRouter.js";
import postRoutes from "./Routes/postRouter.js";

const app = express();

app.use(
  cors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);
app.use(express.json());

// serve uploaded files statically
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/v1/user", userRoute);
app.use("/api/v1/post", postRoutes);

export default app;
