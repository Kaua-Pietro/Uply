import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // 👈 adicionar

import Calendario from "../../app/main/calendario";
import CriarTarefa from "../../app/main/criar-tarefa";
import Home from "../../app/main/home";
import Metricas from "../../app/main/metricas";
import Perfil from "../../app/main/perfil";

const Tab = createBottomTabNavigator();

export default function TabsNavigator() {
  const insets = useSafeAreaInsets(); // 👈 adicionar

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute", // 👈 adicionar
          bottom: 0, // 👈 adicionar
          left: 0, // 👈 adicionar
          right: 0,
          backgroundColor: "#0F0F10",
          borderTopWidth: 0,
          height: 60 + insets.bottom, // 👈 substituir o height fixo
          paddingBottom: insets.bottom, // 👈 substituir o paddingBottom fixo
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: "#FFF",
        tabBarInactiveTintColor: "#55555A",
      }}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="wallet-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Metricas"
        component={Metricas}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="card-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="CriarTarefa"
        component={CriarTarefa}
        options={{
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.actionButtonContainer,
                { backgroundColor: focused ? "#FF2E55" : "#1F1F23" },
              ]}
            >
              <Ionicons name="add" size={28} color="#FFF" />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Calendario"
        component={Calendario}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="calendar-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={Perfil}
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="ellipsis-horizontal" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  actionButtonContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    // 👇 remover o marginTop condicional, não é mais necessário
  },
});
