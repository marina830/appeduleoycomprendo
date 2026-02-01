import { useEffect, useState } from "react";
import { Platform, View, ActivityIndicator } from "react-native";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { initDb } from "@/db/db"; // ⚠️ IMPORTANTE: alias único

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [dbReady, setDbReady] = useState(false);

useEffect(() => {
  async function prepare() {
    try {
      if (Platform.OS !== "web") {
        console.log(" initDb() start");
        await initDb();
        console.log(" initDb() done");
      }
    } catch (e) {
      console.error(" initDb error:", e);
    } finally {
      setDbReady(true);
    }
  }
  prepare();
}, []);


  // Mientras la DB no esté lista, NO renderizamos pantallas
  if (!dbReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
