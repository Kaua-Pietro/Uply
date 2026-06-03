import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from "expo-status-bar";
import LottieView from "lottie-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Image, Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { styles } from "../../src/constants/styles/register/styles";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { PasswordInput } from "../../src/components/PasswordInput";
import { FeedbackModal } from "../../src/components/animations/lottie/FeedbackModal";
import { auth, db } from "../../src/services/firebaseconfig";
import { AnimatedMeshGradient } from "../../src/components/animations/mesh/index";
import { IMeshGradientColor } from "../../src/components/animations/mesh/types";

export default function Register() {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [image, setImage] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [modalConfig, setModalConfig] = useState({
        type: 'success' as 'success' | 'error',
        title: '',
        subtitle: ''
    });

    const hexToRgb = (hex: string) => {
        const r = Math.pow(parseInt(hex.slice(1, 3), 16) / 255, 2.2);
        const g = Math.pow(parseInt(hex.slice(3, 5), 16) / 255, 2.2);
        const b = Math.pow(parseInt(hex.slice(5, 7), 16) / 255, 2.2);
        return { r, g, b, a: 1 };
    };

    const colors: IMeshGradientColor[] = [
        hexToRgb('#2E2A3D'), hexToRgb('#1C1926'), hexToRgb('#4A4458'),
        hexToRgb('#14121A'), hexToRgb('#3D374A'), hexToRgb('#0A090F'),
    ];

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });
        if (!result.canceled) setImage(result.assets[0].uri);
    };

    const handleRegister = async () => {
        if (!email || !username || !password) {
            setModalConfig({
                type: 'error',
                title: 'Atenção',
                subtitle: 'Preencha todos os campos para continuar.'
            });
            setModalVisible(true);
            return;
        }

        if (password !== confirmPassword) {
            setModalConfig({
                type: 'error',
                title: 'Senhas diferentes',
                subtitle: 'A confirmação de senha deve ser igual à senha.'
            });
            setModalVisible(true);
            return;
        }

        setIsLoading(true);

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await setDoc(doc(db, "usuarios", user.uid), {
                username: username,
                email: email,
                createdAt: new Date(),
                photoURL: image || null
            });

            setModalConfig({
                type: 'success',
                title: 'Conta criada!',
                subtitle: 'Bem vindo ao Uply!'
            });
            setModalVisible(true);

        } catch (error: any) {
            let msg = "Não conseguimos criar sua conta agora.";
            if (error.code === 'auth/email-already-in-use') msg = "Este e-mail já está cadastrado.";
            if (error.code === 'auth/weak-password') msg = "A senha precisa de pelo menos 6 caracteres.";

            setModalConfig({
                type: 'error',
                title: 'Ops!',
                subtitle: msg
            });
            setModalVisible(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleModalClose = () => {
        setModalVisible(false);
        
        if (modalConfig.type === 'success') {
            router.replace('/auth/login');
        }
    };

    return (
        <View style={styles.Container}>
            <StatusBar style={"light"} />
            
            <AnimatedMeshGradient
                colors={colors}
                animated speed={2}
                style={styles.BackgroundGradient}
            />

            {/* View que gerencia o comportamento do teclado */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                {/* ScrollView permite rolar o conteúdo caso a tela seja pequena ou o teclado esteja aberto */}
                <ScrollView 
                    contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }} 
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.Content}>
                        <View style={styles.AvatarWrapper}>
                            <TouchableOpacity style={styles.AvatarCircle}
                                onPress={pickImage}
                                activeOpacity={0.8}>
                                {image ? (
                                    <Image source={{ uri: image }} style={styles.AvatarImage} resizeMode="cover" />
                                ) : (
                                    <LottieView
                                        source={require("../../src/assets/animations/profile persons.json")}
                                        autoPlay loop style={styles.LottieInsideCircle}
                                    />
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.CameraBadge} onPress={pickImage}>
                                <MaterialIcons name="photo-camera" size={16} color="#FFF" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.Title}>Crie sua conta!</Text>
                        <Text style={styles.Subtitle}>Comece a organizar sua vida no UPLY.</Text>

                        <View style={styles.Form}>
                            <TextInput
                                style={styles.Input}
                                placeholder="Email"
                                placeholderTextColor="#94A3B8"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />

                            <TextInput
                                style={styles.Input}
                                placeholder="Usuário"
                                placeholderTextColor="#94A3B8"
                                maxLength={15}
                                value={username}
                                onChangeText={setUsername}
                            />

                            <PasswordInput
                                placeholder="Senha"
                                value={password}
                                onChangeText={setPassword}
                            />

                            <PasswordInput
                                placeholder="Confirme sua senha"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />

                            <TouchableOpacity
                                style={styles.Button}
                                onPress={handleRegister}
                                disabled={isLoading}
                            >
                                {isLoading ? <ActivityIndicator color="#000000" /> : <Text style={styles.ButtonText}>Cadastre-se</Text>}
                            </TouchableOpacity>

                            <View style={{ alignItems: 'center', marginTop: 20 }}>
                                <TouchableOpacity
                                    style={styles.SecondaryButton}
                                    onPress={() => router.push('/auth/login')}
                                >
                                    <Text style={styles.SecondaryButtonText}>Já tem conta?</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <FeedbackModal
                isVisible={modalVisible}
                type={modalConfig.type}
                title={modalConfig.title}
                subtitle={modalConfig.subtitle}
                onAnimationFinish={handleModalClose}
            />
        </View>
    );
}