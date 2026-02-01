import { useEffect, useMemo, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router"; // ✅ CAMBIO: se agrega useRouter para el botón Volver
import { studentsRepo, submissionsRepo } from "@/db/storage";
import { Picker } from "@react-native-picker/picker";

// ✅ NUEVO: reproductor de audio (mínimo cambio)
import { Audio } from "expo-av";

type Student = {
  id: string;
  name: string;
  grade?: string;
  username?: string | null;
  password?: string | null;
};

type Estado = "En proceso" | "Pendiente" | "Logrado";
type VF = "Verdadero" | "Falso";

export default function AlumnoScreen() {
  const router = useRouter(); // ✅ CAMBIO: para volver atrás
  const { alumno } = useLocalSearchParams<{ alumno: string }>();
  const studentId = useMemo(() => String(alumno ?? ""), [alumno]);

  const [student, setStudent] = useState<Student | null>(null);

  const [form, setForm] = useState({
    nombre: "",
    usuario: "",
    clave: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fluidez lectora
  const [fluidez, setFluidez] = useState<{
    entonacion: Estado;
    pausa: Estado;
    intensidad: Estado;
    velocidad: Estado;
    precision: Estado;
  }>({
    entonacion: "En proceso",
    pausa: "Pendiente",
    intensidad: "Logrado",
    velocidad: "En proceso",
    precision: "Logrado",
  });

  // Comprensión lectora (V/F)
  const [comprensionVF, setComprensionVF] = useState<VF>("Verdadero");

  // =========================
  // ✅ Submissions
  // =========================
  const [photoUri, setPhotoUri] = useState<string | null>(null); // comprension
  const [audioUri, setAudioUri] = useState<string | null>(null); // fluidez

  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Audio player state
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // ✅ Popup que funciona en iOS/Android y también en Web
  function showPopup(title: string, message: string) {
    if (Platform.OS === "web") {
      // @ts-ignore
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  async function loadStudent() {
    if (!studentId) return;

    setIsLoading(true);
    try {
      const s = await studentsRepo.getById(studentId);
      setStudent(s);

      setForm({
        nombre: s?.name ?? "",
        usuario: s?.username ?? "",
        clave: s?.password ?? "",
      });
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo cargar el estudiante.");
    } finally {
      setIsLoading(false);
    }
  }

  // ✅ carga entregas del alumno
  async function loadSubmissions() {
    if (!studentId) return;

    setLoadingSubmissions(true);
    try {
      // asegura tabla (por si aún no se creó en este dispositivo)
      await submissionsRepo.init();

      const flu = await submissionsRepo.get(studentId, "fluidez");
      const comp = await submissionsRepo.get(studentId, "comprension");

      setAudioUri(flu?.audioUri ?? null);
      setPhotoUri(comp?.photoUri ?? null);
    } catch (e) {
      console.error("Error loading submissions:", e);
      // NO mostramos popup como error crítico: solo dejamos sin entregas
      setAudioUri(null);
      setPhotoUri(null);
    } finally {
      setLoadingSubmissions(false);
    }
  }

  useEffect(() => {
    loadStudent();
    loadSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  // ✅ limpiar audio al salir
  useEffect(() => {
    return () => {
      (async () => {
        try {
          if (soundRef.current) {
            await soundRef.current.unloadAsync();
            soundRef.current = null;
          }
        } catch {}
      })();
    };
  }, []);

  const EstadoPicker = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: Estado;
    onChange: (v: Estado) => void;
  }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={value}
          onValueChange={(v) => onChange(v as Estado)}
        >
          <Picker.Item label="En proceso" value="En proceso" />
          <Picker.Item label="Pendiente" value="Pendiente" />
          <Picker.Item label="Logrado" value="Logrado" />
        </Picker>
      </View>
    </View>
  );

  const VFPicker = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: VF;
    onChange: (v: VF) => void;
  }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerBox}>
        <Picker selectedValue={value} onValueChange={(v) => onChange(v as VF)}>
          <Picker.Item label="Verdadero" value="Verdadero" />
          <Picker.Item label="Falso" value="Falso" />
        </Picker>
      </View>
    </View>
  );

  async function guardarDatosBasicos() {
    if (!studentId) return;

    const nombre = form.nombre.trim();
    const usuario = form.usuario.trim();
    const clave = form.clave.trim();

    if (!nombre || !usuario || !clave) {
      showPopup("Faltan datos", "Completá Nombre, Usuario y Clave.");
      return;
    }

    setIsSaving(true);

    try {
      console.log("→ Click Guardar datos:", { studentId, nombre, usuario });

      // 1) guardar
      const ok = await studentsRepo.updateCredentials(studentId, {
        name: nombre,
        username: usuario,
        password: clave,
      });

      console.log("→ updateCredentials result:", ok);

      if (!ok) {
        showPopup(
          "Atención",
          "No se pudo guardar. Revisá que el estudiante exista."
        );
        return;
      }

      // 2) re-leer para confirmar que quedó grabado
      const s = await studentsRepo.getById(studentId);
      console.log("→ getById after save:", s);

      const persisted =
        (s?.name ?? "") === nombre &&
        (s?.username ?? "") === usuario &&
        (s?.password ?? "") === clave;

      setStudent(s);

      if (persisted) {
        showPopup(
          "Datos grabados",
          "Nombre, usuario y clave se guardaron correctamente."
        );
      } else {
        showPopup(
          "Atención",
          "Se ejecutó el guardado, pero no se confirmó la persistencia. Revisá la base."
        );
      }
    } catch (e) {
      console.error("Error guardando datos:", e);
      showPopup("Error", "Ocurrió un problema al guardar. Revisá la consola.");
    } finally {
      setIsSaving(false);
    }
  }

  // ✅ reproducir/pausar audio entregado (fluidez)
  async function togglePlayAudio() {
    if (!audioUri) {
      showPopup("Sin audio", "Este estudiante todavía no subió audio.");
      return;
    }

    setIsAudioLoading(true);
    try {
      // Si no hay sound cargado, lo creamos
      if (!soundRef.current) {
        const { sound } = await Audio.Sound.createAsync(
          { uri: audioUri },
          { shouldPlay: true }
        );
        soundRef.current = sound;
        setIsPlaying(true);

        sound.setOnPlaybackStatusUpdate((status) => {
          if (!status.isLoaded) return;

          // cuando termina
          if (status.didJustFinish) {
            setIsPlaying(false);
          }
        });
      } else {
        // Si ya existe, alternamos
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
          } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
          }
        }
      }
    } catch (e) {
      console.error("Audio error:", e);
      showPopup("Error", "No se pudo reproducir el audio.");
    } finally {
      setIsAudioLoading(false);
    }
  }

  // ✅ CAMBIO: botón volver
  function onVolver() {
    router.back();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ficha del Estudiante</Text>

      <View style={styles.card}>
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Cargando…</Text>
          </View>
        ) : (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.name}>
                {student?.name ?? "Nombre del estudiante"}
              </Text>

              {/* =========================
                  ENTREGAS DEL ALUMNO
                 ========================= */}
              <Text style={styles.section}>Entregas del estudiante</Text>

              {loadingSubmissions ? (
                <View style={styles.centerMini}>
                  <ActivityIndicator />
                  <Text style={styles.loadingText}>Cargando entregas…</Text>
                </View>
              ) : (
                <>
                  {/* FOTO (Comprensión) */}
                  <View style={styles.subBox}>
                    <Text style={styles.subTitle}>Comprensión lectora (Foto)</Text>

                    {photoUri ? (
                      <Image
                        source={{ uri: photoUri }}
                        style={styles.photo}
                        resizeMode="contain"
                      />
                    ) : (
                      <Text style={styles.subEmpty}>Sin foto subida todavía.</Text>
                    )}
                  </View>

                  {/* AUDIO (Fluidez) */}
                  <View style={styles.subBox}>
                    <Text style={styles.subTitle}>Fluidez lectora (Audio)</Text>

                    {audioUri ? (
                      <TouchableOpacity
                        style={[
                          styles.button,
                          (isAudioLoading || !audioUri) && styles.buttonDisabled,
                        ]}
                        onPress={togglePlayAudio}
                        disabled={isAudioLoading}
                      >
                        {isAudioLoading ? (
                          <View style={styles.row}>
                            <ActivityIndicator />
                            <Text style={styles.buttonText}> Cargando…</Text>
                          </View>
                        ) : (
                          <Text style={styles.buttonText}>
                            {isPlaying ? "Pausar audio" : "Escuchar audio"}
                          </Text>
                        )}
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.subEmpty}>Sin audio subido todavía.</Text>
                    )}
                  </View>

                  {/* Refrescar entregas */}
                  <TouchableOpacity
                    style={[styles.buttonSecondary, styles.refreshBtn]}
                    onPress={loadSubmissions}
                  >
                    <Text style={styles.buttonText}>Actualizar entregas</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* =========================
                  DATOS DEL ESTUDIANTE
                 ========================= */}
              <Text style={styles.section}>Datos del estudiante</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Nombre del estudiante</Text>
                <TextInput
                  value={form.nombre}
                  onChangeText={(t) => setForm((p) => ({ ...p, nombre: t }))}
                  placeholder="Ej: Juan Pérez"
                  placeholderTextColor="#2d4b5c"
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Usuario</Text>
                <TextInput
                  value={form.usuario}
                  onChangeText={(t) => setForm((p) => ({ ...p, usuario: t }))}
                  placeholder="Ej: juanperez"
                  placeholderTextColor="#2d4b5c"
                  style={styles.input}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Clave</Text>
                <TextInput
                  value={form.clave}
                  onChangeText={(t) => setForm((p) => ({ ...p, clave: t }))}
                  placeholder="Ingresá una clave"
                  placeholderTextColor="#2d4b5c"
                  style={styles.input}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.buttonSecondary,
                  isSaving && styles.buttonDisabled,
                ]}
                onPress={guardarDatosBasicos}
                disabled={isSaving}
              >
                {isSaving ? (
                  <View style={styles.row}>
                    <ActivityIndicator />
                    <Text style={styles.buttonText}> Guardando…</Text>
                  </View>
                ) : (
                  <Text style={styles.buttonText}>Guardar datos</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.section}>Fluidez lectora</Text>

              <EstadoPicker
                label="Entonación"
                value={fluidez.entonacion}
                onChange={(v) => setFluidez((prev) => ({ ...prev, entonacion: v }))}
              />
              <EstadoPicker
                label="Pausa"
                value={fluidez.pausa}
                onChange={(v) => setFluidez((prev) => ({ ...prev, pausa: v }))}
              />
              <EstadoPicker
                label="Intensidad"
                value={fluidez.intensidad}
                onChange={(v) => setFluidez((prev) => ({ ...prev, intensidad: v }))}
              />
              <EstadoPicker
                label="Velocidad"
                value={fluidez.velocidad}
                onChange={(v) => setFluidez((prev) => ({ ...prev, velocidad: v }))}
              />
              <EstadoPicker
                label="Precisión"
                value={fluidez.precision}
                onChange={(v) => setFluidez((prev) => ({ ...prev, precision: v }))}
              />

              <Text style={styles.section}>Comprensión lectora</Text>

              <VFPicker
                label="Verdadero / Falso"
                value={comprensionVF}
                onChange={setComprensionVF}
              />

              {/* ✅ CAMBIO: se eliminan los 2 botones finales y se agrega Volver */}
              <TouchableOpacity style={styles.buttonSecondary} onPress={onVolver}>
                <Text style={styles.buttonText}>Volver</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#084581",
    paddingTop: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#021725",
  },
  card: {
    backgroundColor: "#99cefa",
    width: "90%",
    padding: 20,
    borderRadius: 12,
    maxHeight: "86%",
  },
  center: {
    alignItems: "center",
    paddingVertical: 18,
  },
  centerMini: {
    alignItems: "center",
    paddingVertical: 8,
  },
  loadingText: {
    marginTop: 8,
    color: "#0A3D62",
    fontWeight: "600",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0A3D62",
  },
  section: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 14,
    marginBottom: 8,
    color: "#0A3D62",
  },
  field: {
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    color: "#0A3D62",
  },
  pickerBox: {
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 10,
    overflow: "hidden",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#0A3D62",
  },
  button: {
    backgroundColor: "#39c0f1",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  buttonSecondary: {
    backgroundColor: "#39c0f1",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  refreshBtn: {
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#0A3D62",
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  // =========================
  // estilos entregas
  // =========================
  subBox: {
    backgroundColor: "rgba(255,255,255,0.35)",
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
  },
  subTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0A3D62",
    marginBottom: 8,
  },
  subEmpty: {
    color: "#0A3D62",
    opacity: 0.8,
  },
  photo: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
});
