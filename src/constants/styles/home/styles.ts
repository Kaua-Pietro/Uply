import { StyleSheet } from 'react-native';

const C = {
    fundo: '#0F0F10',
    superficie: '#17171A',
    superficie2: '#1D1D20',

    borda: '#26262A',
    bordaForte: '#303036',

    roxo: '#A855F7',

    texto: '#F2F2F7',
    texto2: '#9A9AA1',
    texto3: '#5C5C63',

    vermelho: '#FF4A4A',
};

export const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: C.fundo,
    },

    scrollContent: {
        // Removido paddingHorizontal global para liberar o calendário
        paddingBottom: 110,
    },
    
    paddedContent: {
        // Padding repassado apenas para os blocos que precisam de margem lateral
        paddingHorizontal: 20,
    },

    // HEADER

    headerContainer: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 16,

        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    leftSection: {
        flex: 1, // Isso é o que evita empurrar o sino para fora da tela
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
    },

    avatarPlaceholder: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: C.superficie,

        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarIconPlaceholder: {
        width: 46,
        height: 46,
        borderRadius: 23,

        justifyContent: 'center',
        alignItems: 'center',

        backgroundColor: C.superficie,
        borderWidth: 1,
        borderColor: C.borda,
    },

    greetingText: {
        color: C.texto,
        fontSize: 18,
        fontWeight: '700',
    },

    subtitleText: {
        marginTop: 2,

        color: C.texto2,
        fontSize: 13,
    },

    iconButton: {
        width: 42,
        height: 42,
        borderRadius: 21,

        justifyContent: 'center',
        alignItems: 'center',

        backgroundColor: C.superficie,
        borderWidth: 1,
        borderColor: C.borda,
    },

    // CALENDÁRIO

    calendarWrapper: {
        marginTop: 6,
        width: '100%',
    },

    // SEÇÕES

    sectionContainer: {
        marginTop: 28,
    },
    
    taskSection: {
        marginTop: 28,
    },

    sectionTitle: {
        color: C.texto,
        fontSize: 16,
        fontWeight: '700',
    },

    // CATEGORIAS

    categoriesList: {
        gap: 10,
        paddingTop: 14,
        paddingHorizontal: 20, // Padding apenas interno para manter a rolagem lateral bonita
        paddingRight: 25,
    },

    categoryCard: {
        flexDirection: 'row',
        alignItems: 'center',

        paddingHorizontal: 16,
        paddingVertical: 10,

        borderRadius: 999,

        backgroundColor: C.superficie,

        borderWidth: 1,
        borderColor: C.borda,
    },

    categoryCardSelected: {
        backgroundColor: '#FFF',
        borderColor: '#FFF',
    },

    categoryIcon: {
        marginRight: 6,
    },

    categoryText: {
        color: C.texto2,
        fontWeight: '600',
        fontSize: 13,
    },

    categoryTextSelected: {
        color: '#111',
    },

    // CARD PRINCIPAL

    cardHighlightContainer: {
        marginTop: 26,
    },

    // DASHBOARD

    dashboardRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 18,
    },

    miniCardLeft: {
        flex: 1,

        padding: 16,

        borderRadius: 22,

        backgroundColor: C.superficie,

        borderWidth: 1,
        borderColor: C.borda,
    },

    miniCardRight: {
        flex: 1,

        padding: 16,

        borderRadius: 22,

        backgroundColor: C.superficie,

        borderWidth: 1,
        borderColor: C.borda,
    },

    miniCardTitle: {
        color: C.texto2,
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },

    progressContainer: {
        alignItems: 'center',
        marginTop: 14,
    },

    progressWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
    },

    progressCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,

        justifyContent: 'center',
        alignItems: 'center',

        borderWidth: 4,
    },

    progressPercentage: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },

    progressStatus: {
        marginTop: 10,

        color: C.roxo,
        fontWeight: '700',
        fontSize: 12,
    },

    urgentHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    urgentCountText: {
        marginTop: 10,

        fontSize: 34,
        fontWeight: '700',
    },

    urgentSubtitle: {
        marginTop: 5,

        color: C.texto3,
        fontSize: 12,
    },

    // TAREFAS

    taskHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

        marginBottom: 16,
    },

    taskCounter: {
        color: C.texto3,
        fontWeight: '700',
    },

    mainTaskCard: {
        flexDirection: 'row',
        alignItems: 'center',

        paddingVertical: 15,
        paddingLeft: 10,
        paddingRight: 12,

        marginBottom: 12,

        borderRadius: 20,

        backgroundColor: C.superficie2,

        borderWidth: 1,
        borderColor: C.bordaForte,
    },

    mainTaskCardCompleted: {
        opacity: 0.4,
    },

    taskCategoryIndicator: {
        width: 4,
        height: 32,
        borderRadius: 10,
    },

    checkboxArea: {
        paddingHorizontal: 10,
    },

    taskCardContent: {
        flex: 1,
    },

    taskTitle: {
        color: C.texto,
        fontSize: 15,
        fontWeight: '600',
    },

    taskTitleCompleted: {
        textDecorationLine: 'line-through',
        color: C.texto3,
    },

    taskTagsRow: {
        flexDirection: 'row',
        gap: 8,

        marginTop: 8,
    },

    taskTimeBadge: {
        flexDirection: 'row',
        alignItems: 'center',

        gap: 4,

        paddingHorizontal: 8,
        paddingVertical: 4,

        borderRadius: 999,

        backgroundColor: '#1A1A1D',
    },

    taskTimeText: {
        color: C.texto2,
        fontSize: 11,
    },

    priorityBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,

        borderRadius: 999,

        backgroundColor: 'rgba(255,74,74,0.12)',
    },

    priorityText: {
        color: C.vermelho,
        fontSize: 10,
        fontWeight: '700',
    },

    taskOptionsButton: {
        padding: 8,
    },

    // EMPTY STATE

    emptyStateContainerClean: {
        padding: 20,

        borderRadius: 22,

        backgroundColor: C.superficie,

        borderWidth: 1,
        borderColor: C.borda,

        alignItems: 'center',
    },

    emptyStateMascotClean: {
        fontSize: 34,
    },

    emptyStateTextWrapper: {
        marginTop: 10,
        alignItems: 'center',
    },

    emptyStateTitleClean: {
        color: C.texto,
        fontWeight: '700',
        fontSize: 16,
    },

    emptyStateSubtitleClean: {
        marginTop: 6,

        color: C.texto2,
        textAlign: 'center',
        lineHeight: 18,
    },
    
    // FAB MODO FOCO
    
    focusFab: {
        position: 'absolute',
        bottom: 28,
        alignSelf: 'center', // Centralizado no bottom
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        
        backgroundColor: '#1A1A1E',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 999,
        
        borderWidth: 1,
        borderColor: '#2F2F33',
        
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 8,
    },

});