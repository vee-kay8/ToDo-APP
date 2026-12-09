const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { query, healthCheck } = require("./db");

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use(morgan("tiny"));

app.get("/health", async (_req, res) => {
  try {
    await healthCheck();
    res.status(200).json({ status: "ok", service: "todo-api" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Database unavailable" });
  }
});

app.get("/api/tasks", async (_req, res) => {
  try {
    const result = await query(
      "SELECT id, title, description, completed, created_at, updated_at FROM tasks ORDER BY created_at DESC"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
});

app.post("/api/tasks", async (req, res) => {
  const { title, description = "" } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const result = await query(
      "INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING id, title, description, completed, created_at, updated_at",
      [title.trim(), description.trim()]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create task" });
  }
});

app.patch("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, completed } = req.body;

  try {
    const existing = await query("SELECT * FROM tasks WHERE id = $1", [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    const current = existing.rows[0];
    const nextTitle = typeof title === "string" ? title.trim() : current.title;
    const nextDescription =
      typeof description === "string" ? description.trim() : current.description;
    const nextCompleted =
      typeof completed === "boolean" ? completed : current.completed;

    if (!nextTitle) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }

    const result = await query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           completed = $3,
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, title, description, completed, created_at, updated_at`,
      [nextTitle, nextDescription, nextCompleted, id]
    );

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update task" });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query("DELETE FROM tasks WHERE id = $1", [id]);
    if (!result.rowCount) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete task" });
  }
});

module.exports = app;
