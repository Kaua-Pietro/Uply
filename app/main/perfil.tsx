import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { auth, db } from '../../src/services/firebaseconfig';
import { doc, onSnapshot, updateDoc, collection } from 'firebase/firestore';
import { updateEmail, updatePassword } from 'firebase/auth';


interface UserProfileData {
  name: string;
  photoUrl?: string;
}

export default function ProfileScreen() {
  const router = useRouter();

 
  const [userProfile, setUserProfile] = useState<UserProfileData>({ name: 'Usuário' });
  const [userEmail, setUserEmail] = useState('');
  const [totalTasks, setTotalTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [loading, setLoading] = useState(true);


  const [modalVisible, setModalVisible] = useState<'none' | 'name' | 'email' | 'password'>('none');
  const [inputValue, setInputValue] = useState('');
  const [updating, setUpdating] = useState(false);


  const efficiencyRate = useMemo(() => {
    if (totalTasks === 0) return '0%';
    return `${Math.round((completedTasks / totalTasks) * 100)}%`;
  }, [totalTasks, completedTasks]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    setUserEmail(user.email || '');

   
    const unsubUser = onSnapshot(doc(db, 'usuarios', user.uid), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setUserProfile({
          name: d?.nome || d?.Nome || d?.name || user.displayName || 'Usuário',
          photoUrl: d?.foto || d?.photoUrl || d?.photoURL || user.photoURL || undefined,
        });
      }
    });

  
    const unsubTasks = onSnapshot(collection(db, 'usuarios', user.uid, 'tarefas'), (snap) => {
      let total = 0;
      let completed = 0;
      
      snap.forEach((doc) => {
        total++;
        if (doc.data().completed === true) {
          completed++;
        }
      });

      setTotalTasks(total);
      setCompletedTasks(completed);
      setLoading(false);
    });

    return () => {
      unsubUser();
      unsubTasks();
    };
  }, []);


  const handlePickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para alterar a foto de perfil.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });

    if (!result.canceled && result.assets[0].uri) {
      setUpdating(true);
      try {
        const user = auth.currentUser;
        if (user) {
          
          await updateDoc(doc(db, 'usuarios', user.uid), {
            foto: result.assets[0].uri
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert('Sucesso', 'Sua foto de perfil foi atualizada!');
        }
      } catch (error) {
        console.error(error);
        Alert.alert('Erro', 'Não foi possível salvar a foto no banco de dados.');
      } finally {
        setUpdating(false);
      }
    }
  };


  const handleUpdateInfo = async () => {
    const user = auth.currentUser;
    if (!user || !inputValue.trim()) return;

    setUpdating(true);
    try {
      if (modalVisible === 'name') {
        await updateDoc(doc(db, 'usuarios', user.uid), {
          nome: inputValue.trim()
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Sucesso', 'Nome de usuário atualizado!');
      } 
      
      else if (modalVisible === 'email') {
        await updateEmail(user, inputValue.trim());
        setUserEmail(inputValue.trim());
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Sucesso', 'E-mail atualizado com sucesso!');
      } 
      
      else if (modalVisible === 'password') {
        if (inputValue.length < 6) {
          Alert.alert('Erro', 'A senha deve conter pelo menos 6 caracteres.');
          setUpdating(false);
          return;
        }
        await updatePassword(user, inputValue);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Sucesso', 'Senha atualizada com sucesso!');
      }

      setModalVisible('none');
      setInputValue('');
    } catch (error: any) {
      console.error(error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      if (error.code === 'auth/requires-recent-login') {
        Alert.alert('Ação Necessária', 'Por segurança, faça logout e login novamente para realizar essa alteração.');
      } else {
        Alert.alert('Erro', 'Não foi possível atualizar os dados. Tente novamente.');
      }
    } finally {
      setUpdating(false);
    }
  };

  const openModal = (type: 'name' | 'email' | 'password') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInputValue('');
    setModalVisible(type);
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#A855F7" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        
        
        <View style={styles.header}>
          <TouchableOpacity 
            activeOpacity={0.7} 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Perfil</Text>
          <View style={{ width: 24 }} /> 
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
         
          <View style={styles.avatarSection}>
            <TouchableOpacity 
              activeOpacity={0.8} 
              onPress={handlePickImage} 
              style={styles.avatarWrapper}
            >
              <View style={styles.avatarContainer}>
                {userProfile.photoUrl ? (
                  <Image source={{ uri: userProfile.photoUrl }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={44} color="#4B5563" />
                  </View>
                )}
              </View>
              <View style={styles.editPhotoBadge}>
                <Ionicons name="camera" size={14} color="#FFF" />
              </View>
            </TouchableOpacity>
            
            <Text style={styles.userName}>{userProfile.name}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
          </View>

         
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{totalTasks}</Text>
              <Text style={styles.metricLabel}>Criadas</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{completedTasks}</Text>
              <Text style={styles.metricLabel}>Concluídas</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{efficiencyRate}</Text>
              <Text style={styles.metricLabel}>Eficiência</Text>
            </View>
          </View>

          
          <View style={styles.optionsContainer}>
            
            <TouchableOpacity 
              activeOpacity={0.7} 
              style={styles.optionRow} 
              onPress={() => openModal('name')}
            >
              <View style={styles.optionLeft}>
                <Ionicons name="person-outline" size={20} color="#A855F7" />
                <Text style={styles.optionText}>Mudar nome de usuário</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#4B5563" />
            </TouchableOpacity>

            <TouchableOpacity 
              activeOpacity={0.7} 
              style={styles.optionRow} 
              onPress={() => openModal('email')}
            >
              <View style={styles.optionLeft}>
                <Ionicons name="mail-outline" size={20} color="#A855F7" />
                <Text style={styles.optionText}>Mudar e-mail</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#4B5563" />
            </TouchableOpacity>

            <TouchableOpacity 
              activeOpacity={0.7} 
              style={[styles.optionRow, { borderBottomWidth: 0 }]} 
              onPress={() => openModal('password')}
            >
              <View style={styles.optionLeft}>
                <Ionicons name="lock-closed-outline" size={20} color="#A855F7" />
                <Text style={styles.optionText}>Mudar senha</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#4B5563" />
            </TouchableOpacity>

          </View>

        </ScrollView>
      </SafeAreaView>

    
      <Modal
        visible={modalVisible !== 'none'}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible('none')}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {modalVisible === 'name' && 'Alterar Nome'}
              {modalVisible === 'email' && 'Alterar E-mail'}
              {modalVisible === 'password' && 'Alterar Senha'}
            </Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder={
                modalVisible === 'name' ? 'Digite o novo nome' :
                modalVisible === 'email' ? 'Digite o novo e-mail' : 'Digite a nova senha'
              }
              placeholderTextColor="#4B5563"
              value={inputValue}
              onChangeText={setInputValue}
              secureTextEntry={modalVisible === 'password'}
              autoCapitalize={modalVisible === 'name' ? 'words' : 'none'}
              keyboardType={modalVisible === 'email' ? 'email-address' : 'default'}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.btnCancel]} 
                onPress={() => setModalVisible('none')}
                disabled={updating}
              >
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.btnConfirm]} 
                onPress={handleUpdateInfo}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.btnConfirmText}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121214', 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  backButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  scrollContent: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    padding: 2,
    backgroundColor: '#121214',
    borderWidth: 2,
    borderColor: '#A855F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editPhotoBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#A855F7',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#121214',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
    letterSpacing: -0.5,
  },
  userEmail: {
    fontSize: 14,
    fontWeight: '400',
    color: '#A0A0A9',
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#1C1C1E', 
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.02)',
  },
  metricNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#71717A',
  },
  optionsContainer: {
    width: '90%',
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.02)',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#E4E4E7',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#121214',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFF',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancel: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  btnCancelText: {
    color: '#A0A0A9',
    fontSize: 15,
    fontWeight: '600',
  },
  btnConfirm: {
    backgroundColor: '#A855F7',
  },
  btnConfirmText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
});