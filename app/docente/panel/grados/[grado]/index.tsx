import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Link } from "expo-router";

export default function GradoScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Panel del grado</Text>

      <Link href="./estudiantes" asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Estudiantes</Text>
        </TouchableOpacity>
      </Link>

      <Link href="./textos" asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Textos y lecturas</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2F79C4",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0A3D62",
    marginBottom: 32,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#E6EEF7",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0A3D62",
  },
});
