import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { addDoc, collection } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { auth, db } from '../../src/services/firebaseconfig';



const EMOJIS = ['✨', '🍳', '📚', '💪', '🎨', '💼', '🏃', '🎯', '🛒', '💻', '🧘', '🎧'];
const COLORS = ['#A855F7', '#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
const CATEGORIES = [
    { id: 'personal', nome: 'Pessoal', icone: 'home' },
    { id: 'work', nome: 'Trabalho', icone: 'briefcase' },
    { id: 'study', nome: 'Estudos', icone: 'book' },
];
const PRIORITIES = [
    { id: 'alta', nome: 'Alta', cor: '#EF4444' },
    { id: 'media', nome: 'Média', cor: '#F59E0B' },
    { id: 'baixa', nome: 'Baixa', cor: '#10B981' },
];

export default function CreateTask() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

  
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [emoji, setEmoji] = useState('✨');
    const [color, setColor] = useState('#A855F7');
    const [category, setCategory] = useState('personal');
    const [priority, setPriority] = useState('media');

   
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

  
    const [subtasks, setSubtasks] = useState([{ id: Date.now().toString(), text: '' }]);

  
    const [ariaPrompt, setAriaPrompt] = useState('');
    const [isAriaThinking, setIsAriaThinking] = useState(false);

   

    const handleAddSubtask = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSubtasks([...subtasks, { id: Date.now().toString(), text: '' }]);
    };

    const handleUpdateSubtask = (id: string, text: string) => {
        setSubtasks(subtasks.map(st => st.id === id ? { ...st, text } : st));
    };

    const handleRemoveSubtask = (id: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSubtasks(subtasks.filter(st => st.id !== id));
    };

    const formatTime = (d: Date) => {
        return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (d: Date) => {
        return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };


    const handleAriaGenerate = async () => {
        if (!ariaPrompt.trim()) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsAriaThinking(true);

        const systemPrompt = `
Você é a Aria 🦊, a assistente de produtividade inteligente do app UPLY. 
Sua única função é interpretar o pedido do usuário, e retornar APENAS um objeto JSON válido contendo os detalhes da tarefa.

REGRAS CRÍTICAS:
1. ZERO TEXTO EXTRA: Não diga "Aqui está", não use formatação markdown, devolva apenas as chaves { e } com o conteúdo estruturado.
2. CORES EM HEX: O campo "color" DEVE ser obrigatoriamente um código HEX (ex: "#A855F7"). NUNCA use nomes como "azul".
3. SUBTAREFAS EM STRINGS: O campo "subtasks" DEVE ser um array simples de textos.
4. CATEGORIAS EXATAS: "Pessoal", "Trabalho" ou "Estudos".
5. PRIORIDADES EXATAS: "Alta", "Média" ou "Baixa".
6. EMOJI: Apenas 1 emoji.

FORMATO DE SAÍDA OBRIGATÓRIO:
{
  "title": "Título curto",
  "description": "Detalhe da tarefa",
  "emoji": "🦊",
  "color": "#8B5CF6",
  "category": "Pessoal",
  "priority": "Alta",
  "subtasks": ["Passo 1", "Passo 2"]
}
`.trim();

        try {
            const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
            if (!apiKey) throw new Error("API Key não configurada");

            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: ariaPrompt }
                    ],
                    temperature: 0.1,
                })
            });

            const data = await response.json();
            const rawContent = data.choices?.[0]?.message?.content;
            if (!rawContent) throw new Error("Resposta vazia da IA");

            const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error("Formato JSON inválido");

            const parsedData = JSON.parse(jsonMatch[0]);

            if (parsedData.title) setTitle(parsedData.title);
            if (parsedData.description) setDescription(parsedData.description);
            if (parsedData.emoji) setEmoji(parsedData.emoji);
            
            if (parsedData.color && parsedData.color.startsWith('#')) {
                setColor(parsedData.color);
            } else {
                setColor("#8B5CF6");
            }

            if (parsedData.category) setCategory(parsedData.category);
            if (parsedData.priority) setPriority(parsedData.priority);
            if (Array.isArray(parsedData.subtasks)) {
                setSubtasks(parsedData.subtasks.map((text: string) => ({ 
                    id: Math.random().toString(), 
                    text 
                })));
            }

            setAriaPrompt('');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        } catch (error) {
            console.error("Erro na Aria:", error);
            Alert.alert("Aria 🦊", "Deu um erro na minha conexão. Pode tentar novamente?");
        } finally {
            setIsAriaThinking(false);
        }
    };

 

    const handleSaveTask = async () => {
        if (!title.trim()) {
            Alert.alert('Ops', 'Sua tarefa precisa de um título.');
            return;
        }

        const user = auth.currentUser;
        if (!user) return;

        try {
            const validSubtasks = subtasks.filter(st => st.text.trim() !== '').map(st => ({ text: st.text, completed: false }));

         
            const timezoneOffset = date.getTimezoneOffset() * 60000;
            const localISODate = new Date(date.getTime() - timezoneOffset).toISOString();

            await addDoc(collection(db, 'usuarios', user.uid, 'tarefas'), {
                title,
                description,
                emoji,
                color,
                category,
                priority,
                isUrgent: priority === 'alta',
                timeText: formatTime(date),
                dateText: localISODate, 
                completed: false,
                subtasks: validSubtasks,
                createdAt: new Date().toISOString()
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert('Erro', 'Não foi possível salvar a tarefa.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Ionicons name="arrow-back" size={24} color="#E5E5EA" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Nova Tarefa</Text>
                <TouchableOpacity onPress={handleSaveTask} style={styles.saveBtn}>
                    <Text style={styles.saveBtnText}>Salvar</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView 
                    showsVerticalScrollIndicator={false} 
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 110 }]}
                    keyboardShouldPersistTaps="handled" 
                >
       
                    <View style={styles.ariaContainer}>
                        <View style={styles.ariaHeader}>
                            <Text style={styles.ariaTitle}>Aria 🦊</Text>
                            <Text style={styles.ariaSubtitle}>Descreva e eu crio para você</Text>
                        </View>
                        <View style={styles.ariaInputRow}>
                            <TextInput
                                style={styles.ariaInput}
                                placeholder="Ex: Tarefa para estudar amanhã..."
                                placeholderTextColor="#707076"
                                value={ariaPrompt}
                                onChangeText={setAriaPrompt}
                                multiline
                            />
                            <TouchableOpacity
                                onPress={handleAriaGenerate}
                                style={[styles.ariaGenerateBtn, !ariaPrompt && { opacity: 0.5 }]}
                                disabled={!ariaPrompt || isAriaThinking}
                            >
                                {isAriaThinking ? <ActivityIndicator size="small" color="#FFF" /> : <Ionicons name="sparkles" size={20} color="#FFF" />}
                            </TouchableOpacity>
                        </View>
                    </View>

              
                    <Text style={styles.sectionLabel}>PRÉ-VISUALIZAÇÃO</Text>
                    <Animated.View entering={FadeIn} style={[styles.previewCard, { backgroundColor: color }]}>
                        <View style={styles.previewHeader}>
                            <View style={styles.previewEmojiBox}>
                                <Text style={styles.previewEmoji}>{emoji}</Text>
                            </View>
                            <View style={styles.previewTexts}>
                                <Text style={styles.previewTitle}>{title || 'Título da tarefa'}</Text>
                                <Text style={styles.previewDesc} numberOfLines={1}>
                                    {description || 'Adicione uma descrição...'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.previewFooter}>
                            <View style={styles.previewCategoryBadge}>
                                <Text style={styles.previewCategoryText}>
                                    {CATEGORIES.find(c => c.id === category)?.nome || 'Pessoal'}
                                </Text>
                            </View>
                            <Text style={styles.previewPercent}>0% concluído</Text>
                        </View>
                    </Animated.View>

        
                    <Text style={styles.sectionLabel}>TÍTULO</Text>
                    <TextInput
                        style={styles.inputArea}
                        placeholder="Ex: Cozinhar o jantar"
                        placeholderTextColor="#505055"
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Text style={styles.sectionLabel}>DESCRIÇÃO</Text>
                    <TextInput
                        style={[styles.inputArea, { height: 100, textAlignVertical: 'top' }]}
                        placeholder="Detalhes da tarefa..."
                        placeholderTextColor="#505055"
                        multiline
                        value={description}
                        onChangeText={setDescription}
                    />

       
                    <Text style={styles.sectionLabel}>EMOJI</Text>
                    <View style={styles.gridContainer}>
                        {EMOJIS.map(emj => (
                            <TouchableOpacity
                                key={emj}
                                style={[styles.gridItem, emoji === emj && styles.gridItemSelected]}
                                onPress={() => { Haptics.selectionAsync(); setEmoji(emj); }}
                            >
                                <Text style={{ fontSize: 20 }}>{emj}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

        
                    <Text style={styles.sectionLabel}>COR DO CARD</Text>
                    <View style={styles.colorRow}>
                        {COLORS.map(c => (
                            <TouchableOpacity
                                key={c}
                                style={[styles.colorCircle, { backgroundColor: c }, color === c && styles.colorCircleSelected]}
                                onPress={() => { Haptics.selectionAsync(); setColor(c); }}
                            />
                        ))}
                    </View>

          
                    <Text style={styles.sectionLabel}>CATEGORIA</Text>
                    <View style={styles.rowSelectors}>
                        {CATEGORIES.map(cat => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[styles.selectorBtn, category === cat.id && styles.selectorBtnActive]}
                                onPress={() => { Haptics.selectionAsync(); setCategory(cat.id); }}
                            >
                                <Ionicons name={cat.icone as any} size={16} color={category === cat.id ? '#FFF' : '#A0A0A5'} />
                                <Text style={[styles.selectorText, category === cat.id && { color: '#FFF' }]}>{cat.nome}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

     
                    <Text style={styles.sectionLabel}>PRIORIDADE</Text>
                    <View style={styles.rowSelectors}>
                        {PRIORITIES.map(pri => (
                            <TouchableOpacity
                                key={pri.id}
                                style={[styles.selectorBtn, priority === pri.id && styles.selectorBtnActive]}
                                onPress={() => { Haptics.selectionAsync(); setPriority(pri.id); }}
                            >
                                <View style={[styles.priorityDot, { backgroundColor: pri.cor }]} />
                                <Text style={[styles.selectorText, priority === pri.id && { color: '#FFF' }]}>{pri.nome}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={{ flexDirection: 'row', gap: 16 }}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sectionLabel}>DATA</Text>
                            <TouchableOpacity style={styles.timePickerBtn} onPress={() => setShowDatePicker(true)}>
                                <Text style={styles.timePickerText}>{formatDate(date)}</Text>
                                <Ionicons name="calendar-outline" size={20} color="#A0A0A5" />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sectionLabel}>HORÁRIO</Text>
                            <TouchableOpacity style={styles.timePickerBtn} onPress={() => setShowTimePicker(true)}>
                                <Text style={styles.timePickerText}>{formatTime(date)}</Text>
                                <Ionicons name="time-outline" size={20} color="#A0A0A5" />
                            </TouchableOpacity>
                        </View>
                    </View>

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

                    <Text style={styles.sectionLabel}>SUBTAREFAS</Text>
                    <Animated.View layout={Layout.springify()}>
                        {subtasks.map((st, index) => (
                            <View key={st.id} style={styles.subtaskRow}>
                                <TextInput
                                    style={styles.subtaskInput}
                                    placeholder={`Ex: Passo ${index + 1}`}
                                    placeholderTextColor="#505055"
                                    value={st.text}
                                    onChangeText={(text) => handleUpdateSubtask(st.id, text)}
                                />
                                <TouchableOpacity style={styles.removeSubtaskBtn} onPress={() => handleRemoveSubtask(st.id)}>
                                    <Ionicons name="close" size={18} color="#E5E5EA" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        <TouchableOpacity style={styles.addSubtaskBtn} onPress={handleAddSubtask}>
                            <Text style={styles.addSubtaskText}>+ Adicionar subtarefa</Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* BOTÃO FINAL */}
                    <TouchableOpacity style={styles.createMainBtn} onPress={handleSaveTask}>
                        <Text style={styles.createMainBtnText}>Criar Tarefa</Text>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F0F10', 
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2B2B2F',
        borderRadius: 12,
        alignItems: 'center',
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    saveBtn: {
        borderWidth: 1,
        borderColor: '#2B2B2F',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    saveBtnText: {
        color: '#FFF',
        fontWeight: '600',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40, 
    },
    ariaContainer: {
        backgroundColor: '#1A1A1D',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    ariaHeader: {
        marginBottom: 12,
    },
    ariaTitle: {
        color: '#A855F7',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    ariaSubtitle: {
        color: '#707076',
        fontSize: 12,
    },
    ariaInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    ariaInput: {
        flex: 1,
        backgroundColor: '#0F0F10',
        borderRadius: 12,
        padding: 12,
        color: '#FFF',
        borderWidth: 1,
        borderColor: '#2B2B2F',
        minHeight: 48,
    },
    ariaGenerateBtn: {
        backgroundColor: '#A855F7',
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionLabel: {
        color: '#707076',
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 24,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    previewCard: {
        borderRadius: 16,
        padding: 20,
        minHeight: 120,
        justifyContent: 'space-between',
    },
    previewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    previewEmojiBox: {
        width: 44,
        height: 44,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewEmoji: {
        fontSize: 20,
    },
    previewTexts: {
        flex: 1,
    },
    previewTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    previewDesc: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
    },
    previewFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 16,
    },
    previewCategoryBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
    },
    previewCategoryText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    previewPercent: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
    },
    inputArea: {
        backgroundColor: '#1A1A1D',
        borderRadius: 12,
        padding: 16,
        color: '#FFF',
        borderWidth: 1,
        borderColor: '#2B2B2F',
        fontSize: 16,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    gridItem: {
        width: 48,
        height: 48,
        backgroundColor: '#1A1A1D',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    gridItemSelected: {
        borderColor: '#A855F7',
        backgroundColor: '#2D1B44',
    },
    colorRow: {
        flexDirection: 'row',
        gap: 12,
    },
    colorCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    colorCircleSelected: {
        borderWidth: 3,
        borderColor: '#FFF',
    },
    rowSelectors: {
        flexDirection: 'row',
        gap: 12,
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
        borderColor: '#2B2B2F',
    },
    selectorBtnActive: {
        borderColor: '#A855F7',
        backgroundColor: '#2D1B44',
    },
    selectorText: {
        color: '#A0A0A5',
        fontSize: 14,
        fontWeight: '600',
    },
    priorityDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    timePickerBtn: {
        backgroundColor: '#1A1A1D',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    timePickerText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    subtaskRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    subtaskInput: {
        flex: 1,
        backgroundColor: '#1A1A1D',
        borderRadius: 12,
        padding: 16,
        color: '#FFF',
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    removeSubtaskBtn: {
        width: 48,
        height: 48,
        backgroundColor: '#1A1A1D',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    addSubtaskBtn: {
        backgroundColor: '#1A1A1D',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2B2B2F',
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    addSubtaskText: {
        color: '#FFF',
        fontWeight: '600',
    },
    createMainBtn: {
        backgroundColor: '#1A1A1D',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
        borderWidth: 1,
        borderColor: '#2B2B2F',
    },
    createMainBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    }
});