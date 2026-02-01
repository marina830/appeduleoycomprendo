// db.ts
import * as SQLite from "expo-sqlite";

export async function initDb() {
  console.log("initDb() start");

  const db = await SQLite.openDatabaseAsync("edu.db");

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY NOT NULL,
      grade TEXT NOT NULL,
      name TEXT NOT NULL,
      username TEXT,
      password TEXT
    );

    CREATE TABLE IF NOT EXISTS assessments (
      studentId TEXT PRIMARY KEY NOT NULL,
      entonacion TEXT NOT NULL,
      pausa TEXT NOT NULL,
      intensidad TEXT NOT NULL,
      velocidad TEXT NOT NULL,
      precision TEXT NOT NULL,
      comprension TEXT NOT NULL,
      updatedAt INTEGER NOT NULL
    );
  `);

  // si activities existe sin la columna grade, la recreamos
  const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(activities);`);
  const colNames = (cols ?? []).map((c) => c.name);

  const hasGrade = colNames.includes("grade");
  const hasCapacity = colNames.includes("capacity");
  const hasText = colNames.includes("text");

  if (cols.length > 0 && (!hasGrade || !hasCapacity || !hasText)) {
    // Tabla vieja con otro schema -> en dev la tiramos y recreamos
    await db.execAsync(`DROP TABLE IF EXISTS activities;`);
  }

  // Schema correcto 
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS activities (
      grade TEXT NOT NULL,
      capacity TEXT NOT NULL,
      text TEXT NOT NULL,
      updatedAt INTEGER NOT NULL,
      PRIMARY KEY (grade, capacity)
    );
  `);

  console.log("initDb() done");
  return true;
}
