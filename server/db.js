const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "habits.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    active INTEGER DEFAULT 1,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );
`);

const count = db.prepare("SELECT COUNT(*) as count FROM habits").get();
if (count.count === 0) {
  const insert = db.prepare(
    "INSERT INTO habits (name, description, active, created_at) VALUES (?, ?, ?, ?)"
  );

  const sampleHabits = [
    ["Tập thể dục 30 phút", "Tập thể dục mỗi ngày để giữ sức khỏe", 1],
    ["Thiền 10 phút", "Thiền định để giảm stress và tăng tập trung", 1],
    ["Viết nhật ký", "Ghi lại những suy nghĩ và cảm xúc trong ngày", 1],
    ["Học tiếng Anh", "Học 20 từ vựng mới mỗi ngày", 1],
    ["Ngủ đủ 8 giờ", "Đảm bảo ngủ đủ giấc để có sức khỏe tốt", 1],
  ];

  const insertMany = db.transaction((habits) => {
    for (const habit of habits) {
      insert.run(...habit, Math.floor(Date.now() / 1000));
    }
  });

  insertMany(sampleHabits);
}

module.exports = db;
