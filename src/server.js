// src/server.js
require("dotenv").config();               // loads .env
const path = require("path");
const express = require("express");
const morgan = require("morgan");
const { connect } = require("./db/mongo");
const gamesRouter = require("./routes/games");
const imagesRouter = require("./routes/images");

const app = express();

// middleware
app.use(morgan("dev"));                   // logs requests
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/static", express.static(path.join(__dirname, "public")));

// view engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/games", gamesRouter);
app.use("/images", imagesRouter);
app.get("/", (req, res) => res.redirect("/games"));

// routes
app.get("/", (req, res) => {
  res.send("<h2>Steam Explorer is running ✅</h2>");
});

// later we’ll add:
// const gamesRouter = require("./routes/games");
// const imagesRouter = require("./routes/images");
// app.use("/games", gamesRouter);
// app.use("/images", imagesRouter);

const port = process.env.PORT || 3000;

// connect to mongo, then start server
connect()
  .then(() => {
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MongoDB:", err);
    process.exit(1);
  });
