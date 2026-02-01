import { useEffect, useState, useCallback } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";
import { studentsRepo, Student } from "@/db/storage";

export default function EstudiantesScreen() {
  const { grado } = useLocalSearchParams<{ grado: string }>();
  const gradeStr = String(grado ?? "1");

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await studentsRepo.listByGrade(gradeStr);
      setStudents(rows);
    } finally {
      setLoading(false);
    }
  }, [gradeStr]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleSeed = async () => {
    setLoading(true);
    try {
      await studentsRepo.seedGrade(gradeStr, 27);
      await loadStudents();
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reiniciar lista",
      "Esto volverá a crear los 27 estudiantes del grado. ¿Continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Sí, reiniciar", style: "destructive", onPress: handleSeed },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Estudiantes - Grado {gradeStr}</Text>

      {students.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Todavía no hay estudiantes cargados.</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={handleSeed} disabled={loading}>
            <Text style={styles.primaryButtonText}>
              {loading ? "Creando..." : "Crear lista (27 estudiantes)"}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleReset} disabled={loading}>
            <Text style={styles.secondaryButtonText}>
              {loading ? "Procesando..." : "Reiniciar lista"}
            </Text>
          </TouchableOpacity>

          <FlatList
            data={students}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 30 }}
            renderItem={({ item }) => (
              <Link
                href={`/docente/panel/grados/${gradeStr}/estudiantes/${item.id}`}
                asChild
              >
                <TouchableOpacity style={styles.card}>
                  <Text style={styles.cardText}>{item.name}</Text>
                </TouchableOpacity>
              </Link>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2E78B7", paddingTop: 50, paddingHorizontal: 10 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 14,
    color: "#0A3D62",
    textAlign: "center",
  },

  emptyBox: {
    backgroundColor: "#EAF3FB",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    gap: 12,
  },
  emptyText: { color: "#0A3D62", fontWeight: "600" },

  primaryButton: {
    backgroundColor: "#6DD5FA",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  primaryButtonText: { color: "#0A3D62", fontWeight: "bold" },

  secondaryButton: {
    backgroundColor: "#DDEAF6",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  secondaryButtonText: { color: "#0A3D62", fontWeight: "bold" },

  card: { width: "100%", paddingVertical: 16, borderRadius: 12, backgroundColor: "#EAF3FB", marginBottom: 10 },
  cardText: { textAlign: "center", fontWeight: "bold", color: "#0A3D62" },
});


