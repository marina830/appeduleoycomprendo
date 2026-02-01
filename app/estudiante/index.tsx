import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { studentsRepo } from "@/db/storage";

export default function EstudianteLoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function showPopup(title: string, message: string) {
    if (Platform.OS === "web") {
      // @ts-ignore
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  async function onIngresar() {
    const u = username.trim();
    const p = password.trim();

    if (!u || !p) {
      showPopup("Faltan datos", "Ingresá usuario y contraseña.");
      return;
    }

    setIsSubmitting(true);
    try {
      const student = await studentsRepo.findByCredentials(u, p);

      if (!student) {
        showPopup("Credenciales inválidas", "Usuario o contraseña incorrectos.");
        return;
      }

      //  OK → redirigir
      // esta ruta a la pantalla “post-login” 
      //crear app/estudiante/panel/[alumno]/index.tsx
    //router.replace('/estudiante/panel/${encodeURIComponent(String(student.id))}');
    router.replace(`/estudiante/panel/${encodeURIComponent(String(student.id))}`);
  
  } catch (e) {
      console.error(e);
      showPopup("Error", "No se pudo validar el ingreso. Revisá la base de datos.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ingreso de Estudiantes</Text>

      <Text style={styles.school}>Escuela: ____________________</Text>
      <Text style={styles.school}>Localidad: __________________</Text>
      <Text style={styles.school}>Provincia: __________________</Text>

      <TextInput
        placeholder="Nombre de Usuario"
        placeholderTextColor="#999"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        placeholder="Contraseña"
        placeholderTextColor="#999"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity
        style={[styles.button, isSubmitting && styles.buttonDisabled]}
        onPress={onIngresar}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <View style={styles.row}>
            <ActivityIndicator />
            <Text style={styles.buttonText}> Ingresando…</Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>INGRESAR</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A3D62",
    alignItems: "center",
    paddingTop: 60,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  school: {
    color: "#DDEAF6",
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    width: "80%",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    marginTop: 14,
  },
  button: {
    marginTop: 24,
    backgroundColor: "#6DD5FA",
    width: "80%",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonText: {
    color: "#0A3D62",
    fontSize: 16,
    fontWeight: "bold",
  },
  row: { flexDirection: "row", alignItems: "center" },
});
