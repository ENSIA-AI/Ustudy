if (process.env.NODE_ENV !== "production") require("dotenv").config({ path: require('path').resolve(__dirname, '../.env') });

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const pool = require("./config/db");
const AppError = require("./utils/AppError");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");


const authRoutes = require("./routes/authRoutes");
const communityRoutes = require("./routes/communityRoutes");
const postRoutes = require("./routes/postRoutes");
const courseRoutes = require("./routes/courseRoutes");
const userRoutes = require("./routes/userRoutes");
const eventRoutes = require("./routes/eventRoutes");
const groupRoutes = require("./routes/groupRoutes");
const moderationService = require("./services/moderationService");

moderationService.init();

const requiredEnvVars = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DB_USER', 'DB_PASSWORD', 'DB_HOST', 'DB_PORT', 'DB_NAME'];
requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} is not defined`);
  }
});

if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

if (process.env.JWT_REFRESH_SECRET.length < 32) {
  throw new Error('JWT_REFRESH_SECRET must be at least 32 characters');
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: "Too many requests from this IP, please try again after 15 minutes" }
});

app.use("/api/auth/login", limiter);
app.use("/api/auth/signup", limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb' }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173", credentials: true }));
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/groups", groupRoutes);

app.get("/", (req, res) => res.status(200).send("API is running"));

async function testDb() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("Connected to database!");
    console.log("Current time:", result.rows[0].now);
  } catch (err) {
    console.error("Failed to connect:", err.message);
  }
}
testDb();

app.use((err, req, res, next) => {
  const { message = "Something Went Wrong", status = 500 } = err;
  res.status(status).json({ error: message });
});

app.listen(PORT, () => console.log(`Listening on PORT ${PORT}`));
