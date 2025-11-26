if (process.env.NODE_ENV !== "production")
    require("dotenv").config()
const PORT = process.env.PORT;
const AppError = require('./utils/AppError')
const express = require("express");
const app = express();
const cors = require("cors");
const morgan = require("morgan");

app.use(express.json());
app.use(cors());

app.use(morgan('dev'));
app.get("/api/smth", (req, res) => {
    res.send("aaaaaaaaaaaaaaaa");
})

app.use((err, req, res, next) => {
    const {message = "Something Went Wrong", status = 500} = err;
    res.status(status).send(message)
})


app.listen(PORT, () => console.log(`listening on PORT ${PORT}`));