import { useState, useEffect, useCallback } from "react";
import db from "../db";

export interface Habit {
  id: number;
  title: string;
  description: string | null;
  active: number;
  done_today: number;
  created_at: number;
}

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHabits = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      const result = db.getAllSync<Habit>(
        "SELECT * FROM habits ORDER BY created_at DESC;"
      );
      setHabits(result);
      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const addHabit = useCallback(
    (title: string, description: string = "") => {
      try {
        db.runSync(
          "INSERT INTO habits (title, description, active, done_today, created_at) VALUES (?, ?, ?, ?, ?);",
          [title, description || null, 1, 0, Date.now()]
        );
        loadHabits();
        return Promise.resolve(true);
      } catch (err: any) {
        setError(err.message);
        return Promise.resolve(false);
      }
    },
    [loadHabits]
  );

  const updateHabit = useCallback(
    (id: number, title: string, description: string = "") => {
      try {
        db.runSync(
          "UPDATE habits SET title = ?, description = ? WHERE id = ?;",
          [title, description || null, id]
        );
        loadHabits();
        return Promise.resolve(true);
      } catch (err: any) {
        setError(err.message);
        return Promise.resolve(false);
      }
    },
    [loadHabits]
  );

  const toggleDoneToday = useCallback(
    (id: number) => {
      try {
        db.runSync(
          "UPDATE habits SET done_today = CASE WHEN done_today = 1 THEN 0 ELSE 1 END WHERE id = ?;",
          [id]
        );
        loadHabits();
      } catch (err: any) {
        setError(err.message);
      }
    },
    [loadHabits]
  );

  const deleteHabit = useCallback(
    (id: number) => {
      try {
        const existing = db.getAllSync<{ id: number }>(
          "SELECT id FROM habits WHERE id = ?;",
          [id]
        );

        if (existing.length === 0) {
          console.warn(`Habit with id ${id} not found`);
          return Promise.resolve(false);
        }

        db.runSync("DELETE FROM habits WHERE id = ?;", [id]);
        console.log(`✅ Deleted habit with id: ${id}`);

        loadHabits();
        return Promise.resolve(true);
      } catch (err: any) {
        console.error("❌ Error deleting habit:", err);
        setError(err.message);
        return Promise.resolve(false);
      }
    },
    [loadHabits]
  );

  const searchHabits = useCallback(
    (searchText: string, showActiveOnly: boolean = false) => {
      loadHabits();
    },
    [loadHabits]
  );

  const importHabits = useCallback(
    async (apiHabits: any[]) => {
      let added = 0;
      let skipped = 0;

      if (apiHabits.length === 0) {
        return { added: 0, skipped: 0 };
      }

      try {
        for (const apiHabit of apiHabits) {
          const title = apiHabit.name || apiHabit.title || "";
          const active = apiHabit.active !== undefined ? apiHabit.active : 1;

          const existing = db.getAllSync<{ id: number }>(
            "SELECT id FROM habits WHERE title = ?;",
            [title]
          );

          if (existing.length > 0) {
            skipped++;
          } else {
            try {
              db.runSync(
                "INSERT INTO habits (title, description, active, done_today, created_at) VALUES (?, ?, ?, ?, ?);",
                [title, apiHabit.description || null, active, 0, Date.now()]
              );
              added++;
            } catch (err) {
              skipped++;
            }
          }
        }
        loadHabits();
        return { added, skipped };
      } catch (err: any) {
        setError(err.message);
        return { added, skipped };
      }
    },
    [loadHabits]
  );

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  return {
    habits,
    loading,
    error,
    loadHabits,
    addHabit,
    updateHabit,
    toggleDoneToday,
    deleteHabit,
    searchHabits,
    importHabits,
  };
};
