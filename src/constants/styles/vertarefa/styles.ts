import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F0F10', // Fundo escuro igual da Home
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10, // Abaixa um pouco a seta e o título
  },
  backButton: {
    padding: 10,
    marginLeft: -10,
    width: 48,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E5E5EA', // Texto claro
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  progressCard: {
    backgroundColor: '#1A1A1D',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2B2B2F',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A855F7', // Roxo Uply
    marginRight: 15,
    width: 45,
  },
  progressBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#2B2B2F',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#A855F7',
    borderRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1D',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2B2B2F',
  },
  statsLeft: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#2B2B2F',
  },
  statsNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E5E5EA',
  },
  statsLabel: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 1,
  },
  statsRight: {
    flex: 1,
    paddingLeft: 20,
    justifyContent: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  statCountConcluidas: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#A855F7', // Adaptado para a paleta da Home
    marginRight: 6,
  },
  statCountPendentes: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E5E5EA', 
    marginRight: 6,
  },
  statText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E5E5EA',
    marginBottom: 16,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1D',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2B2B2F',
  },
  taskItemCompleted: {
    opacity: 0.7,
  },
  checkboxArea: {
    marginRight: 12,
  },
  taskText: {
    fontSize: 16,
    color: '#E5E5EA',
    flex: 1,
  },
  taskTextChecked: {
    color: '#707076',
    textDecorationLine: 'line-through',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    backgroundColor: '#A855F7',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});