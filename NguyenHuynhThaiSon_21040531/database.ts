import db from "./db";

export const initDatabase = async (): Promise<void> => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS habits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        active INTEGER DEFAULT 1,
        done_today INTEGER DEFAULT 0,
        created_at INTEGER
      );
    `);

    const result = db.getAllSync<{ count: number }>(
      "SELECT COUNT(*) as count FROM habits;"
    );
    const count = result[0]?.count || 0;

    if (count === 0) {
      // Seed sample data
      const now = Date.now();
      const sampleHabits = [
        ["Uống 2 lít nước", "Uống đủ nước mỗi ngày để giữ sức khỏe", 1, 0, now],
        [
          "Đi bộ 15 phút",
          "Đi bộ 15 phút mỗi ngày để rèn luyện sức khỏe",
          1,
          0,
          now,
        ],
        ["Đọc sách 30 phút", "Đọc sách để mở rộng kiến thức", 1, 0, now],
      ];

      sampleHabits.forEach((habit) => {
        db.runSync(
          "INSERT INTO habits (title, description, active, done_today, created_at) VALUES (?, ?, ?, ?, ?);",
          habit
        );
      });
    }
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
};
