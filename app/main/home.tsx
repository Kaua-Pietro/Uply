import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, FlatList, Image, Modal, Pressable, ScrollView, Text, TouchableOpacity, View, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import UplyMind from '../../src/components/AIPersonalCoach/AIPersonalCoach';
import WeeklyCalendar from '../../src/components/calendario/WeeklyCalendar';
import { Card } from '../../src/components/Card/Card';
import { styles } from '../../src/constants/styles/home/styles';
import { auth, db } from '../../src/services/firebaseconfig';

import Animated2, { Easing, FadeIn, interpolate, Layout, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, } from 'react-native-reanimated';

interface UserData { name: string; photoUrl?: string }
interface Categoria { id: string; nome: string; icone: string }

interface Task {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  timeText: string;
  completed: boolean;
  priority: 'alta' | 'media' | 'baixa';
  isUrgent: boolean;
  isPro?: boolean; 
  category: string;
  color: string;
  emoji: string;
  subtasks?: { text: string; completed: boolean }[];
  dateText?: string;
}

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
};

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

const getTaskProgress = (task: Task) => {
  if (task.completed) return 100;
  if (!task.subtasks || task.subtasks.length === 0) return 0;
  const completedCount = task.subtasks.filter(s => s.completed).length;
  return Math.round((completedCount / task.subtasks.length) * 100);
};

