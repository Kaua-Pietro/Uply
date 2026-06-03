import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../../src/services/firebaseconfig';
import * as Haptics from 'expo-haptics';

interface Task {
  id: string;
  title: string;
  description?: string;
  timeText: string;
  completed: boolean;
  priority: 'alta' | 'media' | 'baixa';
  category: string;
  color: string;
  emoji: string;
  dateText?: string;
}

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const HOURS_TIMELINE = Array.from({ length: 24 }, (_, i) => i);

const formatarDataLocal = (date: Date): string => {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};


const formatarDataBR = (dataString: string) => {
  if (!dataString) return '';
  const parts = dataString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dataString;
};

export default function CalendarioScreen() {
  const router = useRouter();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(formatarDataLocal(new Date()));
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    const pathTarefas = collection(db, 'usuarios', user.uid, 'tarefas');
    
    const unsub = onSnapshot(pathTarefas, (snap) => {
      const lista: Task[] = [];
      snap.forEach((doc) => {
        const d = doc.data();
      
        const rawDate = d.dateText || '';
        const normalizedDate = rawDate.includes('T') ? rawDate.split('T')[0] : rawDate;

        lista.push({
          id: doc.id,
          title: d.title || 'Sem título',
          description: d.description || '',
          timeText: d.timeText || '00:00',
          completed: d.completed || false,
          priority: d.priority || 'media',
          category: d.category || 'personal',
          color: d.color || '#A855F7',
          emoji: d.emoji || '✨',
          dateText: normalizedDate, 
        });
      });
      setTasks(lista);
      setLoading(false);
    }, (error) => {
      console.error("Erro ao buscar tarefas do Firebase: ", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const ano = currentDate.getFullYear();
  const mes = currentDate.getMonth();

  const diasDoMes = useMemo(() => {
    const totalDias = new Date(ano, mes + 1, 0).getDate();
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    
    const matrizDias = [];
    for (let i = 0; i < primeiroDiaSemana; i++) {
      matrizDias.push(null);
    }
    for (let dia = 1; dia <= totalDias; dia++) {
      matrizDias.push(dia);
    }
    return matrizDias;
  }, [ano, mes]);

  const mudarMes = (direcao: 'ant' | 'prox') => {
    Haptics.selectionAsync();
    const novoObjetoData = new Date(ano, direcao === 'ant' ? mes - 1 : mes + 1, 1);
    setCurrentDate(novoObjetoData);
  };

  const selecionarDia = (dia: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const mesFormatado = String(mes + 1).padStart(2, '0');
    const diaFormatado = String(dia).padStart(2, '0');
    setSelectedDateStr(`${ano}-${mesFormatado}-${diaFormatado}`);
  };

  const { tarefasDoDia, tarefasBuscadas } = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    
    if (query) {
      const filtradas = tasks.filter(t => 
        t.title.toLowerCase().includes(query) || 
        (t.description && t.description.toLowerCase().includes(query))
      );
      return { tarefasDoDia: [], tarefasBuscadas: filtradas };
    }

    const doDia = tasks.filter(t => t.dateText === selectedDateStr);
   
    doDia.sort((a, b) => a.timeText.localeCompare(b.timeText));
    
    return { tarefasDoDia: doDia, tarefasBuscadas: [] };
  }, [tasks, selectedDateStr, searchQuery]);

  return (
    <SafeAreaView style={styles.container}>
  
      <View style={styles.headerContainer}>
        {!isSearching ? (
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#E5E5EA" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Calendário</Text>
            <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setIsSearching(true); }} style={styles.searchButton}>
              <Ionicons name="search" size={22} color="#E5E5EA" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.searchBarRow}>
            <View style={styles.searchBarCapsule}>
              <Ionicons name="search" size={18} color="#505055" style={{ marginLeft: 12 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar por título ou descrição..."
                placeholderTextColor="#505055"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 8 }}>
                  <Ionicons name="close-circle" size={16} color="#8E8E93" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity 
              onPress={() => { 
                Haptics.selectionAsync(); 
                setIsSearching(false); 
                setSearchQuery(''); 
              }} 
              style={styles.cancelSearchButton}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#A855F7" />
        </View>
      ) : searchQuery ? (
      
        <ScrollView contentContainerStyle={styles.searchResultsContainer}>
          <Text style={styles.resultsTitle}>Resultados Encontrados ({tarefasBuscadas.length})</Text>
          {tarefasBuscadas.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma tarefa corresponde à sua pesquisa.</Text>
          ) : (
            tarefasBuscadas.map(task => (
              <TouchableOpacity 
                key={task.id} 
                onPress={() => router.push({ pathname: '/vertarefa', params: { id: task.id } as any })}
                style={[styles.searchCard, { borderLeftColor: task.color }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.searchCardTitle}>{task.emoji} {task.title}</Text>
                  {task.description ? <Text style={styles.searchCardDesc} numberOfLines={1}>{task.description}</Text> : null}
                  {/* CORREÇÃO AQUI: Formatação de data limpa e organizada */}
                  <Text style={styles.searchCardDate}>📅 {formatarDataBR(task.dateText || '')} às {task.timeText}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#505055" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      ) : (
   
        <View style={{ flex: 1 }}>
          
    
          <View style={styles.monthNavigator}>
            <TouchableOpacity onPress={() => mudarMes('ant')} style={styles.navArrow}>
              <Ionicons name="chevron-back" size={20} color="#8E8E93" />
            </TouchableOpacity>
            <Text style={styles.monthLabel}>{MESES[mes]} {ano}</Text>
            <TouchableOpacity onPress={() => mudarMes('prox')} style={styles.navArrow}>
              <Ionicons name="chevron-forward" size={20} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          <View style={styles.calendarGridContainer}>
            <View style={styles.weekDaysRow}>
              {DIAS_SEMANA.map((d, i) => (
                <Text key={i} style={styles.weekDayText}>{d}</Text>
              ))}
            </View>
            <View style={styles.daysMatrix}>
              {diasDoMes.map((dia, index) => {
                if (dia === null) return <View key={`empty-${index}`} style={styles.dayCellEmpty} />;
                
                const mesFormatado = String(mes + 1).padStart(2, '0');
                const diaFormatado = String(dia).padStart(2, '0');
                const stringVerificacao = `${ano}-${mesFormatado}-${diaFormatado}`;
                const isSelected = selectedDateStr === stringVerificacao;
                
                
                const temTarefa = tasks.some(t => t.dateText === stringVerificacao);

                return (
                  <TouchableOpacity
                    key={`day-${dia}`}
                    onPress={() => selecionarDia(dia)}
                    style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                  >
                    <Text style={[styles.dayCellText, isSelected && styles.dayCellTextSelected]}>
                      {dia}
                    </Text>
                    {temTarefa && (
                      <View style={[
                        styles.dotIndicator, 
                        isSelected ? { backgroundColor: '#0F0F10', bottom: 3 } : { backgroundColor: '#A855F7' }
                      ]} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          {/* TIMELINE DE HORÁRIOS COMPLETA (24 HORAS) */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.timelineScroll}>
            {HOURS_TIMELINE.map((hour) => {
              const hourString = String(hour).padStart(2, '0');
              
              const tarefasDestaHora = tarefasDoDia.filter(t => t.timeText.startsWith(`${hourString}:`));

              return (
                <View key={hour} style={styles.timelineRow}>
                  {/* Container da Hora na esquerda */}
                  <View style={styles.hourContainer}>
                    <Text style={styles.hourText}>{hourString}:00</Text>
                  </View>
                  
                  {/* Linha vertical e os blocos */}
                  <View style={styles.timelineLineContainer}>
                    {/* Linha horizontal para o Grid parecer com o do exemplo */}
                    <View style={styles.horizontalGridLine} />
                    
                    <View style={styles.tasksWrapper}>
                      {tarefasDestaHora.map(task => (
                        <TouchableOpacity
                          key={task.id}
                          onPress={() => router.push({ pathname: '/vertarefa', params: { id: task.id } as any })}
                          style={[styles.taskTimelineCard, { borderLeftColor: task.color }]}
                        >
                          <Text style={styles.taskTimelineTitle} numberOfLines={1}>
                            {task.emoji} {task.title}
                          </Text>
                          {task.description ? (
                            <Text style={styles.taskTimelineDesc} numberOfLines={1}>
                              {task.description}
                            </Text>
                          ) : null}
                          <Text style={[styles.taskTimelineTime, { color: task.color }]}>{task.timeText}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F10',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#1E1E22',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E5E5EA',
  },
  searchButton: {
    padding: 4,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBarCapsule: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1D',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2B2B2F',
  },
  searchInput: {
    flex: 1,
    color: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  cancelSearchButton: {
    paddingVertical: 4,
  },
  cancelText: {
    color: '#8E8E93',
    fontSize: 14,
  },
  monthNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 12,
  },
  navArrow: {
    padding: 6,
    backgroundColor: '#1A1A1D',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2B2B2F',
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E5E5EA',
  },
  calendarGridContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDayText: {
    width: (Dimensions.get('window').width - 40) / 7,
    textAlign: 'center',
    color: '#505055',
    fontSize: 12,
    fontWeight: '600',
  },
  daysMatrix: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
  },
  dayCell: {
    width: (Dimensions.get('window').width - 40) / 7,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    position: 'relative',
  },
  dayCellEmpty: {
    width: (Dimensions.get('window').width - 40) / 7,
    height: 40,
  },
  dayCellSelected: {
    backgroundColor: '#A855F7',
  },
  dayCellText: {
    color: '#E5E5EA',
    fontSize: 14,
    fontWeight: '500',
  },
  dayCellTextSelected: {
    color: '#0F0F10',
    fontWeight: 'bold',
  },
  dotIndicator: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    position: 'absolute',
    bottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E1E22',
    marginHorizontal: 20,
  },
  
  /* ESTILOS DA TIMELINE MELHORADOS */
  timelineScroll: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 65, // Mais espaço para as tarefas
  },
  hourContainer: {
    width: 55,
    alignItems: 'center',
  },
  hourText: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '500',
    marginTop: -8, // Sobe o texto para alinhar com a linha
  },
  timelineLineContainer: {
    flex: 1,
    borderLeftWidth: 1.5,
    borderLeftColor: '#2B2B2F',
    paddingLeft: 12,
    paddingBottom: 16,
    position: 'relative',
  },
  horizontalGridLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#1E1E22', // Linha sutil separando os slots de hora
  },
  tasksWrapper: {
    marginTop: 8, // Descola levemente da linha do horário
  },
  taskTimelineCard: {
    backgroundColor: '#1A1A1D',
    borderLeftWidth: 4, 
    borderRadius: 8,
    padding: 12,
    width: '100%',
    marginBottom: 8, // Espaço entre tarefas na mesma hora
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  taskTimelineTitle: {
    color: '#E5E5EA',
    fontSize: 14,
    fontWeight: '600',
  },
  taskTimelineDesc: {
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 4,
  },
  taskTimelineTime: {
    fontSize: 11,
    fontWeight: '700',
    alignSelf: 'flex-start', // Fica alinhado à esquerda na referência
    marginTop: 6,
  },
  /* ESTILOS DA PESQUISA MELHORADOS */
  searchResultsContainer: {
    padding: 20,
  },
  resultsTitle: {
    color: '#8E8E93',
    fontSize: 14,
    marginBottom: 16,
  },
  emptyText: {
    color: '#505055',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  searchCard: {
    backgroundColor: '#1A1A1D',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  searchCardTitle: {
    color: '#E5E5EA',
    fontSize: 15,
    fontWeight: '600',
  },
  searchCardDesc: {
    color: '#8E8E93',
    fontSize: 13,
    marginTop: 4,
  },
  searchCardDate: {
    color: '#A855F7',
    fontSize: 13,
    marginTop: 8,
    fontWeight: '500',
  },
});