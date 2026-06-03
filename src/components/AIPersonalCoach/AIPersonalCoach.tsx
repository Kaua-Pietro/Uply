import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Animated,
    StyleSheet,
    Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Task {
    id: string;
    title: string;
    completed: boolean;
    priority: 'alta' | 'media' | 'baixa';
    isUrgent: boolean;
    category: string;
}

interface AIPersonalCoachProps {
    tasks: Task[];
    dailyProgress: number;
    userName?: string;
}

// ─── Groq API ─────────────────────────────────────────────────────────────────

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '';

async function fetchCoachInsight(
    tasks: Task[],
    progress: number,
    userName?: string
): Promise<string> {
    const completedCount = tasks.filter(t => t.completed).length;
    const urgentTasks = tasks.filter(t => t.isUrgent && !t.completed);
    const pendingTasks = tasks.filter(t => !t.completed);

    const context = `
Nome do usuário: ${userName ?? 'Usuário'}
Progresso do dia: ${progress}%
Tarefas concluídas: ${completedCount}/${tasks.length}
Tarefas urgentes pendentes: ${urgentTasks.map(t => `"${t.title}"`).join(', ') || 'nenhuma'}
Próximas tarefas pendentes: ${pendingTasks.slice(0, 3).map(t => `"${t.title}" (${t.priority})`).join(', ') || 'nenhuma'}
    `.trim();

    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            max_tokens: 100,
            temperature: 0.82,
            messages: [
                {
                    role: 'system',
                    content:
                        'Você é a Aria, uma inteligência artificial integrada a um app de produtividade minimalista e elegante. ' +
                        'Seu papel é analisar os dados do usuário e fornecer um insight curto, ultra-criativo, positivo e direto em português brasileiro (máx 20 palavras). ' +
                        'Se o usuário tiver concluído todas as tarefas ou a lista estiver vazia, gere uma frase genuinamente positiva, celebrando o espaço livre na mente ou incentivando-o a mapear algo novo. ' +
                        'Use um único emoji contextual e moderno que combine com o tema da mensagem. Sem formalidades ou introduções mecânicas.',
                },
                {
                    role: 'user',
                    content: context,
                },
            ],
        }),
    });

    if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const raw: string = data.choices?.[0]?.message?.content ?? '';
    return raw.replace(/^["']|["']$/g, '').trim();
}

// ─── Loading Dots ─────────────────────────────────────────────────────────────

function LoadingDots() {
    const dots = [useRef(new Animated.Value(0)), useRef(new Animated.Value(0)), useRef(new Animated.Value(0))];

    useEffect(() => {
        const animations = dots.map((dot, i) =>
            Animated.loop(
                Animated.sequence([
                    Animated.delay(i * 160),
                    Animated.timing(dot.current, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
                    Animated.timing(dot.current, { toValue: 0, duration: 400, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
                    Animated.delay((2 - i) * 160),
                ])
            )
        );
        Animated.parallel(animations).start();
        return () => animations.forEach(a => a.stop());
    }, []);

    return (
        <View style={dotStyles.row}>
            <Animated.Text style={s.loadingText}>Aria está pensando</Animated.Text>
            {dots.map((dot, i) => (
                <Animated.View
                    key={i}
                    style={[
                        dotStyles.dot,
                        {
                            opacity: dot.current,
                            transform: [{ scale: dot.current.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
                        },
                    ]}
                />
            ))}
        </View>
    );
}

const dotStyles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 4, alignItems: 'center', height: 32 },
    dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#A855F7', marginTop: 4 },
});

// ─── Live Pulse ───────────────────────────────────────────────────────────────

function LivePulse() {
    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(0.6)).current;

    useEffect(() => {
        Animated.loop(
            Animated.parallel([
                Animated.sequence([
                    Animated.timing(scale, { toValue: 1.8, duration: 900, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
                    Animated.timing(scale, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.in(Easing.ease) }),
                ]),
                Animated.sequence([
                    Animated.timing(opacity, { toValue: 0, duration: 900, useNativeDriver: true }),
                    Animated.timing(opacity, { toValue: 0.6, duration: 900, useNativeDriver: true }),
                ]),
            ])
        ).start();
    }, []);

    return (
        <View style={pulseStyles.container}>
            <Animated.View style={[pulseStyles.ring, { transform: [{ scale }], opacity }]} />
            <View style={pulseStyles.dot} />
        </View>
    );
}

const pulseStyles = StyleSheet.create({
    container: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(168,85,247,0.35)' },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#A855F7' },
});

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AIPersonalCoach({ tasks, dailyProgress, userName }: AIPersonalCoachProps) {
    const [insight, setInsight] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    const textOpacity = useRef(new Animated.Value(0)).current;
    const shimmer = useRef(new Animated.Value(0)).current;

    // Monitoramento do estado anterior para evitar requisições idênticas em loop
    const prevSnapshotRef = useRef<string>('');

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(shimmer, { toValue: 1, duration: 2400, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
                Animated.timing(shimmer, { toValue: 0, duration: 2400, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
            ])
        ).start();
    }, []);

    const borderOpacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.55] });

    const fetchInsight = useCallback(async () => {
        if (!GROQ_API_KEY) {
            setInsight('Configure EXPO_PUBLIC_GROQ_API_KEY no .env para ativar a Aria.');
            return;
        }
        setLoading(true);
        setError(false);
        textOpacity.setValue(0);
        try {
            const result = await fetchCoachInsight(tasks, dailyProgress, userName);
            setInsight(result);
            Animated.timing(textOpacity, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.ease) }).start();
        } catch {
            setError(true);
            setInsight('Não foi possível sintonizar com a Aria agora.');
            Animated.timing(textOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
        } finally {
            setLoading(false);
        }
    }, [tasks, dailyProgress, userName]);

    // Executa automaticamente e atualiza dinamicamente conforme as tarefas mudam
    useEffect(() => {
        const completedCount = tasks.filter(t => t.completed).length;
        const currentSnapshot = `${tasks.length}-${completedCount}-${dailyProgress}`;

        // Só faz a requisição se houver mudanças reais nos status das tarefas
        if (currentSnapshot !== prevSnapshotRef.current) {
            prevSnapshotRef.current = currentSnapshot;
            fetchInsight();
        }
    }, [tasks, dailyProgress, fetchInsight]);

    return (
        <Animated.View style={[s.wrapper, { borderColor: borderOpacity as any }]}>
            <LinearGradient
                colors={['rgba(168,85,247,0.10)', 'rgba(99,102,241,0.05)', 'rgba(15,15,16,0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Top row: badge + refresh */}
            <View style={s.topRow}>
                <View style={s.badge}>
                    <LivePulse />
                    <Text style={s.badgeLabel}>Aria</Text>
                </View>

            </View>

            {/* Content Area */}
            <View style={s.contentArea}>
                {loading ? (
                    <LoadingDots />
                ) : (
                    <Animated.Text style={[s.insightText, error && { color: '#8E8E93' }, { opacity: textOpacity }]}>
                        {insight ?? 'Sintonizando dados...'}
                    </Animated.Text>
                )}
            </View>

            {/* Footer */}
            {!loading && insight && !error && (
                <View style={s.footer}>
                    <Ionicons name="analytics-outline" size={11} color="#A855F7" style={{ opacity: 0.6 }} />
                    <Text style={s.footerText}>
                        {tasks.length > 0
                            ? `Análise ativa · ${tasks.filter(t => t.completed).length}/${tasks.length} concluídas`
                            : 'Mente livre · Pronto para novas metas'}
                    </Text>
                </View>
            )}
        </Animated.View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
    wrapper: {
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(168,85,247,0.25)',
        overflow: 'hidden',
        padding: 18,
        marginTop: 20,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        backgroundColor: 'rgba(168,85,247,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(168,85,247,0.18)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    badgeLabel: {
        color: '#C084FC',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.8,
        textTransform: 'uppercase',
    },
    refreshBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#1C1C1E',
        borderWidth: 1,
        borderColor: '#2F2F33',
        alignItems: 'center',
        justifyContent: 'center',
    },
    contentArea: {
        minHeight: 36,
        justifyContent: 'center',
    },
    loadingText: {
        color: '#707075',
        fontSize: 13,
        fontWeight: '500',
    },
    insightText: {
        color: '#E5E5EA',
        fontSize: 15,
        fontWeight: '500',
        lineHeight: 22,
        letterSpacing: -0.1,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(168,85,247,0.06)',
    },
    footerText: {
        color: '#707075',
        fontSize: 11,
        fontWeight: '500',
    },
});