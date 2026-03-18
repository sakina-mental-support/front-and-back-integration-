const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// ================= SECURITY & PERFORMANCE =================
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

app.use(helmet());

// Limit requests to 100 per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: { success: false, message: "Too many requests from this IP, please try again after 15 minutes" }
});
app.use(limiter);

// ================= MIDDLEWARES =================
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// ================= ROUTES =================
const userRoutes = require("./routes/userRoutes");
const surveyRoutes = require("./routes/surveyRoutes");
const moodRoutes = require("./routes/moodRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");

app.use("/api/exercises", exerciseRoutes);
app.use("/api/moods", moodRoutes);
app.use("/api/users", userRoutes);
app.use("/api/surveys", surveyRoutes);

// ================= ROOT ROUTE =================
app.get("/", (req, res) => {
  res.send("Sakina Backend is running 🚀");
});

// ================= GLOBAL ERROR HANDLER =================
// ⚠️ لازم ييجي بعد كل الـ routes
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

// ================= MONGODB CONNECTION =================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("MongoDB Error ❌", err));

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});