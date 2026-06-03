import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import LottieView from "lottie-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../src/services/firebaseconfig"; // Ajuste o caminho se necessário

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const [isAnimationFinished, setIsAnimationFinished] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    const subscriber = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });

    return subscriber;
  }, []);

  useEffect(() => {
    if (!isAnimationFinished || !isAuthReady) return;

    // Corrigido: Sua pasta chama-se apenas 'main', limpando o erro do tipo
    const inApp = segments && segments[0] === "main";

    if (user && !inApp) {
      // Modificado para garantir que ele vá para a home interna do main
      router.replace("/main/home"); 
    } else if (!user && inApp) {
      router.replace("/");
    }
  }, [user, isAuthReady, isAnimationFinished, segments]);

  if (!isAnimationFinished || !isAuthReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0F0F10",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <LottieView
          source={require("../src/assets/animations/Hexagon Website Spinner.json")}
          autoPlay
          loop={false}
          onAnimationFinish={() => setIsAnimationFinished(true)}
          style={{ width: 300, height: 300 }}
          speed={2}
        />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0F0F10" },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="main" />
      </Stack>
    </SafeAreaProvider>
  );
}