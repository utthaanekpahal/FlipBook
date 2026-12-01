import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";

import connectDB from "./config/db.js";

import bookRoutes from "./routes/bookRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import visitRoutes from "./routes/visitRoutes.js";
import categoryRoutes from "./routes/CategoryRoutes.js";

// =====================================================
// AGENT CONTROLLER
// =====================================================

import {
  login,
  agentsignup,
  getAgents,
  agentupdate,
  deleteAgent,
} from "./controllers/SignupController.js";

dotenv.config();

const app = express();

// =====================================================
// CORS
// =====================================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "https://flip-book-gxli.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      console.log("Request Origin:", origin);

      // Postman / server-to-server request
      if (!origin) {
        return callback(null, true);
      }

      // Allow frontend origins
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked Origin:", origin);

      return callback(
        new Error(`Origin ${origin} not allowed by CORS`)
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "DELETE",
      "PATCH",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// =====================================================
// BODY PARSER
// =====================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================
// SERVE UPLOADED FILES
// =====================================================

app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// =====================================================
// TRUST PROXY
// =====================================================

app.set("trust proxy", 1);

// =====================================================
// DATABASE
// =====================================================

connectDB();

// =====================================================
// ROUTES
// =====================================================

app.use("/api/books", bookRoutes);

app.use("/api/tickets", ticketRoutes);

app.use("/api/visits", visitRoutes);

app.use("/api/categories", categoryRoutes);

// =====================================================
// AGENT ROUTES
// =====================================================

app.post("/api/agentsignup", agentsignup);

app.post("/api/agentlogin", login);

app.get("/api/agents", getAgents);

app.put("/api/agents/:id", agentupdate);

app.delete("/api/agents/:id", deleteAgent);

// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {
  res.status(200).send("Server is running...");
});

// =====================================================
// 404 ROUTE
// =====================================================

app.use((req, res) => {
  console.log("404 ROUTE:", req.method, req.originalUrl);

  res.status(404).json({
    success: false,
    message: "API route not found",
    method: req.method,
    path: req.originalUrl,
  });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);

  if (err.message?.includes("not allowed by CORS")) {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

// =====================================================
// START SERVER
// =====================================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("====================================");
  console.log(`Server running on port ${PORT}`);
  console.log(`http://localhost:${PORT}`);

  console.log("Allowed Frontend Origins:");

  allowedOrigins.forEach((origin) => {
    console.log(`- ${origin}`);
  });

  console.log("====================================");
});