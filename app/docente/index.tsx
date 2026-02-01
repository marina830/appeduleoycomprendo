import { Link } from "expo-router";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function DocenteScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ingreso Docente</Text>

      <Text style={styles.school}>Escuela: ____________________</Text>
      <Text style={styles.school}>Localidad: __________________</Text>
      <Text style={styles.school}>Provincia: __________________</Text>

      <TextInput
        placeholder="Correo electrónico"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        placeholder="Contraseña"
        placeholderTextColor="#999"
        secureTextEntry
        style={styles.input}
      />

      <Link href="/docente/panel" asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>INGRESAR</Text>
        </TouchableOpacity>
      </Link>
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
  buttonText: {
    color: "#0A3D62",
    fontSize: 16,
    fontWeight: "bold",
  },
});
