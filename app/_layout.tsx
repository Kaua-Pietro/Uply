import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged } from "firebase/auth";
import LottieView from "lottie-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { auth } from "../src/services/firebaseconfig";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isAnimationFinished, setIsAnimationFinished] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => { SplashScreen.hideAsync(); }, []);

  useEffect(() => {
    const subscriber = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return subscriber;
  }, []);

  useEffect(() => {
    if (!isAnimationFinished || !isAuthReady) return;

    // Protegendo as rotas que precisam de login
    const rotasProtegidas = ["main", "vertarefa", "editar-tarefa"];
    const inApp = segments && rotasProtegidas.includes(segments[0]);

    if (user && !inApp) {
      router.replace("/main/home"); 
    } else if (!user && inApp) {
      router.replace("/");
    }
  }, [user, isAuthReady, isAnimationFinished, segments]);

  if (!isAnimationFinished || !isAuthReady) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0F0F10", justifyContent: "center", alignItems: "center" }}>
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
      {/* AQUI É STACK, NÃO É TABS! */}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0F0F10" } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="main" />
        <Stack.Screen name="vertarefa" />
        <Stack.Screen name="editar-tarefa" />
      </Stack>
    </SafeAreaProvider>
  );
}