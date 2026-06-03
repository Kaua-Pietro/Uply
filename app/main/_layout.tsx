import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MainLayout() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'ios' ? 60 + insets.bottom : 65 + (insets.bottom > 0 ? insets.bottom : 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#0A090F',
          borderTopWidth: 0,
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: tabBarHeight,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
          paddingTop: 8, elevation: 0, 
        },
      }}
    >
      <Tabs.Screen name="home" options={{ tabBarIcon: ({ color }) => (<Feather name="home" size={24} color={color} />) }} />
      <Tabs.Screen name="metricas" options={{ tabBarIcon: ({ color }) => (<Feather name="pie-chart" size={24} color={color} />) }} />
      <Tabs.Screen
        name="criar-tarefa" 
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity onPress={props.onPress ?? undefined} activeOpacity={0.8} style={{ top: -12, justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#7C4DFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 }}>
                <Feather name="plus" size={28} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen name="calendario" options={{ tabBarIcon: ({ color }) => (<Feather name="calendar" size={24} color={color} />) }} />
      <Tabs.Screen name="perfil" options={{ tabBarIcon: ({ color }) => (<Feather name="user" size={24} color={color} />) }} />
    </Tabs>
  );
}