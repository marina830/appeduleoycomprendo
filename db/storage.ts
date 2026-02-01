import * as SQLite from "expo-sqlite";
import { getDb } from "@/db/client";

export type Student = {
  id: string;
  name: string;
  grade?: string;
  username?: string | null;
  password?: string | null;
};

/*async function getDb() {
  return SQLite.openDatabaseAsync("edu.db");
}*/

export const studentsRepo = {
  async seedGrade(grade: string, count = 27) {
    const db = await getDb();

    const students: Student[] = Array.from({ length: count }, (_, i) => ({
      id: `${grade}-${i + 1}`,
      name: `Estudiante ${i + 1}`,
      grade,
      username: null,
      password: null,
    }));

    await db.runAsync("DELETE FROM students WHERE grade = ?", [grade]);

    for (const s of students) {
      await db.runAsync(
        "INSERT INTO students (id, grade, name, username, password) VALUES (?, ?, ?, ?, ?)",
        [s.id, grade, s.name, s.username ?? null, s.password ?? null]
      );
    }

    return students;
  },

  async listByGrade(grade: string): Promise<Student[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<Student>(
      "SELECT id, name, grade FROM students WHERE grade = ? ORDER BY name",
      [grade]
    );
    return rows ?? [];
  },

  async getById(id: string): Promise<Student | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<Student>(
      "SELECT id, name, grade, username, password FROM students WHERE id = ? LIMIT 1",
      [id]
    );
    return row ?? null;
  },

  async create(grade: string) {
  const db = await getDb();

  // Buscar el siguiente número para ese grado:
  const rows = await db.getAllAsync<{ id: string }>(
    "SELECT id FROM students WHERE grade = ?",
    [grade]
  );

  let next = 1;
  if (rows && rows.length > 0) {
    const nums = rows
      .map((r) => {
        const parts = String(r.id).split("-");
        const n = Number(parts[1]);
        return Number.isFinite(n) ? n : 0;
      })
      .filter((n) => n > 0);
    next = (nums.length ? Math.max(...nums) : 0) + 1;
  }

  const id = `${grade}-${next}`;
  const name = `Estudiante ${next}`;

  await db.runAsync(
    "INSERT INTO students (id, grade, name, username, password) VALUES (?, ?, ?, ?, ?)",
    [id, grade, name, null, null]
  );

  return id;
},

async findByCredentials(username: string, password: string) {
  const db = await getDb();
  const row = await db.getFirstAsync<Student & { username?: string | null; password?: string | null }>(
    "SELECT id, name, grade, username, password FROM students WHERE username = ? AND password = ? LIMIT 1",
    [username, password]
  );
  return row ?? null;
},


  // ✅ NUEVO: guarda nombre/usuario/clave para un estudiante
  async updateCredentials(
    id: string,
    data: { name: string; username: string; password: string }
  ) {
    const db = await getDb();
    await db.runAsync(
      `UPDATE students
       SET name = ?, username = ?, password = ?
       WHERE id = ?`,
      [data.name, data.username, data.password, id]
    );
    return true;
  },
};

export type Capacity = "fluidez" | "comprension";

export type Activity = {
  grade: string;
  capacity: Capacity;
  text: string;
  updatedAt?: number; //  era string, lo alineamos con db.ts (INTEGER)
};

export const activitiesRepo = {
  async init() {
    const db = await getDb();
    await db.runAsync(`
      CREATE TABLE IF NOT EXISTS activities (
        grade TEXT NOT NULL,
        capacity TEXT NOT NULL,
        text TEXT NOT NULL,
        updatedAt INTEGER NOT NULL,
        PRIMARY KEY (grade, capacity)
      )
    `);
  },

  async getByGradeAndCapacity(
    grade: string,
    capacity: Capacity
  ): Promise<Activity | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<Activity>(
      `
      SELECT grade, capacity, text, updatedAt
      FROM activities
      WHERE grade = ? AND capacity = ?
      LIMIT 1
      `,
      [grade, capacity]
    );
    return row ?? null;
  },

  //alias para que tu pantalla pueda llamar activitiesRepo.get(...)
  async get(grade: string, capacity: Capacity): Promise<Activity | null> {
    return this.getByGradeAndCapacity(grade, capacity);
  },

  async save(grade: string, capacity: Capacity, text: string): Promise<void> {
    const db = await getDb();
    const now = Date.now(); 
    await db.runAsync(
      `
      INSERT INTO activities (grade, capacity, text, updatedAt)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(grade, capacity)
      DO UPDATE SET
        text = excluded.text,
        updatedAt = excluded.updatedAt
      `,
      [grade, capacity, text, now]
    );
  },

  async upsert(grade: string, capacity: Capacity, text: string): Promise<void> {
    return this.save(grade, capacity, text);
  },
};
  // ==============================
// Repo nuevo: submissionsRepo
// Guarda entrega del alumno por capacidad (foto/audio) y PISA si ya existe.
// PK compuesta: (studentId, capacity)
// ==============================

export type Submission = {
  studentId: string;
  capacity: "fluidez" | "comprension";
  photoUri?: string | null;
  audioUri?: string | null;
  updatedAt?: number;
};

export const submissionsRepo = {
  async init() {
    const db = await getDb();
    await db.runAsync(`
      CREATE TABLE IF NOT EXISTS submissions (
        studentId TEXT NOT NULL,
        capacity TEXT NOT NULL,
        photoUri TEXT,
        audioUri TEXT,
        updatedAt INTEGER NOT NULL,
        PRIMARY KEY (studentId, capacity)
      )
    `);
  },

  async get(studentId: string, capacity: "fluidez" | "comprension"): Promise<Submission | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<Submission>(
      `SELECT studentId, capacity, photoUri, audioUri, updatedAt
       FROM submissions
       WHERE studentId = ? AND capacity = ?
       LIMIT 1`,
      [studentId, capacity]
    );
    return row ?? null;
  },

  async upsert(
    studentId: string,
    capacity: "fluidez" | "comprension",
    data: { photoUri?: string | null; audioUri?: string | null }
  ): Promise<void> {
    const db = await getDb();
    const now = Date.now();

    await db.runAsync(
      `
      INSERT INTO submissions (studentId, capacity, photoUri, audioUri, updatedAt)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(studentId, capacity)
      DO UPDATE SET
        photoUri = excluded.photoUri,
        audioUri = excluded.audioUri,
        updatedAt = excluded.updatedAt
      `,
      [studentId, capacity, data.photoUri ?? null, data.audioUri ?? null, now]
    );
  },
};
