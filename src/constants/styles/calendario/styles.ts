import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    calendarContainer: {
        backgroundColor: '#0F0F10', 
        paddingTop: 10,
        paddingBottom: 20,
    },
    monthText: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: 'bold',
        paddingHorizontal: 20,
        marginBottom: 15,
        letterSpacing: -0.5,
    },
    listContainer: {
        paddingHorizontal: 15,
    },
    dayCard: {
        width: 60,
        height: 90,
        borderRadius: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.06)', 
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        marginHorizontal: 5,
    },
    dayCardSelected: {
        backgroundColor: '#FFF', 
        borderColor: '#FFF',
    },
    dayNameText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 13,
        fontWeight: '600',
    },
    dayNameTextSelected: {
        color: '#1F1F22', 
    },
    numberCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#FFF', 
        justifyContent: 'center',
        alignItems: 'center',
    },
    numberCircleSelected: {
        backgroundColor: '#2E3B32', // Tom verde escuro idêntico ao da imagem para o dia ativo
    },
    dayNumberText: {
        color: '#2E3B32', 
        fontSize: 15,
        fontWeight: 'bold',
    },
    dayNumberTextSelected: {
        color: '#FFF', 
    },
});