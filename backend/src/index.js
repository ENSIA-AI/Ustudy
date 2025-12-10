if (process.env.NODE_ENV !== "production")
    require("dotenv").config()
const PORT = process.env.PORT;
const AppError = require('./utils/AppError')
const express = require("express");
const app = express();
const cors = require("cors");
const morgan = require("morgan");
const pool = require('./config/db')

app.use(express.json());
app.use(cors());

app.use(morgan('dev'));
app.get("/api/smth", (req, res) => {
    res.send("aaaaaaaaaaaaaaaa");
})

async function testDb() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log("Connected to database!");
    console.log("Current time:", result.rows[0].now);
  } catch (err) {
    console.error("Failed to connect:", err.message);
  } finally {
    pool.end(); 
  }
}

testDb();


app.use((err, req, res, next) => {
    const {message = "Something Went Wrong", status = 500} = err;
    res.status(status).send(message)
})


app.listen(3000, () => console.log(`listening on PORT 3000`));