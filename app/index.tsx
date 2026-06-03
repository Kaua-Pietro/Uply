import {
  Neonderthaw_400Regular,
  useFonts,
} from "@expo-google-fonts/neonderthaw";
import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import AppIntroSlider from "react-native-app-intro-slider";
import { AnimatedMeshGradient } from "../src/components/animations/mesh/index";
import { IMeshGradientColor } from "../src/components/animations/mesh/types";


const { width, height } = Dimensions.get("window");
const slides = [
  {
    key: "1",
    appName: " Bem-vindo ao ",
    title: " Uply ",
    text: "Organize seu dia sem esforço!",
    animation: require("../src/assets/animations/Hexagon Website Spinner.json"),
  },
  {
    key: "2",
    text1: "Seu app de tarefas!",
    text2: "Visualize seu progresso diariamente!",
    animation: require("../src/assets/animations/Book loading.json"),
  },
];

export default function Onboarding() {
  const router = useRouter();
  const renderNextButton = () => {
    return (
      <View style={{ marginTop: 12 }}>
        <Text style={{ color: "#ffffff", fontWeight: "bold", fontSize: 18 }}>
          Próximo
        </Text>
      </View>
    );
  };

  const renderDoneButton = () => {
    return (
      <View style={{ marginTop: 12 }}>
        <Text style={{ color: "#ffffff", fontWeight: "bold", fontSize: 18 }}>
          Começar
        </Text>
      </View>
    );
  };

  const [fontsLoaded] = useFonts({
    Neonderthaw_400Regular,
  });

  const hexToRgb = (hex: string) => {
    const r = Math.pow(parseInt(hex.slice(1, 3), 16) / 255, 2.2);
    const g = Math.pow(parseInt(hex.slice(3, 5), 16) / 255, 2.2);
    const b = Math.pow(parseInt(hex.slice(5, 7), 16) / 255, 2.2);
    return { r, g, b, a: 1 };
  };

  const colors: IMeshGradientColor[] = [
    hexToRgb("#2E2A3D"),
    hexToRgb("#1C1926"),
    hexToRgb("#4A4458"),
    hexToRgb("#14121A"),
    hexToRgb("#3D374A"),
    hexToRgb("#0A090F"),
  ];

  function handleDone() {
    router.replace("/auth/login");
  }

  const renderItem = ({ item }: any) => (
    <View style={styles.container}>
      <LottieView
        source={item.animation}
        autoPlay
        loop
        style={styles.animation}
        speed={1.5}
      />

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.text}>{item.text}</Text>
      <Text style={styles.text1}>{item.text1}</Text>
      <Text style={styles.text2}>{item.text2}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <AnimatedMeshGradient
        colors={colors}
        width={width}
        height={height}
        animated={true}
        speed={2}
        performance={{
          fpsLock: 60,
        }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: -1,
        }}
      />

      <AppIntroSlider
        renderItem={renderItem}
        data={slides}
        onDone={handleDone}
        activeDotStyle={{ backgroundColor: "#ffffff", width: 30 }}
        dotStyle={{ backgroundColor: "rgb(255, 255, 255)" }}
        renderNextButton={renderNextButton}
        renderDoneButton={renderDoneButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //backgroundColor: '#f3f3f3',
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },

  slide: {
    flex: 1,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },

  animation: {
    width: 300,
    height: 300,
    marginTop: -80,
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: -1,
    textAlign: "center",
    marginTop: -20,
    flexDirection: "row",
  },

  text: {
    fontSize: 16,
    color: "#ffffff",
    textAlign: "center",
    padding: 10,
    fontWeight: "bold",
    fontStyle: "italic",
  },

  text1: {
    fontSize: 16,
    color: "#e2e2e2",
    textAlign: "center",
    padding: 10,
    fontWeight: "bold",
    fontStyle: "italic",
  },

  text2: {
    fontSize: 16,
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "bold",
    fontStyle: "italic",
  },
});
