if (process.env.NODE_ENV !== "production") require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const pool = require("./config/db");
const AppError = require("./utils/AppError");

const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not defined");
if (!process.env.JWT_REFRESH_SECRET) throw new Error("JWT_REFRESH_SECRET is not defined");

app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173", credentials: true }));
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);

app.get("/api/smth", (req, res) => res.send("aaaaaaaaaaaaaaaa"));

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
