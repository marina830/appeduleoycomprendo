export type Student = {
  id: string;
  name: string;
  grade?: string;
  username?: string | null;
  password?: string | null;
};

const mem = new Map<string, Student>();

export const studentsRepo = {
  async seedGrade(grade: string, count = 27) {
    for (const [key, value] of mem.entries()) {
      if (value.grade === grade) mem.delete(key);
    }

    const students: Student[] = Array.from({ length: count }, (_, i) => ({
      id: `${grade}-${i + 1}`,
      name: `Estudiante ${i + 1}`,
      grade,
      username: null,
      password: null,
    }));

    for (const s of students) mem.set(s.id, s);

    return students;
  },

  async listByGrade(grade: string): Promise<Student[]> {
    return Array.from(mem.values())
      .filter((s) => s.grade === grade)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async getById(id: string): Promise<Student | null> {
    return mem.get(id) ?? null;
  },

  async create(grade: string) {
  const items = Array.from(mem.values()).filter((s) => s.grade === grade);

  const nums = items
    .map((s) => {
      const parts = String(s.id).split("-");
      const n = Number(parts[1]);
      return Number.isFinite(n) ? n : 0;
    })
    .filter((n) => n > 0);

  const next = (nums.length ? Math.max(...nums) : 0) + 1;

  const id = `${grade}-${next}`;
  mem.set(id, {
    id,
    grade,
    name: `Estudiante ${next}`,
    username: null,
    password: null,
  });

  return id;
},

async findByCredentials(username: string, password: string) {
  const u = username;
  const p = password;

  const all = Array.from(mem.values()) as any[];
  const found = all.find((s) => (s.username ?? "") === u && (s.password ?? "") === p);
  return found ?? null;
},


  // simula guardado en web (memoria)
  async updateCredentials(
    id: string,
    data: { name: string; username: string; password: string }
  ) {
    const current = mem.get(id);
    if (!current) return false;

    mem.set(id, {
      ...current,
      name: data.name,
      username: data.username,
      password: data.password,
    });

    return true;
  },
};

export type Capacity = "fluidez" | "comprension";

export type Activity = {
  capacity: Capacity;
  text: string;
  updatedAt: number;
};

const activitiesMem = new Map<Capacity, Activity>();

export const activitiesRepo = {
  async get(capacity: Capacity): Promise<Activity | null> {
    return activitiesMem.get(capacity) ?? null;
  },

  async upsert(capacity: Capacity, text: string): Promise<boolean> {
    activitiesMem.set(capacity, { capacity, text, updatedAt: Date.now() });
    return true;
  },
};

export type Submission = {
  studentId: string;
  capacity: "fluidez" | "comprension";
  photoUri?: string | null;
  audioUri?: string | null;
  updatedAt?: number;
};

const submissionsMem = new Map<string, Submission>();

export const submissionsRepo = {
  async init() {},

  async get(studentId: string, capacity: "fluidez" | "comprension") {
    return submissionsMem.get(`${studentId}:${capacity}`) ?? null;
  },

  async upsert(
    studentId: string,
    capacity: "fluidez" | "comprension",
    data: { photoUri?: string | null; audioUri?: string | null }
  ) {
    submissionsMem.set(`${studentId}:${capacity}`, {
      studentId,
      capacity,
      photoUri: data.photoUri ?? null,
      audioUri: data.audioUri ?? null,
      updatedAt: Date.now(),
    });
  },
};
