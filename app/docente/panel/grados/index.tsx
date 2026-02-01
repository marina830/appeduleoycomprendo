import { Link, useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Platform,
} from "react-native";
import { studentsRepo, submissionsRepo, type Student } from "@/db/storage";

const GRADO_FIJO = "1";

export default function GradosScreen() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  //  mapa { [studentId]: true/false } para saber si tiene entregas
  const [hasSubmission, setHasSubmission] = useState<Record<string, boolean>>(
    {}
  );

  function showPopup(title: string, message: string) {
    if (Platform.OS === "web") {
      // @ts-ignore
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  // carga si cada estudiante tiene al menos 1 entrega (fluidez o comprension)
  const loadSubmissionsFlags = useCallback(async (list: Student[]) => {
    try {
      // Asegura tabla (por si todavía no se creó en este dispositivo)
      await submissionsRepo.init();

      const entries = await Promise.all(
        (list ?? []).map(async (s) => {
          const flu = await submissionsRepo.get(s.id, "fluidez");
          const comp = await submissionsRepo.get(s.id, "comprension");

          const has =
            !!(flu?.photoUri || flu?.audioUri) ||
            !!(comp?.photoUri || comp?.audioUri);

          return [s.id, has] as const;
        })
      );

      const map: Record<string, boolean> = {};
      for (const [id, has] of entries) map[id] = has;

      setHasSubmission(map);
    } catch (e) {
      console.error("loadSubmissionsFlags error:", e);
      // Si falla, no rompemos la lista: solo dejamos sin íconos.
      setHasSubmission({});
    }
  }, []);

  async function refresh() {
    setLoading(true);
    try {
      const list = await studentsRepo.listByGrade(GRADO_FIJO);
      const safeList = list ?? [];
      setStudents(safeList);

      // luego de cargar alumnos, calculamos flags
      await loadSubmissionsFlags(safeList);
    } catch (e) {
      console.error(e);
      setStudents([]);
      setHasSubmission({});
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function crearNuevoEstudiante() {
    setCreating(true);
    try {
      const newId = await studentsRepo.create(GRADO_FIJO);
      await refresh();

      router.push(
        `/docente/panel/grados/${GRADO_FIJO}/estudiantes/${encodeURIComponent(
          newId
        )}`
      );
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo crear el estudiante.");
    } finally {
      setCreating(false);
    }
  }

  async function cargarPlantilla27() {
    setLoading(true);
    try {
      await studentsRepo.seedGrade(GRADO_FIJO, 27);
      await refresh();
      showPopup("Listo", "Se cargaron 27 estudiantes.");
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo cargar la plantilla.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Estudiantes - Grado {GRADO_FIJO}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, creating && styles.disabled]}
          onPress={crearNuevoEstudiante}
          disabled={creating}
        >
          <Text style={styles.actionBtnText}>
            {creating ? "Creando…" : "Nuevo estudiante"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtnSecondary, loading && styles.disabled]}
          onPress={cargarPlantilla27}
          disabled={loading}
        >
          <Text style={styles.actionBtnText}>Cargar 27</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.loadingText}>Cargando…</Text>
        </View>
      ) : students.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Todavía no hay estudiantes</Text>
          <Text style={styles.emptyText}>
            Tocá “Nuevo estudiante” para crear uno y cargar sus datos.
          </Text>
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item }) => {
            const showCheck = !!hasSubmission[item.id];

            return (
              <Link
                href={`/docente/panel/grados/${GRADO_FIJO}/estudiantes/${encodeURIComponent(
                  item.id
                )}`}
                asChild
              >
                <TouchableOpacity style={styles.card}>
                  <Text style={styles.cardText}>{item.name}</Text>

                  {/* ícono “entregado” */}
                  {showCheck && (
                    <Text style={styles.checkIcon} accessibilityLabel="Entregado">
                      ✅
                    </Text>
                  )}
                </TouchableOpacity>
              </Link>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2E78B7",
    paddingTop: 50,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0A3D62",
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: "#39c0f1",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  actionBtnSecondary: {
    width: 120,
    backgroundColor: "#EAF3FB",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  actionBtnText: {
    color: "#0A3D62",
    fontWeight: "bold",
  },
  disabled: {
    opacity: 0.7,
  },
  center: {
    alignItems: "center",
    paddingTop: 20,
  },
  loadingText: {
    marginTop: 8,
    color: "#0A3D62",
    fontWeight: "600",
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "bold",
    color: "#0A3D62",
  },
  emptyText: {
    marginTop: 6,
    color: "#0A3D62",
    textAlign: "center",
  },

  //  card en row para poder poner el ícono a la derecha
  card: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#EAF3FB",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  cardText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#0A3D62",
  },

  // estilo del ícono
  checkIcon: {
    position: "absolute",
    right: 14,
    fontSize: 18,
  },
});