const formatarDataBR = (dataString?: string) => {
  if (!dataString) return '';
  const dataLimpa = dataString.includes('T') ? dataString.split('T')[0] : dataString;
  const parts = dataLimpa.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`; 
  }
  return dataLimpa;
};

const CATEGORIES: Categoria[] = [
  { id: 'all', nome: 'Todas', icone: 'grid-outline' },
  { id: 'work', nome: 'Trabalho', icone: 'briefcase-outline' },
  { id: 'study', nome: 'Estudos', icone: 'book-outline' },
  { id: 'personal', nome: 'Pessoal', icone: 'home-outline' },
];

const today = new Date();
const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

const EXAMPLE_TASK: Task = {
  id: 'example-task',
  title: 'Minha primeira tarefa',
  subtitle: 'Pessoal',
  description: 'Toque neste card para abrir e gerenciar suas subtarefas locais de teste!',
  timeText: '09:00',
  completed: false,
  priority: 'media',
  isUrgent: false,
  isPro: false,
  category: 'personal',
  color: '#A855F7',
  emoji: '✨',
  dateText: todayString,
  subtasks: [
    { text: 'Explorar o app', completed: false },
    { text: 'Crie sua primeira tarefa', completed: false },
  ],
};

const CARD_WIDTH = Dimensions.get('window').width - 56;

const CarouselItem = React.memo(({ item, catNome, onGoToDetail, onOpenMenu }: any) => {
  const cardRef = useRef<View>(null);
  return (
    <View style={{ width: CARD_WIDTH }} ref={cardRef}>
      <Card
        title={item.title}
        subtitle={catNome}
        description={item.description || 'Toque para ver os detalhes.'}
        color={item.color}
        emoji={item.emoji}
        isPro={item.isUrgent || item.isPro}
        isExample={false} 
        progress={getTaskProgress(item)} 
        subtasks={item.subtasks}
        onPressAction={() => onGoToDetail(item)}
        onPressArrow={() => onGoToDetail(item)}
        onPressOptions={() => {
          cardRef.current?.measure((_fx, _fy, _w, _h, _px, py) => {
            onOpenMenu(item, py + 20); 
          });
        }}
      />
    </View>
  );
});

function EmptyCard({ category }: { category: string }) {
  const fadeIn = useSharedValue(0);
  const float = useSharedValue(0);
  const iconPulse = useSharedValue(0);

  useEffect(() => {
    fadeIn.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) });

    float.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 3200, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 3200, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    iconPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
    transform: [{ translateY: interpolate(fadeIn.value, [0, 1], [8, 0]) }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value },
      { scale: 0.96 + (iconPulse.value * 0.04) },
    ],
  }));

  const getDynamicContent = () => {
    switch (category) {
      case 'work':
        return { title: 'Mesa limpa', desc: 'Nenhuma tarefa de trabalho pendente.\nÓtimo momento para focar ou pausar.' };
      case 'study':
        return { title: 'Mente livre', desc: 'Sessão de estudos em dia.\nO conhecimento foi absorvido!' };
      case 'personal':
        return { title: 'Tempo pra você', desc: 'Sua rotina pessoal está tranquila.\nAproveite o seu momento.' };
      default:
        return { title: 'Dia livre', desc: 'Nenhuma tarefa pendente.\nToque em + para começar.' };
    }
  };

  const content = getDynamicContent();

  return (
    <Animated2.View
      style={[
        {
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: '#1A1A1D',
          borderWidth: 1,
          borderColor: '#2B2B2F',
          padding: 24,
          minHeight: 175,
          justifyContent: 'space-between',
        },
        containerStyle,
      ]}
    >
      <View style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(168,85,247,0.08)' }} />
      <View style={{ position: 'absolute', bottom: -10, left: -10, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(124,58,237,0.06)' }} />

      <Animated2.View
        style={[
          {
            alignSelf: 'center',
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: 'rgba(168,85,247,0.15)',
            borderWidth: 1,
            borderColor: 'rgba(168,85,247,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
          },
          iconStyle,
        ]}
      >
        <Ionicons name="checkmark-done-outline" size={28} color="#A855F7" />
      </Animated2.View>

      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={{ color: '#E5E5EA', fontSize: 17, fontWeight: 'bold' }}>{content.title}</Text>
        <Text style={{ color: '#505055', fontSize: 13, textAlign: 'center', lineHeight: 18 }}>
          {content.desc}
        </Text>
      </View>
    </Animated2.View>
  );
}

interface MenuOption { label: string; icon: string; color?: string; onPress: () => void }

function ContextMenu({ visible, onClose, options, anchorY }: {
  visible: boolean;
  onClose: () => void;
  options: MenuOption[];
  anchorY?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 200 }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 100, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent animationType="none" visible={visible} onRequestClose={onClose}>
      <Pressable style={{ flex: 1 }} onPress={onClose}>
        <Animated.View
          style={{
            position: 'absolute',
            right: 20,
            top: (anchorY || 200) + 8,
            opacity,
            transform: [{ scale }],
            backgroundColor: '#1E1E22',
            borderRadius: 14,
            borderWidth: 1,
            borderColor: '#2B2B2F',
            minWidth: 180,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.4,
            shadowRadius: 16,
            elevation: 10,
          }}
        >
          {options.map((opt, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.7}
              onPress={() => { onClose(); setTimeout(opt.onPress, 150); }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: idx < options.length - 1 ? 1 : 0,
                borderBottomColor: '#2B2B2F',
              }}
            >
              <Ionicons name={opt.icon as any} size={18} color={opt.color || '#E5E5EA'} />
              <Text style={{ color: opt.color || '#E5E5EA', fontSize: 14, fontWeight: '500' }}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

function ProgressRing({ progress }: { progress: number }) {
  const size = 50;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const safeProgress = isNaN(progress) ? 0 : Math.max(0, Math.min(100, progress));
  const strokeDashoffset = circumference - (safeProgress / 100) * circumference;

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2B2B2F"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#A855F7"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      <Text style={{ color: '#E5E5EA', fontSize: 12, fontWeight: 'bold' }}>{safeProgress}%</Text>
    </View>
  );
}

function TaskRow({ task, onToggle, onDelete, onEdit, onPress }: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onPress: () => void;
}) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuY, setMenuY] = useState(200);
  const btnRef = useRef<View>(null);

  const prioridadeCor = task.priority === 'alta' ? '#FF4A4A' : task.priority === 'media' ? '#F59E0B' : task.color;
  const isActuallyUrgent = task.isUrgent || task.isPro;

  const handleOptionsPress = () => {
    btnRef.current?.measure((_fx, _fy, _w, _h, _px, py) => {
      setMenuY(py);
      setMenuVisible(true);
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Animated2.View entering={FadeIn.duration(180)} layout={Layout.springify()}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={[styles.mainTaskCard, task.completed && styles.mainTaskCardCompleted]}
      >
        <View style={[styles.taskCategoryIndicator, { backgroundColor: prioridadeCor }]} />

        <TouchableOpacity activeOpacity={0.7} style={styles.checkboxArea} onPress={onToggle}>
          <Ionicons
            size={26}
            color={task.completed ? '#A855F7' : '#4B4B4B'}
            name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
          />
        </TouchableOpacity>

        <View style={styles.taskCardContent}>
          <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
            {task.emoji} {task.title}
          </Text>
          
          <View style={styles.taskTagsRow}>
            {task.dateText ? (
              <View style={[styles.taskTimeBadge, { marginRight: 6 }]}>
                <Ionicons size={11} color="#8E8E93" name="calendar-outline" />
                <Text style={styles.taskTimeText}>{formatarDataBR(task.dateText)}</Text>
              </View>
            ) : null}

            <View style={styles.taskTimeBadge}>
              <Ionicons size={11} color="#8E8E93" name="time-outline" />
              <Text style={styles.taskTimeText}>{task.timeText}</Text>
            </View>

            {isActuallyUrgent && !task.completed && (
              <View style={styles.priorityBadge}>
                <Text style={styles.priorityText}>Urgente</Text>
              </View>
            )}
          </View>

        </View>

        <TouchableOpacity
          ref={btnRef as any}
          activeOpacity={0.7}
          style={styles.taskOptionsButton}
          onPress={handleOptionsPress}
        >
          <Ionicons size={18} color="#55555A" name="ellipsis-vertical" />
        </TouchableOpacity>
      </TouchableOpacity>

      <ContextMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        anchorY={menuY}
        options={[
          { label: 'Editar tarefa', icon: 'create-outline', color: '#E5E5EA', onPress: onEdit },
          { label: 'Excluir tarefa', icon: 'trash-outline', color: '#FF4A4A', onPress: onDelete },
        ]}
      />
    </Animated2.View>
  );
}

export default function Home() {
  const router = useRouter();

  const [userData, setUserData] = useState<UserData | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showCompleted, setShowCompleted] = useState(false);
  const [cardMenuVisible, setCardMenuVisible] = useState(false);
  const [cardMenuTask, setCardMenuTask] = useState<Task | null>(null);
  const [cardMenuY, setCardMenuY] = useState(200); 

  const [exampleTask, setExampleTask] = useState<Task>(EXAMPLE_TASK);
  const [showExample, setShowExample] = useState(true);
  const [exampleModalVisible, setExampleModalVisible] = useState(false);

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) { setHasCompletedOnboarding(false); return; }
    AsyncStorage.getItem(`onboarding_${user.uid}`)
      .then(val => setHasCompletedOnboarding(val === 'true'))
      .catch(() => setHasCompletedOnboarding(false));
  }, []);

  useEffect(() => {
    if (hasCompletedOnboarding !== false || loadingTasks || tasks.length === 0) return;
    const user = auth.currentUser;
    if (!user) return;
    AsyncStorage.setItem(`onboarding_${user.uid}`, 'true').catch(() => { });
    setHasCompletedOnboarding(true);
  }, [tasks.length, loadingTasks, hasCompletedOnboarding]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) { setLoadingUser(false); setLoadingTasks(false); return; }

    const unsubUser = onSnapshot(doc(db, 'usuarios', user.uid), snap => {
      const d = snap.data();
      setUserData({
        name: d?.nome || d?.Nome || d?.name || d?.name || d?.username || user.displayName || 'Usuário',
        photoUrl: d?.foto || d?.Foto || d?.photoUrl || d?.photoURL || user.photoURL || undefined,
      });
      setLoadingUser(false);
    });

    const unsubTasks = onSnapshot(collection(db, 'usuarios', user.uid, 'tarefas'), snap => {
      const lista: Task[] = [];
      snap.forEach(item => {
        const d = item.data();

        let rawDate = d.dateText || d.date || d.data || '';
        let finalDateText = rawDate;
        
        if (rawDate.includes('T')) {
          finalDateText = rawDate.split('T')[0];
        } else if (rawDate.includes('/')) {
          const parts = rawDate.split('/');
          if (parts.length === 3) {
            finalDateText = `${parts[2]}-${parts[1]}-${parts[0]}`;
          }
        }

        const isTaskActuallyUrgent = d.isUrgent || d.isPro || checkIsUrgentByTime(d.timeText || 'Sem horário');

        lista.push({
          id: item.id,
          title: d.title || 'Tarefa sem título',
          subtitle: d.subtitle || '',
          description: d.description || '',
          timeText: d.timeText || 'Sem horário',
          completed: d.completed || false,
          priority: d.priority || 'media',
          isUrgent: isTaskActuallyUrgent,
          isPro: isTaskActuallyUrgent, 
          category: d.category || 'personal',
          color: d.color || '#A855F7',
          emoji: d.emoji || '✨',
          subtasks: d.subtasks || [],
          dateText: finalDateText, 
        });
      });
      setTasks(lista);
      setLoadingTasks(false);
    });

    return () => { unsubUser(); unsubTasks(); };
  }, []);

  const allTasks = useMemo(() => {
    if (hasCompletedOnboarding === false && showExample && tasks.length === 0) {
      return [exampleTask];
    }
    return tasks;
  }, [tasks, hasCompletedOnboarding, showExample, exampleTask]);

  const filteredTasks = useMemo(
    () => selectedCategory === 'all' ? allTasks : allTasks.filter(t => t.category === selectedCategory),
    [selectedCategory, allTasks]
  );

  const pendingTasks = useMemo(() => filteredTasks.filter(t => !t.completed), [filteredTasks]);
  const completedTasks = useMemo(() => filteredTasks.filter(t => t.completed), [filteredTasks]);

  const currentProgress = useMemo(() => {
    if (filteredTasks.length === 0) return 0;
    let totalCompletedProgress = 0;
    filteredTasks.forEach(t => { totalCompletedProgress += getTaskProgress(t); });
    return Math.round(totalCompletedProgress / filteredTasks.length);
  }, [filteredTasks]);

  const currentUrgentCount = useMemo(
    () => filteredTasks.filter(t => t.isPro && !t.completed).length,
    [filteredTasks]
  );

  const headerPhrase = useMemo(() => {
    if (loadingTasks) return 'Sincronizando seu dia...';
    if (allTasks.length === 0) return 'Vamos planejar seu dia? 🚀';
    if (pendingTasks.length === 0) return 'Tudo concluído por hoje! 🎉';
    if (currentUrgentCount > 0) {
      return `Foco! Você tem ${currentUrgentCount} tarefa${currentUrgentCount > 1 ? 's' : ''} urgente${currentUrgentCount > 1 ? 's' : ''}. 🔥`;
    }
    return `Você tem ${pendingTasks.length} tarefa${pendingTasks.length > 1 ? 's' : ''} para hoje. 🎯`;
  }, [loadingTasks, allTasks.length, pendingTasks.length, currentUrgentCount]);

  const toggleTask = async (taskId: string, current: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (taskId === 'example-task') {
      setExampleTask(prev => {
        const nextCompleted = !prev.completed;
        const updatedSubs = prev.subtasks?.map(s => ({ ...s, completed: nextCompleted })) || [];
        return { ...prev, completed: nextCompleted, subtasks: updatedSubs };
      });
      return;
    }

    const user = auth.currentUser;
    if (!user) return;
    try {
      await updateDoc(doc(db, 'usuarios', user.uid, 'tarefas', taskId), { completed: !current });
    } catch (e) { console.log(e); }
  };

  const deleteTask = (taskId: string) => {
    Alert.alert(
      'Excluir tarefa',
      'Tem certeza? Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir', style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            
            if (taskId === 'example-task') {
              setShowExample(false);
              const user = auth.currentUser;
              if (user) {
                AsyncStorage.setItem(`onboarding_${user.uid}`, 'true').catch(() => { });
                setHasCompletedOnboarding(true);
              }
              return;
            }

            const user = auth.currentUser;
            if (!user) return;
            try {
              await deleteDoc(doc(db, 'usuarios', user.uid, 'tarefas', taskId));
            } catch (e) { console.log(e); }
          },
        },
      ]
    );
  };

  const goToTaskDetail = (task: Task) => {
    if (task.id === 'example-task') {
      setExampleModalVisible(true);
      return;
    }
    router.push({
      pathname: '/vertarefa',
      params: { id: task.id }
    } as any); 
  };

  const goToEditTask = (task: Task) => {
    if (task.id === 'example-task') {
      Alert.alert('Modo de Teste', 'Não é possível editar dados estruturais da tarefa padrão de Onboarding.');
      return;
    }
    router.push({
      pathname: '/editar-tarefa', 
      params: { id: task.id }
    } as any);
  };

  const openCardMenu = (task: Task, yPos?: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCardMenuTask(task);
    if (yPos) setCardMenuY(yPos); 
    setCardMenuVisible(true);
  };

  const carouselTasks = pendingTasks;

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>

        <View style={styles.headerContainer}>
          <View style={styles.leftSection}>
            {loadingUser ? (
              <View style={styles.avatarPlaceholder}>
                <ActivityIndicator size="small" color="#A855F7" />
              </View>
            ) : userData?.photoUrl ? (
              <Image source={{ uri: userData.photoUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarIconPlaceholder}>
                <Ionicons size={22} color="#505055" name="person" />
              </View>
            )}
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.greetingText}>
                {getGreeting()},{' '}
                <Text style={{ color: '#C084FC' }}>{userData?.name?.split(' ')[0]}</Text>
              </Text>
              <Text style={styles.subtitleText} numberOfLines={1} adjustsFontSizeToFit>
                {headerPhrase}
              </Text>
            </View>
          </View>
          <TouchableOpacity activeOpacity={0.7} style={styles.iconButton} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <Ionicons size={22} color="#E5E5EA" name="notifications-outline" />
          </TouchableOpacity>
        </View>

        <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          <View style={styles.calendarWrapper}>
            <WeeklyCalendar tasks={allTasks} />
          </View>

          <View style={styles.paddedContent}>
            {!loadingTasks && (
              <Animated2.View entering={FadeIn.duration(220)}>
                <UplyMind tasks={filteredTasks} dailyProgress={currentProgress} userName={userData?.name} />
              </Animated2.View>
            )}
          </View>

          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { paddingHorizontal: 20 }]}>Categorias</Text>
            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesList}
              renderItem={({ item }) => {
                const selected = item.id === selectedCategory;
                return (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.categoryCard, selected && styles.categoryCardSelected]}
                    onPress={() => { Haptics.selectionAsync(); setSelectedCategory(item.id); }}
                  >
                    <Ionicons size={14} style={styles.categoryIcon} name={item.icone as any} color={selected ? '#0F0F10' : '#707076'} />
                    <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{item.nome}</Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>

          <View style={styles.paddedContent}>

            <View style={{ marginHorizontal: -20, marginTop: 10, marginBottom: 20 }}>
              {loadingTasks || hasCompletedOnboarding === null ? null
                : carouselTasks.length === 0 ? (
                  <View style={{ paddingHorizontal: 20 }}>
                    <EmptyCard category={selectedCategory} />
                  </View>
                ) : (
                  <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
                    snapToInterval={CARD_WIDTH + 16}
                    decelerationRate="fast"
                    data={carouselTasks}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                      const catNome = CATEGORIES.find(c => c.id === item.category)?.nome || 'Tarefa';
                      return (
                        <CarouselItem 
                          item={item} 
                          catNome={catNome} 
                          onGoToDetail={goToTaskDetail} 
                          onOpenMenu={openCardMenu} 
                        />
                      );
                    }}
                  />
                )
              }
            </View>

            {cardMenuTask && (
              <ContextMenu
                visible={cardMenuVisible}
                onClose={() => setCardMenuVisible(false)}
                anchorY={cardMenuY} 
                options={[
                  { label: 'Editar tarefa', icon: 'create-outline', color: '#A855F7', onPress: () => goToEditTask(cardMenuTask) },
                  { label: 'Excluir tarefa', icon: 'trash-outline', color: '#FF4A4A', onPress: () => deleteTask(cardMenuTask.id) },
                ]}
              />
            )}

            <View style={styles.dashboardRow}>
              <View style={styles.miniCardLeft}>
                <Text style={styles.miniCardTitle}>Progresso</Text>
                <View style={styles.progressContainer}>
                  <ProgressRing progress={currentProgress} />
                  <Text style={styles.progressStatus}>
                    {currentProgress >= 70 ? 'Mandando bem 🚀' : 'Continue avançando'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.miniCardRight}
                onPress={() => router.push('/main/metricas')}
              >
                <View style={styles.urgentHeaderRow}>
                  <Text style={styles.miniCardTitle}>Urgentes</Text>
                  <Ionicons size={16} name="alert-circle" color={currentUrgentCount > 0 ? '#FF4A4A' : '#3A3A3D'} />
                </View>
                <Text style={[styles.urgentCountText, { color: currentUrgentCount > 0 ? '#FFF' : '#505055' }]}>
                  {currentUrgentCount}
                </Text>
                <Text style={styles.urgentSubtitle}>
                  {currentUrgentCount > 0 ? 'Ver todas' : 'Nenhuma pendência'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.taskSection}>
              <View style={styles.taskHeaderRow}>
                <Text style={styles.sectionTitle}>Tarefas</Text>
              </View>

              {loadingTasks ? (
                <ActivityIndicator size="small" color="#A855F7" style={{ marginTop: 20 }} />
              ) : pendingTasks.length === 0 ? (
                <View style={styles.emptyStateContainerClean}>
                  <View style={styles.emptyStateTextWrapper}>
                    <Text style={styles.emptyStateTitleClean}>Tudo concluído</Text>
                    <Text style={styles.emptyStateSubtitleClean}>
                      Aproveite o espaço livre para focar em você ou mapear novas metas.
                    </Text>
                  </View>
                </View>
              ) : (
                pendingTasks.map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={() => toggleTask(task.id, task.completed)}
                    onDelete={() => deleteTask(task.id)}
                    onEdit={() => goToEditTask(task)}
                    onPress={() => goToTaskDetail(task)}
                  />
                ))
              )}
            </View>

            {completedTasks.length > 0 && (
              <View style={[styles.taskSection, { marginTop: 8 }]}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.taskHeaderRow, {
                    backgroundColor: '#1A1A1D',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderWidth: 1,
                    borderColor: '#2B2B2F',
                  }]}
                  onPress={() => { Haptics.selectionAsync(); setShowCompleted(prev => !prev); }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="checkmark-circle" size={18} color="#A855F7" />
                    <Text style={[styles.sectionTitle, { fontSize: 14, color: '#A0A0A5' }]}>
                      Concluídas ({completedTasks.length})
                    </Text>
                  </View>
                  <Ionicons name={showCompleted ? 'chevron-up' : 'chevron-down'} size={18} color="#505055" />
                </TouchableOpacity>

                {showCompleted && (
                  <Animated2.View entering={FadeIn.duration(200)} style={{ marginTop: 8 }}>
                    {completedTasks.map(task => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onToggle={() => toggleTask(task.id, task.completed)}
                        onDelete={() => deleteTask(task.id)}
                        onEdit={() => goToEditTask(task)}
                        onPress={() => goToTaskDetail(task)}
                      />
                    ))}
                  </Animated2.View>
                )}
              </View>
            )}

          </View>
        </ScrollView>

        {/* MODAL INTERATIVO: SUBTAREFAS DO CARD DE EXEMPLO */}
        <Modal
          visible={exampleModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setExampleModalVisible(false)}
        >
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' }} onPress={() => setExampleModalVisible(false)}>
            <View style={{ backgroundColor: '#141416', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, borderWidth: 1, borderColor: '#2B2B2F', borderBottomWidth: 0, maxHeight: '75%' }} onStartShouldSetResponder={() => true}>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Text style={{ fontSize: 32 }}>{exampleTask.emoji}</Text>
                <TouchableOpacity onPress={() => setExampleModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#E5E5EA" />
                </TouchableOpacity>
              </View>

              <Text style={{ color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 8 }}>{exampleTask.title}</Text>
              <Text style={{ color: '#8E8E93', fontSize: 14, lineHeight: 20, marginBottom: 24 }}>{exampleTask.description}</Text>

              <Text style={{ color: '#A855F7', fontSize: 12, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase' }}>Subtarefas Interativas</Text>
              
              {exampleTask.subtasks?.map((sub, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.7}
                  style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1D', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#2B2B2F' }}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    const updatedSubs = [...(exampleTask.subtasks || [])];
                    updatedSubs[index].completed = !updatedSubs[index].completed;
                    
                    const checkAllDone = updatedSubs.every(s => s.completed);
                    setExampleTask(prev => ({
                      ...prev,
                      subtasks: updatedSubs,
                      completed: checkAllDone
                    }));
                  }}
                >
                  <Ionicons
                    name={sub.completed ? "checkbox" : "square-outline"}
                    size={20}
                    color={sub.completed ? "#A855F7" : "#505055"}
                  />
                  <Text style={[{ color: '#E5E5EA', fontSize: 14, marginLeft: 12, flex: 1 }, sub.completed && { color: '#505055', textDecorationLine: 'line-through' }]}>
                    {sub.text}
                  </Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,74,74,0.2)', backgroundColor: 'rgba(255,74,74,0.05)' }}
                onPress={() => {
                  setExampleModalVisible(false);
                  deleteTask('example-task');
                }}
              >
                <Ionicons name="trash-outline" size={16} color="#FF4A4A" />
                <Text style={{ color: '#FF4A4A', fontSize: 14, fontWeight: '600' }}>Excluir tarefa de exemplo</Text>
              </TouchableOpacity>

            </View>
          </Pressable>
        </Modal>

      </SafeAreaView>
    </View>
  );
}