import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { activitiesRepo, type Capacity } from "@/db/storage";

const GRADO_FIJO = "1"; // grado fijo

const CAP_LABEL: Record<Capacity, string> = {
  fluidez: "Fluidez Lectora",
  comprension: "Comprensión Lectora",
};

export default function TextosYLecturasScreen() {
  const router = useRouter();

  const [selected, setSelected] = useState<Capacity>("fluidez");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  function showPopup(title: string, message: string) {
    if (Platform.OS === "web") {
      // @ts-ignore
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  async function load(cap: Capacity) {
    setLoading(true);
    try {
      // pasar grado + capacidad
      const row = await activitiesRepo.get(GRADO_FIJO, cap);
      setText(row?.text ?? "");
    } catch (e) {
      console.error(e);
      setText("");
      showPopup("Error", "No se pudo cargar el texto de la actividad.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  async function onSave() {
    const cleaned = text.trim();

    if (!cleaned) {
      showPopup("Falta texto", "Escribí la actividad antes de grabar.");
      return;
    }

    setSaving(true);
    try {
      //  pasar grado + capacidad + texto
      await activitiesRepo.upsert(GRADO_FIJO, selected, cleaned);

      // confirmar lectura con grado + capacidad
      const row = await activitiesRepo.get(GRADO_FIJO, selected);
      const ok = (row?.text ?? "") === cleaned;

      if (ok) showPopup("Datos grabados", "La actividad se guardó correctamente.");
      else showPopup("Atención", "Se guardó, pero no se confirmó la lectura.");
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo guardar la actividad.");
    } finally {
      setSaving(false);
    }
  }

  const headerTitle = useMemo(() => CAP_LABEL[selected], [selected]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pantalla de actividades asociadas a las capacidades</Text>

      <View style={styles.card}>
        <Text style={styles.subtitle}>Capacidades</Text>

        <TouchableOpacity
          style={[styles.capBtn, selected === "fluidez" && styles.capBtnActive]}
          onPress={() => setSelected("fluidez")}
        >
          <Text style={[styles.capBtnText, selected === "fluidez" && styles.capBtnTextActive]}>
            Fluidez Lectora
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.capBtn, selected === "comprension" && styles.capBtnActive]}
          onPress={() => setSelected("comprension")}
        >
          <Text style={[styles.capBtnText, selected === "comprension" && styles.capBtnTextActive]}>
            Comprensión Lectora
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Actividad de {headerTitle}</Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Cargando…</Text>
          </View>
        ) : (
          <ScrollView style={{ width: "100%" }} contentContainerStyle={{ paddingBottom: 10 }}>
            <View style={styles.textAreaBox}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Aquí va el texto que debe agregar la docente"
                placeholderTextColor="#2d4b5c"
                multiline
                textAlignVertical="top"
                style={styles.textArea}
              />
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.btn, saving && styles.disabled]}
                onPress={onSave}
                disabled={saving}
              >
                {saving ? (
                  <View style={styles.row}>
                    <ActivityIndicator />
                    <Text style={styles.btnText}> Grabando…</Text>
                  </View>
                ) : (
                  <Text style={styles.btnText}>Grabar</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnSecondary} onPress={() => router.back()}>
                <Text style={styles.btnText}>Volver</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2E78B7",
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 18,
    color: "#0A3D62",
    textAlign: "center",
  },
  card: {
    width: "95%",
    backgroundColor: "#EAF3FB",
    borderRadius: 14,
    padding: 16,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0A3D62",
    textAlign: "center",
    marginBottom: 12,
  },
  capBtn: {
    backgroundColor: "#3B6EB0",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  capBtnActive: {
    borderWidth: 2,
    borderColor: "#0A3D62",
  },
  capBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  capBtnTextActive: {},
  sectionTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "800",
    color: "#0A3D62",
    marginBottom: 10,
  },
  textAreaBox: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(10,61,98,0.25)",
    backgroundColor: "rgba(255,255,255,0.8)",
    minHeight: 220,
  },
  textArea: {
    padding: 14,
    minHeight: 220,
    color: "#0A3D62",
    fontSize: 15,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
    justifyContent: "center",
  },
  btn: {
    flex: 1,
    backgroundColor: "#39c0f1",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnSecondary: {
    flex: 1,
    backgroundColor: "#3B6EB0",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  disabled: { opacity: 0.7 },
  loadingBox: { alignItems: "center", paddingVertical: 24 },
  loadingText: { marginTop: 8, color: "#0A3D62", fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center" },
});
