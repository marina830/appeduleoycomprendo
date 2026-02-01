// db/client.ts
import * as SQLite from "expo-sqlite";
import { initDb } from "./db";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      //crea tablas ANTES de devolver la conexión
      await initDb();
      return SQLite.openDatabaseAsync("edu.db");
    })();
  }
  return dbPromise;
}
