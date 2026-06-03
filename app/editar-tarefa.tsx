import React, { useState, useEffect } from 'react';
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    ActivityIndicator, 
    Alert, 
    ScrollView, 
    KeyboardAvoidingView, 
    Platform, 
    StyleSheet 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import DateTimePicker from '@react-native-community/datetimepicker';

import { auth, db } from '../src/services/firebaseconfig';



const EMOJIS = ['✨', '🍳', '📚', '💪', '🎨', '💼', '🏃', '🎯', '🛒', '💻', '🧘', '🎧'];
const COLORS = ['#A855F7', '#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
const CATEGORIES = [
    { id: 'personal', nome: 'Pessoal', icone: 'home' },
    { id: 'work', nome: 'Trabalho', icone: 'briefcase' },
    { id: 'study', nome: 'Estudos', icone: 'book' },
];

interface Subtask {
    id: string;
    text: string;
    completed: boolean;
}

export default function EditarTarefaScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();

   
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [emoji, setEmoji] = useState('✨');
    const [color, setColor] = useState('#A855F7');
    const [category, setCategory] = useState('personal');
    const [isUrgent, setIsUrgent] = useState(false);

    
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

   
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);

  
    useEffect(() => {
        const fetchTask = async () => {
            const user = auth.currentUser;
            if (!user || !id) return;

            try {
                const docRef = doc(db, 'usuarios', user.uid, 'tarefas', id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setTitle(data.title || '');
                    setDescription(data.description || '');
                    setEmoji(data.emoji || '✨');
                    setColor(data.color || '#A855F7');
                    setCategory(data.category || 'personal');
                    setIsUrgent(data.isUrgent || data.priority === 'alta' || false);

                    if (data.dateText) {
                        setDate(new Date(data.dateText));
                    }

                  
                    const rawSubtasks = data.subtarefas || data.subtasks || [];
                    const formattedSubtasks = rawSubtasks.map((item: any, index: number) => {
                        if (typeof item === 'string') {
                            return { id: `${index}-${Date.now()}`, text: item, completed: false };
                        }
                        return {
                            id: item.id || `${index}-${Date.now()}`,
                            text: item.text || item.title || item.texto || item.nome || '',
                            completed: !!(item.completed || item.done || item.concluido),
                        };
                    });

                    setSubtasks(formattedSubtasks);
                } else {
                    Alert.alert('Erro', 'Tarefa não encontrada.');
                    router.back();
                }
            } catch (error) {
                console.error("Erro ao carregar tarefa:", error);
                Alert.alert('Erro', 'Não foi possível carregar os dados da tarefa.');
            } finally {
                setLoading(false);
            }
        };

        fetchTask();
    }, [id]);

  

    const handleAddSubtask = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSubtasks([...subtasks, { id: Date.now().toString(), text: '', completed: false }]);
    };

    const handleUpdateSubtaskText = (id: string, text: string) => {
        setSubtasks(subtasks.map(st => st.id === id ? { ...st, text } : st));
    };

    const handleToggleSubtask = (id: string) => {
        Haptics.selectionAsync();
        setSubtasks(subtasks.map(st => st.id === id ? { ...st, completed: !st.completed } : st));
    };

    const handleRemoveSubtask = (id: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSubtasks(subtasks.filter(st => st.id !== id));
    };

    const formatTime = (d: Date) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const formatDate = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

   
    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Ops', 'O título da tarefa não pode estar vazio.');
            return;
        }

        setSaving(true);
        const user = auth.currentUser;

        try {
            if (user && id) {
                const docRef = doc(db, 'usuarios', user.uid, 'tarefas', id as string);
                
                const validSubtasks = subtasks
                    .filter(st => st.text.trim() !== '')
                    .map(st => ({ text: st.text, completed: st.completed }));

                await updateDoc(docRef, {
                    title,
                    description,
                    emoji,
                    color,
                    category,
                    isUrgent,
                    priority: isUrgent ? 'alta' : 'media', 
                    timeText: formatTime(date),
                    dateText: date.toISOString(),
                    subtarefas: validSubtasks, 
                    subtasks: validSubtasks,   
                });
                
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                router.back();
            }
        } catch (error) {
            console.error("Erro ao salvar alterações:", error);
            Alert.alert('Erro', 'Não foi possível salvar as alterações.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#A855F7" />
            </View>
        );
    }


    const completedCount = subtasks.filter(st => st.completed).length;
    const totalCount = subtasks.filter(st => st.text.trim() !== '').length;
    const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

                {/* HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                        <Ionicons name="close" size={24} color="#E5E5EA" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Editar Tarefa</Text>
                    <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveBtn}>
                        {saving ? (
                            <ActivityIndicator size="small" color="#FFF" />
                        ) : (
                            <Text style={[styles.saveBtnText, { color: color }]}>Salvar</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                    {/* PRÉ-VISUALIZAÇÃO */}
                    <Text style={styles.sectionLabel}>Pré-visualização</Text>
                    <Animated.View entering={FadeIn} style={[styles.previewCard, { backgroundColor: color }]}>
                        <View style={styles.previewHeader}>
                            <View style={styles.previewEmojiBox}>
                                <Text style={styles.previewEmoji}>{emoji}</Text>
                            </View>
                            <View style={styles.previewTexts}>
                                <Text style={styles.previewTitle} numberOfLines={1}>{title || 'Título da tarefa'}</Text>
                                <Text style={styles.previewDesc} numberOfLines={1}>
                                    {description || 'Sem descrição'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.previewFooter}>
                            <View style={styles.previewCategoryBadge}>
                                <Text style={styles.previewCategoryText}>
                                    {CATEGORIES.find(c => c.id === category)?.nome || 'Pessoal'}
                                </Text>
                            </View>
                            <Text style={styles.previewPercent}>{progressPercent}% concluído</Text>
                        </View>
                    </Animated.View>

     
                    <Text style={styles.sectionLabel}>Título da Tarefa</Text>
                    <TextInput
                        style={styles.inputArea}
                        placeholder="Ex: Reunião de alinhamento"
                        placeholderTextColor="#505055"
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={styles.sectionLabel}>Descrição</Text>
                    <TextInput
                        style={[styles.inputArea, { height: 100, textAlignVertical: 'top' }]}
                        placeholder="Detalhes adicionais..."
                        placeholderTextColor="#505055"
                        multiline
                        value={description}
                        onChangeText={setDescription}
                    />

       
                    <Text style={styles.sectionLabel}>Escolha um Emoji</Text>
                    <View style={styles.gridContainer}>
                        {EMOJIS.map(emj => (
                            <TouchableOpacity
                                key={emj}
                                style={[styles.gridItem, emoji === emj && { borderColor: color, backgroundColor: '#1A1A1D' }]}
                                onPress={() => { Haptics.selectionAsync(); setEmoji(emj); }}
                            >
                                <Text style={{ fontSize: 20 }}>{emj}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

        
                    <Text style={styles.sectionLabel}>Cor do Card</Text>
                    <View style={styles.colorRow}>
                        {COLORS.map(c => (
                            <TouchableOpacity
                                key={c}
                                style={[styles.colorCircle, { backgroundColor: c }, color === c && styles.colorCircleSelected]}
                                onPress={() => { Haptics.selectionAsync(); setColor(c); }}
                            />
                        ))}
                    </View>


                    <Text style={styles.sectionLabel}>Categoria</Text>
                    <View style={styles.rowSelectors}>
                        {CATEGORIES.map(cat => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[styles.selectorBtn, category === cat.id && { borderColor: color, backgroundColor: '#1A1A1D' }]}
                                onPress={() => { Haptics.selectionAsync(); setCategory(cat.id); }}
                            >
                                <Ionicons name={cat.icone as any} size={16} color={category === cat.id ? color : '#A0A0A5'} />
                                <Text style={[styles.selectorText, category === cat.id && { color: '#FFF' }]}>{cat.nome}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

            
                    <View style={styles.dateTimeRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sectionLabel}>Data</Text>
                            <TouchableOpacity style={styles.timePickerBtn} onPress={() => setShowDatePicker(true)}>
                                <Text style={styles.timePickerText}>{formatDate(date)}</Text>
                                <Ionicons name="calendar-outline" size={20} color="#A0A0A5" />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sectionLabel}>Horário</Text>
                            <TouchableOpacity style={styles.timePickerBtn} onPress={() => setShowTimePicker(true)}>
                                <Text style={styles.timePickerText}>{formatTime(date)}</Text>
                                <Ionicons name="time-outline" size={20} color="#A0A0A5" />
                            </TouchableOpacity>
                        </View>
                    </View>

    
                    <Text style={styles.sectionLabel}>Nível de Importância</Text>
                    <TouchableOpacity
                        onPress={() => { Haptics.selectionAsync(); setIsUrgent(!isUrgent); }}
                        style={[
                            styles.urgentBtn, 
                            isUrgent ? { borderColor: '#FF4A4A', backgroundColor: 'rgba(255, 74, 74, 0.1)' } : {}
                        ]}
                    >
                        <Ionicons name={isUrgent ? "flame" : "flame-outline"} size={22} color={isUrgent ? "#FF4A4A" : "#505055"} />
                        <Text style={{ color: isUrgent ? '#FF4A4A' : '#505055', fontWeight: 'bold', fontSize: 16 }}>
                            {isUrgent ? 'Sim, é Urgente' : 'Marcar como Urgente?'}
                        </Text>
                    </TouchableOpacity>

             
                    {showDatePicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={(event: any, selectedDate?: Date) => {
                                setShowDatePicker(false);
                                if (selectedDate) setDate(selectedDate);
                            }}
                        />
                    )}

                    {showTimePicker && (
                        <DateTimePicker
                            value={date}
                            mode="time"
                            display="default"
                            onChange={(event: any, selectedDate?: Date) => {
                                setShowTimePicker(false);
                                if (selectedDate) setDate(selectedDate);
                            }}
                        />
                    )}

           
                    <Text style={styles.sectionLabel}>Subtarefas (Passo a Passo)</Text>
                    <Animated.View layout={Layout.springify()}>
                        {subtasks.map((st, index) => (
                            <View key={st.id} style={styles.subtaskRow}>
                                <TouchableOpacity onPress={() => handleToggleSubtask(st.id)} style={styles.checkboxBtn}>
                                    <Ionicons
                                        name={st.completed ? "checkmark-circle" : "ellipse-outline"}
                                        size={26}
                                        color={st.completed ? color : "#505055"}
                                    />
                                </TouchableOpacity>

                                <TextInput
                                    style={[
                                        styles.subtaskInput, 
                                        st.completed && { textDecorationLine: 'line-through', color: '#505055' }
                                    ]}
                                    placeholder={`Ex: Passo ${index + 1}`}
                                    placeholderTextColor="#505055"
                                    value={st.text}
                                    onChangeText={(text) => handleUpdateSubtaskText(st.id, text)}
                                />
                                
                                <TouchableOpacity style={styles.removeSubtaskBtn} onPress={() => handleRemoveSubtask(st.id)}>
                                    <Ionicons name="trash-outline" size={20} color="#FF4A4A" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        
                        <TouchableOpacity style={styles.addSubtaskBtn} onPress={handleAddSubtask}>
                            <Text style={styles.addSubtaskText}>+ Adicionar subtarefa</Text>
                        </TouchableOpacity>
                    </Animated.View>

                  
                    <TouchableOpacity style={[styles.createMainBtn, { backgroundColor: color }]} onPress={handleSave}>
                        <Text style={styles.createMainBtnText}>Salvar Alterações</Text>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}



const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#0F0F10' 
    },
    loadingContainer: { 
        flex: 1, 
        backgroundColor: '#0F0F10', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 20, 
        paddingVertical: 16 
    },
    iconButton: { 
        width: 40, 
        height: 40, 
        justifyContent: 'center', 
        borderWidth: 1, 
        borderColor: '#2B2B2F', 
        borderRadius: 12, 
        alignItems: 'center' 
    },
    headerTitle: { 
        color: '#FFF', 
        fontSize: 18, 
        fontWeight: 'bold' 
    },
    saveBtn: { 
        borderWidth: 1, 
        borderColor: '#2B2B2F', 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        paddingHorizontal: 16, 
        paddingVertical: 10 
    },
    saveBtnText: { 
        fontWeight: 'bold' 
    },
    scrollContent: { 
        paddingHorizontal: 20, 
        paddingBottom: 40 
    },
    sectionLabel: { 
        color: '#707076', 
        fontSize: 12, 
        fontWeight: 'bold', 
        marginTop: 24, 
        marginBottom: 12, 
        textTransform: 'uppercase', 
        letterSpacing: 0.5 
    },
    previewCard: { 
        borderRadius: 16, 
        padding: 20, 
        minHeight: 120, 
        justifyContent: 'space-between' 
    },
    previewHeader: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 12 
    },
    previewEmojiBox: { 
        width: 44, 
        height: 44, 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    previewEmoji: { 
        fontSize: 20 
    },
    previewTexts: { 
        flex: 1 
    },
    previewTitle: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: 'bold', 
        marginBottom: 4 
    },
    previewDesc: { 
        color: 'rgba(255,255,255,0.7)', 
        fontSize: 12 
    },
    previewFooter: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'flex-end', 
        marginTop: 16 
    },
    previewCategoryBadge: { 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        paddingHorizontal: 12, 
        paddingVertical: 4, 
        borderRadius: 8 
    },
    previewCategoryText: { 
        color: '#FFF', 
        fontSize: 10, 
        fontWeight: 'bold' 
    },
    previewPercent: { 
        color: '#FFF', 
        fontSize: 12, 
        fontWeight: '600' 
    },
    inputArea: { 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        padding: 16, 
        color: '#FFF', 
        borderWidth: 1, 
        borderColor: '#2B2B2F', 
        fontSize: 16 
    },
    gridContainer: { 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        gap: 12 
    },
    gridItem: { 
        width: 48, 
        height: 48, 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    colorRow: { 
        flexDirection: 'row', 
        gap: 12 
    },
    colorCircle: { 
        width: 36, 
        height: 36, 
        borderRadius: 18 
    },
    colorCircleSelected: { 
        borderWidth: 3, 
        borderColor: '#FFF' 
    },
    rowSelectors: { 
        flexDirection: 'row', 
        gap: 12 
    },
    selectorBtn: { 
        flex: 1, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: 8, 
        backgroundColor: '#1A1A1D', 
        paddingVertical: 14, 
        borderRadius: 12, 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    selectorText: { 
        color: '#A0A0A5', 
        fontSize: 14, 
        fontWeight: '600' 
    },
    dateTimeRow: { 
        flexDirection: 'row', 
        gap: 16 
    },
    timePickerBtn: { 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        padding: 16, 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    timePickerText: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: 'bold' 
    },
    urgentBtn: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#1A1A1D', 
        padding: 16, 
        borderRadius: 12, 
        justifyContent: 'center', 
        gap: 8, 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    subtaskRow: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 12, 
        marginBottom: 12 
    },
    checkboxBtn: { 
        padding: 4 
    },
    subtaskInput: { 
        flex: 1, 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        padding: 16, 
        color: '#FFF', 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    removeSubtaskBtn: { 
        width: 48, 
        height: 48, 
        backgroundColor: '#1A1A1D', 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#2B2B2F' 
    },
    addSubtaskBtn: { 
        backgroundColor: '#1A1A1D', 
        padding: 14, 
        borderRadius: 12, 
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#2B2B2F', 
        alignSelf: 'flex-start', 
        marginTop: 4 
    },
    addSubtaskText: { 
        color: '#FFF', 
        fontWeight: '600' 
    },
    createMainBtn: { 
        padding: 18, 
        borderRadius: 12, 
        alignItems: 'center', 
        justifyContent: 'center', 
        marginTop: 40 ,
        backgroundColor: '#1A1A1D',
        borderColor: '#2B2B2F',
    },
    createMainBtnText: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: 'bold' 
    }
});