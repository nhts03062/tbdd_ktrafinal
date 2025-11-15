const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/habits", (req, res) => {
  try {
    const habits = db
      .prepare(
        "SELECT id, name, description, active, created_at FROM habits WHERE active = 1 ORDER BY created_at DESC"
      )
      .all();

    const mappedHabits = habits.map((habit) => ({
      name: habit.name,
      title: habit.name,
      description: habit.description || "",
      active: habit.active,
    }));

    res.json(mappedHabits);
  } catch (error) {
    console.error("Error fetching habits:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/habits/all", (req, res) => {
  try {
    const habits = db
      .prepare(
        "SELECT id, name, description, active, created_at FROM habits ORDER BY created_at DESC"
      )
      .all();

    res.json(habits);
  } catch (error) {
    console.error("Error fetching all habits:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/habits", (req, res) => {
  try {
    const { name, description, active } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Name is required" });
    }

    const insert = db.prepare(
      "INSERT INTO habits (name, description, active, created_at) VALUES (?, ?, ?, ?)"
    );

    const result = insert.run(
      name.trim(),
      description || null,
      active !== undefined ? active : 1,
      Math.floor(Date.now() / 1000)
    );

    res.status(201).json({
      id: result.lastInsertRowid,
      name: name.trim(),
      description: description || null,
      active: active !== undefined ? active : 1,
      message: "Habit created successfully",
    });
  } catch (error) {
    console.error("Error creating habit:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/habits/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, active } = req.body;

    const update = db.prepare(
      "UPDATE habits SET name = ?, description = ?, active = ? WHERE id = ?"
    );

    const result = update.run(
      name || "",
      description || null,
      active !== undefined ? active : 1,
      id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.json({ message: "Habit updated successfully" });
  } catch (error) {
    console.error("Error updating habit:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/habits/:id", (req, res) => {
  try {
    const { id } = req.params;

    const deleteHabit = db.prepare("DELETE FROM habits WHERE id = ?");
    const result = deleteHabit.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.json({ message: "Habit deleted successfully" });
  } catch (error) {
    console.error("Error deleting habit:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/health", (req, res) => {
  try {
    const count = db.prepare("SELECT COUNT(*) as count FROM habits").get();
    res.json({
      status: "OK",
      message: "Server is running",
      database: "connected",
      totalHabits: count.count,
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed",
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/habits`);
  console.log(`💾 Database: ${db.name}`);
});
