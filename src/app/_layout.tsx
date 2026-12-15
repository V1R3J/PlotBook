import { AuthProvider } from "@/context/AuthContext";
import { Stack } from "expo-router";
import "./globals.css";

export default function RootLayout() {
  return (
    // AuthProvider shares the logged-in user with every screen
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="movies/[id]" />
        <Stack.Screen name="tv/[id]" />
        {/* Login and sign-up slide up over the app */}
        <Stack.Screen name="login" options={{ presentation: "modal" }} />
        <Stack.Screen name="sign-up" options={{ presentation: "modal" }} />
      </Stack>
    </AuthProvider>
  );
}
