import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import * as NavigationBar from 'expo-navigation-bar';
import { useEffect } from 'react';
import { auth, db } from '../src/services/firebaseconfig'; 
import { styles } from '../src/constants/styles/vertarefa/styles';

interface Subtask {
  text: string;
  completed: boolean;
}

interface TaskData {
  id: string;
  title: string;
  subtasks: Subtask[];
}

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams(); 

  const [task, setTask] = useState<TaskData | null>(null);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setBackgroundColorAsync('#0F0F10');
      NavigationBar.setButtonStyleAsync('light');
    }
  }, []);

 
  useFocusEffect(
    useCallback(() => {
      const fetchTask = async () => {
        if (!id) return;
        const user = auth.currentUser;
        if (!user) return;

        try {
          const docRef = doc(db, 'usuarios', user.uid, 'tarefas', id as string);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setTask({
              id: docSnap.id,
              title: data.title || 'Sem título',
              subtasks: data.subtasks || [],
            });
            setSubtasks(data.subtasks || []);
          }
        } catch (error) {
          console.error("Erro ao buscar tarefa:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchTask();
    }, [id])
  );

  const totalSubtasks = subtasks.length;
  const completedCount = subtasks.filter(sub => sub.completed).length;
  const pendingCount = totalSubtasks - completedCount;
  
  const progressPercentage = totalSubtasks > 0 
    ? Math.round((completedCount / totalSubtasks) * 100) 
    : 0;

  const handleToggleSubtask = async (index: number) => {
    const updatedSubtasks = [...subtasks];
    updatedSubtasks[index].completed = !updatedSubtasks[index].completed;
    
    setSubtasks(updatedSubtasks);

    const user = auth.currentUser;
    if (user && task) {
      try {
        const docRef = doc(db, 'usuarios', user.uid, 'tarefas', task.id);
        await updateDoc(docRef, { subtasks: updatedSubtasks });
      } catch (error) {
        console.error("Erro ao atualizar subtarefa:", error);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]} edges={['top', 'bottom']}>
        <ActivityIndicator size="large" color="#A855F7" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#A855F7" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle} numberOfLines={1}>
          {task?.title || 'Tarefa não encontrada'}
        </Text>
        
        <View style={{ width: 48 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>{progressPercentage}%</Text>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsLeft}>
            <Text style={styles.statsNumber}>{totalSubtasks}</Text>
            <Text style={styles.statsLabel}>SUBTAREFAS</Text>
          </View>
          
          <View style={styles.statsRight}>
            <View style={styles.statRow}>
              <Text style={styles.statCountConcluidas}>{completedCount}</Text>
              <Text style={styles.statText}>concluídas</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statCountPendentes}>{pendingCount}</Text>
              <Text style={styles.statText}>pendentes</Text>
            </View>
          </View>
        </View>

        {totalSubtasks > 0 && <Text style={styles.sectionTitle}>Tarefas</Text>}

        {subtasks.map((item, index) => (
          <TouchableOpacity
            key={index.toString()}
            style={[styles.taskItem, item.completed && styles.taskItemCompleted]}
            activeOpacity={0.7}
            onPress={() => handleToggleSubtask(index)}
          >
            <View style={styles.checkboxArea}>
              <Ionicons
                size={24}
                color={item.completed ? '#A855F7' : '#4B4B4B'}
                name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
              />
            </View>
            <Text style={[styles.taskText, item.completed && styles.taskTextChecked]}>
              {item.text}
            </Text>
          </TouchableOpacity>
        ))}

      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => {
          if (task?.id) {
            router.push({
              pathname: '/editar-tarefa',
              params: { id: task.id }
            });
          }
        }}
      >
        <Ionicons name="create-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}