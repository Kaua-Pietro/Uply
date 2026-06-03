import React, { useState, useEffect, useRef } from 'react';
import { Text, View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
// Mantendo a sua importação original
import { styles } from "../../constants/styles/calendario/styles"; 

export interface CalendarTaskProp {
  id: string;
  completed?: boolean;
  dateText?: string; // Formato esperado: 'YYYY-MM-DD'
  isPro?: boolean;   // Indicador de urgência (igual ao Card)
  isUrgent?: boolean;
  [key: string]: any; 
}

interface WeeklyCalendarProps {
  tasks?: CalendarTaskProp[];
}

interface DayItem {
  id: string; 
  dayName: string; 
  dayNumber: string; 
  monthYear: string; 
}

export default function WeeklyCalendar({ tasks = [] }: WeeklyCalendarProps) {
  const [days, setDays] = useState<DayItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [currentMonthYear, setCurrentMonthYear] = useState<string>('');
  
  const flatListRef = useRef<FlatList<DayItem>>(null);

  useEffect(() => {
    generateMonthDays();
  }, []);

  const generateMonthDays = () => {
    const monthDays = [];
    const today = new Date();
    const year = today.getFullYear();
    const monthIndex = today.getMonth(); 

    const monthOptions: Intl.DateTimeFormatOptions = { month: 'long' };
    
    const initialMonth = today.toLocaleDateString('pt-BR', monthOptions);
    setCurrentMonthYear(initialMonth.charAt(0).toUpperCase() + initialMonth.slice(1));

    const totalDaysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    for (let i = 1; i <= totalDaysInMonth; i++) {
      const date = new Date(year, monthIndex, i);

      let dayName = date.toLocaleDateString('pt-BR', { weekday: 'short' });
      dayName = dayName.replace('.', '');
      dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);

      const dayNumber = date.getDate().toString();
      const currentMonthStr = String(date.getMonth() + 1).padStart(2, '0');
      const dayFormatted = String(date.getDate()).padStart(2, '0');
      
      const id = `${year}-${currentMonthStr}-${dayFormatted}`;

      const rawMonthYear = date.toLocaleDateString('pt-BR', monthOptions);
      const formattedMonthYear = rawMonthYear.charAt(0).toUpperCase() + rawMonthYear.slice(1);

      monthDays.push({
        id,
        dayName,
        dayNumber,
        monthYear: formattedMonthYear,
      });
    }

    setDays(monthDays);

    const todayStr = String(today.getDate()).padStart(2, '0');
    const todayMonthStr = String(monthIndex + 1).padStart(2, '0');
    const todayId = `${year}-${todayMonthStr}-${todayStr}`;
    setSelectedDate(todayId);

    const initialIndex = today.getDate() - 1;
    setTimeout(() => {
      if (flatListRef.current && initialIndex > 0) {
        flatListRef.current.scrollToIndex({
          index: initialIndex,
          animated: true,
          viewPosition: 0.5 
        });
      }
    }, 300); 
  };

  const handleSelectDay = (item: DayItem, index: number) => {
    setSelectedDate(item.id);
    setCurrentMonthYear(item.monthYear);
    
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5
    });
  };

  const renderDay = ({ item, index }: { item: DayItem; index: number }) => {
    const isSelected = item.id === selectedDate;

    // Filtra as tarefas deste dia específico
    const dayTasks = tasks.filter(task => task.dateText === item.id);
    const hasTasks = dayTasks.length > 0;
    
    // Verifica se alguma tarefa desse dia é urgente (isPro)
    const hasUrgentTask = dayTasks.some(task => task.isPro || task.isUrgent);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleSelectDay(item, index)}
        style={[styles.dayCard, isSelected && styles.dayCardSelected]}
      >
        <Text style={[styles.dayNameText, isSelected && styles.dayNameTextSelected]}>
          {item.dayName}
        </Text>
        
        <View style={[styles.numberCircle, isSelected && styles.numberCircleSelected]}>
          <Text style={[styles.dayNumberText, isSelected && styles.dayNumberTextSelected]}>
            {item.dayNumber}
          </Text>
        </View>

        {/* Indicador de Tarefas abaixo do número */}
        <View style={localStyles.indicatorContainer}>
          {hasTasks && (
            <View 
              style={[
                localStyles.dot, 
                hasUrgentTask ? localStyles.urgentDot : localStyles.normalDot,
                // Se o card já estiver selecionado (ex: fundo branco), ajustamos a cor do ponto normal para dar contraste
                isSelected && !hasUrgentTask ? localStyles.selectedNormalDot : null
              ]} 
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.calendarContainer}>
      <Text style={styles.monthText}>{currentMonthYear}</Text>

      <FlatList
        ref={flatListRef}
        data={days}
        renderItem={renderDay}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        initialNumToRender={31} 
        maxToRenderPerBatch={31}
        windowSize={5}
        getItemLayout={(_, index) => (
          { length: 70, offset: 70 * index, index } 
        )}
        onScrollToIndexFailed={(info) => {
          const wait = new Promise(resolve => setTimeout(resolve, 100));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ 
              index: info.index, 
              animated: true, 
              viewPosition: 0.5 
            });
          });
        }}
      />
    </View>
  );
}

// Estilos extras exclusivos para os indicadores (para não conflitar com seu arquivo externo)
const localStyles = StyleSheet.create({
  indicatorContainer: {
    height: 8, // Mantém espaço fixo para a bolinha não empurrar o layout
    marginTop: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  normalDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)', 
  },
  selectedNormalDot: {
    backgroundColor: '#333333', 
  },
  urgentDot: {
    backgroundColor: '#FF453A', 
    shadowColor: '#FF453A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 3,
  }
});