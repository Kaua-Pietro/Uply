import { Tabs } from 'expo-router';
import { View, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

export default function MainLayout() {
  const insets = useSafeAreaInsets();

  // Altura dinâmica para ignorar a barra de gestos do Android/iOS
  const tabBarHeight = Platform.OS === 'ios' 
    ? 60 + insets.bottom 
    : 65 + (insets.bottom > 0 ? insets.bottom : 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, // Mantém o visual limpo sem textos embaixo
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#0A090F', // Fundo Premium Dark do UPLY
          borderTopWidth: 0,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: tabBarHeight,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
          paddingTop: 8,
          elevation: 0, 
        },
      }}
    >
      {/* 1. HOME (Mapeado para home.tsx) */}
      <Tabs.Screen
        name="home" 
        options={{
          tabBarIcon: ({ color }) => (
            <Feather name="home" size={24} color={color} />
          ),
        }}
      />

      {/* 2. MÉTRICAS (Mapeado para metricas.tsx) */}
      <Tabs.Screen
        name="metricas" 
        options={{
          tabBarIcon: ({ color }) => (
            <Feather name="pie-chart" size={24} color={color} />
          ),
        }}
      />

      {/* 3. BOTÃO CENTRAL DE "+" (Mapeado para criar-tarefa.tsx) */}
      <Tabs.Screen
        name="criar-tarefa" 
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              onPress={props.onPress ?? undefined}
              onLongPress={props.onLongPress ?? undefined}
              activeOpacity={0.8}
              style={{
                top: -12, 
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: '#7C4DFF', // Roxo do UPLY
                  justifyContent: 'center',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 5,
                }}
              >
                <Feather name="plus" size={28} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          ),
        }}
      />

      {/* 4. CALENDÁRIO (Mapeado para calendario.tsx) */}
      <Tabs.Screen
        name="calendario" 
        options={{
          tabBarIcon: ({ color }) => (
            <Feather name="calendar" size={24} color={color} />
          ),
        }}
      />

      {/* 5. PERFIL (Mapeado para perfil.tsx) */}
      <Tabs.Screen
        name="perfil" 
        options={{
          tabBarIcon: ({ color }) => (
            <Feather name="user" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}