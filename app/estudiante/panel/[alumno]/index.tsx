import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Audio } from "expo-av";

import { studentsRepo, activitiesRepo, submissionsRepo } from "@/db/storage";

type Capacity = "fluidez" | "comprension";

export default function EstudiantePanelScreen() {
  const router = useRouter();
  const { alumno } = useLocalSearchParams<{ alumno: string }>();
  const studentId = useMemo(() => String(alumno ?? ""), [alumno]);

  const [loading, setLoading] = useState(true);

  const [student, setStudent] = useState<{ id: string; name: string; grade?: string } | null>(null);

  // consignas
  const [consignaFluidez, setConsignaFluidez] = useState("");
  const [consignaComprension, setConsignaComprension] = useState("");

  // entregas
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);

  // audio runtime
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function showPopup(title: string, message: string) {
    if (Platform.OS === "web") {
      // @ts-ignore
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  useEffect(() => {
    (async () => {
      if (!studentId) return;

      setLoading(true);
      try {
        // asegurar tablas
        await activitiesRepo.init?.(); // si tu activitiesRepo tiene init()
        await submissionsRepo.init();

        const s = await studentsRepo.getById(studentId);
        if (!s) {
          showPopup("Error", "No se encontró el estudiante.");
          router.replace("/estudiante");
          return;
        }
        setStudent(s);

        const grade = String(s.grade ?? "1");

        // traer consignas por capacidad
        const actF = await activitiesRepo.getByGradeAndCapacity(grade, "fluidez");
        const actC = await activitiesRepo.getByGradeAndCapacity(grade, "comprension");

        setConsignaFluidez(actF?.text ?? "Todavía no hay consigna cargada para Fluidez lectora.");
        setConsignaComprension(actC?.text ?? "Todavía no hay consigna cargada para Comprensión lectora.");

        // traer lo ya subido (si existía)
        const subF = await submissionsRepo.get(studentId, "fluidez");
        const subC = await submissionsRepo.get(studentId, "comprension");

        setAudioUri(subF?.audioUri ?? null);
        setPhotoUri(subC?.photoUri ?? null);
      } catch (e) {
        console.error(e);
        showPopup("Error", "No se pudo cargar la pantalla del alumno.");
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      // limpiar sonido si existía
      sound?.unloadAsync?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  async function pedirPermisosCamara() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      showPopup("Permiso requerido", "Necesitamos permiso de cámara para tomar la foto.");
      return false;
    }
    return true;
  }

  async function tomarFoto() {
    const ok = await pedirPermisosCamara();
    if (!ok) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
    });

    if (result.canceled) return;

    const uri = result.assets?.[0]?.uri;
    if (uri) setPhotoUri(uri);
  }

  async function startRecording() {
    try {
      // permisos mic
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        showPopup("Permiso requerido", "Necesitamos permiso de micrófono para grabar el audio.");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      setRecording(rec);
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo iniciar la grabación.");
    }
  }

  async function stopRecording() {
    try {
      if (!recording) return;
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      if (uri) setAudioUri(uri);
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo finalizar la grabación.");
    }
  }

  async function reproducirAudio() {
    try {
      if (!audioUri) return;

      // si ya había un sound, liberar
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      const { sound: newSound } = await Audio.Sound.createAsync({ uri: audioUri });
      setSound(newSound);
      await newSound.playAsync();
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo reproducir el audio.");
    }
  }

  async function grabarEntrega() {
    if (!studentId) return;

    setIsSaving(true);
    try {
      // Guardar comprensión (foto)
      await submissionsRepo.upsert(studentId, "comprension", { photoUri });

      // Guardar fluidez (audio)
      await submissionsRepo.upsert(studentId, "fluidez", { audioUri });

      showPopup("Listo", "Se guardaron tus entregas (foto y audio).");
    } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo guardar. Revisá permisos y la base.");
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator />
        <Text style={styles.loadingText}>Cargando…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Capacidades evaluadas</Text>
      <Text style={styles.subTitle}>{student?.name ?? "Estudiante"}</Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 22 }}>
        <View style={styles.cardsRow}>
          {/* COMPRENSIÓN */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Actividad de Comprensión Lectora</Text>

            <Text style={styles.label}>Consigna de la actividad</Text>
            <TextInput
              value={consignaComprension}
              editable={false}
              multiline
              style={[styles.textArea, { opacity: 0.95 }]}
            />

            <View style={styles.previewBox}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.previewImage} />
              ) : (
                <Text style={styles.previewText}>Previsualización de foto</Text>
              )}
            </View>

            <TouchableOpacity style={styles.smallBtn} onPress={tomarFoto}>
              <Text style={styles.smallBtnText}>Tomar foto</Text>
            </TouchableOpacity>
          </View>

          {/* FLUIDEZ */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Actividad de Fluidez Lectora</Text>

            <Text style={styles.label}>Consigna de la actividad</Text>
            <TextInput
              value={consignaFluidez}
              editable={false}
              multiline
              style={[styles.textArea, { opacity: 0.95 }]}
            />

            <View style={styles.audioBox}>
              <Text style={styles.previewText}>
                {audioUri ? "Audio listo para reproducir" : "Todavía no grabaste audio"}
              </Text>

              <TouchableOpacity
                style={[styles.smallBtn, !audioUri && styles.disabled]}
                onPress={reproducirAudio}
                disabled={!audioUri}
              >
                <Text style={styles.smallBtnText}>Escuchar audio</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.smallBtn}
                onPress={recording ? stopRecording : startRecording}
              >
                <Text style={styles.smallBtnText}>
                  {recording ? "Detener grabación" : "Grabar audio"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* acciones */}
        <View style={styles.footerRow}>
          <TouchableOpacity
            style={[styles.mainBtn, isSaving && styles.disabled]}
            onPress={grabarEntrega}
            disabled={isSaving}
          >
            <Text style={styles.mainBtnText}>{isSaving ? "Grabando…" : "Grabar"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.mainBtnSecondary} onPress={() => router.back()}>
            <Text style={styles.mainBtnText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A3D62", paddingTop: 36, paddingHorizontal: 16 },
  center: { alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 22, fontWeight: "bold", textAlign: "center" },
  subTitle: { color: "#DDEAF6", textAlign: "center", marginTop: 6, marginBottom: 14 },
  loadingText: { color: "#DDEAF6", marginTop: 8 },

  cardsRow: {
    gap: 14,
  },

  card: {
    backgroundColor: "#EAF3FB",
    borderRadius: 18,
    padding: 14,
  },

  cardTitle: { fontWeight: "bold", color: "#0A3D62", fontSize: 16, marginBottom: 10 },
  label: { color: "#0A3D62", fontWeight: "600", marginBottom: 6 },

  textArea: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    minHeight: 120,
    color: "#0A3D62",
    textAlignVertical: "top",
  },

  previewBox: {
    marginTop: 12,
    height: 140,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImage: { width: "100%", height: "100%" },
  previewText: { color: "#0A3D62" },

  audioBox: { marginTop: 12, gap: 10 },

  smallBtn: {
    marginTop: 10,
    backgroundColor: "#39c0f1",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  smallBtnText: { color: "#0A3D62", fontWeight: "bold" },

  footerRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    justifyContent: "center",
  },
  mainBtn: {
    flex: 1,
    backgroundColor: "#39c0f1",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  mainBtnSecondary: {
    width: 120,
    backgroundColor: "#2E78B7",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  mainBtnText: { color: "#fff", fontWeight: "bold" },

  disabled: { opacity: 0.7 },
});
