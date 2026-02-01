import { Link } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>APP EDU</Text>
      <Text style={styles.subtitle}>CÓMO LEO Y COMPRENDO…</Text>
      <Image
        source={require("@/assets/images/lectura.jpg")}
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.buttons}>
        <Link href="/docente" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>DOCENTE</Text>
          </TouchableOpacity>
        </Link>

       <Link href="/estudiante" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>ESTUDIANTES</Text>
          </TouchableOpacity>
        </Link>
      </View>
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
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#6DD5FA",
    fontSize: 18,
    marginBottom: 20,
  },
  image: {
    width: "90%",
    height: 220,
    marginVertical: 20,
  },
  buttons: {
    width: "100%",
    alignItems: "center",
    gap: 16,
  },
  button: {
    backgroundColor: "#DDEAF6",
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
