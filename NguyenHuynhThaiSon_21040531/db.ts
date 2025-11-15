import * as SQLite from "expo-sqlite";

// Mở kết nối database
const db = SQLite.openDatabaseSync("habits.db");

export default db;
