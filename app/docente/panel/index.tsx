import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PanelDocenteScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Panel Docente</Text>

      <Link href="/docente/panel/grados" asChild>
        <TouchableOpacity style={styles.card}>
          <Text style={styles.cardText}> Mis Grados</Text>
        </TouchableOpacity>
      </Link>
     
<Link href="/docente/panel/textos" asChild>
  <TouchableOpacity style={styles.card}>
    <Text style={styles.cardText}>Textos y Lecturas</Text>
  </TouchableOpacity>
</Link>


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2766a5",
    paddingTop: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#04101a",
  },
  card: {
    backgroundColor: "#c7d4e4",
    width: "85%",
    paddingVertical: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: "center",
    elevation: 3,
  },
  cardText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0A3D62",
  },
});
