import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CardProps {
  title: string;
  subtitle: string;
  description: string;
  color: string;
  emoji: string;
  isPro?: boolean; // Usado aqui como o indicador de "Urgente"
  progress?: number;
  onPressAction?: () => void;
  onPressArrow?: () => void;
  onPressOptions?: () => void;
  isExample?: boolean;
  subtasks?: { text: string; completed: boolean }[];
}

export function Card({
  title,
  subtitle,
  description,
  color,
  emoji,
  isPro,
  progress = 0,
  onPressAction,
  onPressArrow,
  onPressOptions,
  isExample = false,
  subtasks = [], // Padrão como array vazio para evitar erros
}: CardProps) {
  
  // Cálculos para o indicador de tarefas
  const totalTasks = subtasks.length;
  const completedTasks = subtasks.filter(task => task.completed).length;

  return (
    <TouchableOpacity
      style={[
        styles.card, 
        { backgroundColor: color },
        isPro && styles.cardUrgentBorder // Borda extra de destaque se for urgente
      ]}
      onPress={onPressAction}
      activeOpacity={0.9}
    >
      {/* Badge de exemplo */}
      {isExample && (
        <View style={styles.exampleBadge}>
          <Text style={styles.exampleBadgeText}>EXEMPLO</Text>
        </View>
      )}

      <View style={styles.topRow}>
        <View style={styles.emojiContainer}>
          <Text style={styles.emojiText}>{emoji || '🦊'}</Text>
        </View>
        
        {/* Indicador Urgente com mais presença e ícone */}
        {isPro && (
          <View style={styles.urgentBadge}>
            <Ionicons name="alert-circle" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.urgentText}>URGENTE</Text>
          </View>
        )}
        
        <TouchableOpacity
          onPress={(e) => { e.stopPropagation?.(); if (onPressOptions) onPressOptions(); }}
          style={styles.optionsButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        <Text style={styles.description} numberOfLines={2}>{description}</Text>

        {/* Linha indicadora de Tarefas (Aparece apenas se houver tarefas) */}
        {totalTasks > 0 && (
          <View style={styles.taskIndicatorRow}>
            <Ionicons name="checkbox-outline" size={13} color="rgba(255,255,255,0.8)" />
            <Text style={styles.taskIndicatorText}>
              {completedTasks}/{totalTasks} tarefas
            </Text>
          </View>
        )}
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.progressCircle}>
          <Text style={styles.progressCircleText}>{progress}%</Text>
        </View>
        <TouchableOpacity
          onPress={(e) => { e.stopPropagation?.(); if (onPressArrow) onPressArrow(); }}
          style={styles.arrowButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-forward" size={18} color={color} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    minHeight: 185, // Leve aumento para acomodar a linha de tarefas sem espremer
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardUrgentBorder: {
    borderColor: 'rgba(255, 255, 255, 0.4)', // Destaca o contorno do card no modo Dark
    shadowColor: '#FF453A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5, // Sombra sutil no Android para o card urgente
  },
  exampleBadge: {
    position: 'absolute',
    top: 12,
    right: 44,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 10,
  },
  exampleBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  emojiContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 10,
  },
  emojiText: { fontSize: 18 },
  urgentBadge: {
    backgroundColor: '#FF453A', // Vermelho vibrante padrão de sistemas Dark modernos
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  urgentText: { 
    color: '#FFFFFF', 
    fontSize: 9, 
    fontWeight: '900', // Fonte mais pesada para dar autoridade ao aviso
    letterSpacing: 0.3 
  },
  optionsButton: { marginLeft: 'auto', padding: 4 },
  body: { marginTop: 8, flex: 1, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#FFF', marginBottom: 2 },
  subtitle: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  description: { fontSize: 12, color: 'rgba(255,255,255,0.85)', lineHeight: 16 },
  
  // Estilização do novo indicador de tarefas
  taskIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start', // Ocupa apenas o tamanho do texto
  },
  taskIndicatorText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },

  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  progressCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircleText: { fontSize: 11, color: '#FFF', fontWeight: 'bold' },
  arrowButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});