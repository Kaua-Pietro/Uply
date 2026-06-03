import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../../src/services/firebaseconfig';


const checkIsUrgentByTime = (timeText: string) => {
  if (!timeText || timeText === 'Sem horário') return false;
  const [h, m] = timeText.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return false;
  const now = new Date();
  const taskDate = new Date();
  taskDate.setHours(h, m, 0, 0);
  const diffMs = taskDate.getTime() - now.getTime();
  const diffMin = diffMs / (1000 * 60);
  return diffMin > 0 && diffMin <= 60;
};

export default function MetricasScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsub = onSnapshot(collection(db, 'usuarios', user.uid, 'tarefas'), (snap) => {
      const lista: any[] = [];
      snap.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() });
      });
      setTasks(lista);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const metricas = useMemo(() => {
    const totais = tasks.length;
    const concluidas = tasks.filter((t) => t.completed).length;
    const progresso = totais === 0 ? 0 : Math.round((concluidas / totais) * 100);

    const categorias = ['work', 'study', 'personal'];
    const categoriasStats = categorias.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const catConcluidas = catTasks.filter((t) => t.completed).length;
      return {
        id: cat,
        nome: cat === 'work' ? 'Trabalho' : cat === 'study' ? 'Estudos' : 'Pessoal',
        cor: cat === 'work' ? '#3B82F6' : cat === 'study' ? '#F59E0B' : '#A855F7',
        progresso: catTasks.length === 0 ? 0 : Math.round((catConcluidas / catTasks.length) * 100),
      };
    });

    const urgentes = tasks.filter(t => !t.completed && (t.isUrgent || checkIsUrgentByTime(t.timeText)));

    return { progresso, categoriasStats, urgentes };
  }, [tasks]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0F0F10' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1E1E22' }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
          <Ionicons name="arrow-back" size={24} color="#E5E5EA" />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#E5E5EA' }}>Métricas & Foco</Text>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#A855F7" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20 }}>
         
          <View style={{ backgroundColor: '#1A1A1D', borderRadius: 16, padding: 20, marginBottom: 20 }}>
            <Text style={{ color: '#8E8E93', fontSize: 14, marginBottom: 8 }}>Progresso Geral</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
              <Text style={{ color: '#E5E5EA', fontSize: 36, fontWeight: 'bold' }}>{metricas.progresso}%</Text>
              <Text style={{ color: '#8E8E93', fontSize: 14, marginBottom: 6 }}>concluído</Text>
            </View>
            <View style={{ height: 8, backgroundColor: '#2B2B2F', borderRadius: 4, marginTop: 12, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${metricas.progresso}%`, backgroundColor: '#A855F7', borderRadius: 4 }} />
            </View>
          </View>

          <Text style={{ color: '#E5E5EA', fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>Desempenho por Área</Text>
          <View style={{ backgroundColor: '#1A1A1D', borderRadius: 16, padding: 20, marginBottom: 24, gap: 16 }}>
            {metricas.categoriasStats.map((cat) => (
              <View key={cat.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: '#E5E5EA', fontSize: 14 }}>{cat.nome}</Text>
                  <Text style={{ color: '#8E8E93', fontSize: 14 }}>{cat.progresso}%</Text>
                </View>
                <View style={{ height: 6, backgroundColor: '#2B2B2F', borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ height: '100%', width: `${cat.progresso}%`, backgroundColor: cat.cor, borderRadius: 3 }} />
                </View>
              </View>
            ))}
          </View>


          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Ionicons name="flame" size={20} color="#FF4A4A" />
            <Text style={{ color: '#E5E5EA', fontSize: 18, fontWeight: 'bold' }}>Atenção Imediata</Text>
          </View>
          
          {metricas.urgentes.length === 0 ? (
            <View style={{ backgroundColor: '#1A1A1D', padding: 20, borderRadius: 16, alignItems: 'center' }}>
              <Ionicons name="leaf-outline" size={32} color="#A855F7" style={{ opacity: 0.5, marginBottom: 8 }} />
              <Text style={{ color: '#8E8E93' }}>Nenhuma tarefa urgente pendente.</Text>
            </View>
          ) : (
            metricas.urgentes.map((task) => (
              <TouchableOpacity
                key={task.id}
                onPress={() => router.push({ pathname: '/vertarefa', params: { id: task.id } as any })}
                style={{
                  backgroundColor: '#1A1A1D',
                  padding: 16,
                  borderRadius: 16,
                  marginBottom: 12,
                  borderLeftWidth: 4,
                  borderLeftColor: '#FF4A4A',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <View>
                  <Text style={{ color: '#E5E5EA', fontSize: 16, fontWeight: '600' }}>{task.emoji} {task.title}</Text>
                  <Text style={{ color: '#8E8E93', fontSize: 12, marginTop: 4 }}>{task.timeText !== 'Sem horário' ? `Para às ${task.timeText}` : 'Sem horário definido'}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#505055" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}