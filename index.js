const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

const users = new Map();

// Homepage
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// Create New User
app.post("/api/users", (req, res) => {
  const { username } = req.body;

  if (typeof username !== "string" || !username.trim()) {
    return res.json({ error: "Username is required" });
  }

  const user = {
    username: username.trim(),
    _id: crypto.randomBytes(12).toString("hex"),
    log: []
  };

  users.set(user._id, user);

  res.json({
    username: user.username,
    _id: user._id
  });
});

// Get All Users
app.get("/api/users", (req, res) => {
  const allUsers = Array.from(users.values()).map(user => ({
    username: user.username,
    _id: user._id
  }));

  res.json(allUsers);
});

// Add Exercise
app.post("/api/users/:_id/exercises", (req, res) => {
  const user = users.get(req.params._id);

  if (!user) {
    return res.json({ error: "User not found" });
  }

  const { description, duration, date } = req.body;

  const exerciseDate = date
    ? new Date(date)
    : new Date();

  const exerciseDuration = Number(duration);

  if (
    typeof description !== "string" ||
    !description.trim() ||
    !duration ||
    !Number.isFinite(exerciseDuration) ||
    exerciseDuration <= 0 ||
    isNaN(exerciseDate.getTime())
  ) {
    return res.json({ error: "Invalid exercise data" });
  }

  const exercise = {
    description: description,
    duration: exerciseDuration,
    date: exerciseDate.toDateString()
  };

  user.log.push(exercise);

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date,
    _id: user._id
  });
});

// Get Exercise Logs
app.get("/api/users/:_id/logs", (req, res) => {
  const user = users.get(req.params._id);

  if (!user) {
    return res.json({ error: "User not found" });
  }

  const { from, to, limit } = req.query;

  let logs = [...user.log];

  // Filter by starting date
  if (from) {
    logs = logs.filter(exercise =>
      new Date(exercise.date) >= new Date(from)
    );
  }

  // Filter by ending date
  if (to) {
    logs = logs.filter(exercise =>
      new Date(exercise.date) <= new Date(to)
    );
  }

  // Limit results
  if (limit) {
    logs = logs.slice(0, Number(limit));
  }

  res.json({
    username: user.username,
    count: logs.length,
    _id: user._id,
    log: logs
  });
});

// Start Server
app.listen(port, () => {
  console.log("Your app is listening on port " + port);
});