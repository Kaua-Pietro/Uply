import { AntDesign, FontAwesome, FontAwesome6, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView, Platform } from "react-native";
import { FeedbackModal } from "../../src/components/animations/lottie/FeedbackModal";
import { styles } from "../../src/constants/styles/login/styles";
import { AnimatedMeshGradient } from "../../src/components/animations/mesh/index";
import { IMeshGradientColor } from "../../src/components/animations/mesh/types";
import AsyncStorage from '@react-native-async-storage/async-storage';

import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../src/services/firebaseconfig";

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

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

    const handleLogin = async () => {
        if (!email || !password) {
            setErrorMessage("Preencha o e-mail e a senha para entrar.");
            setErrorModalVisible(true);
            return;
        }

        setIsLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.replace('/main/home'); 
        } catch (error: any) {
            let msg = "Erro ao fazer login.";
            if (error.code === 'auth/invalid-credential') msg = "E-mail ou senha incorretos.";
            if (error.code === 'auth/user-not-found') msg = "Usuário não encontrado.";
            if (error.code === 'auth/wrong-password') msg = "Senha incorreta.";

            setErrorMessage(msg);
            setErrorModalVisible(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = (provider: string) => {
        console.log(`Login com ${provider} em desenvolvimento.`);
    };

    return (
        <View style={styles.Container}>
            <StatusBar style={"light"} />

            <AnimatedMeshGradient
                colors={colors}
                animated={true}
                speed={2}
                performance={{ fpsLock: 60 }}
                style={styles.BackgroundGradient}
            />

            {/* O KeyboardAvoidingView garante que a tela suba proporcionalmente ao tamanho do teclado */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.ScrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.Content}>
                        <Text style={styles.Title}>UPLY</Text>
                        <Text style={styles.Subtitle}>Acesse sua conta!</Text>

                        <View style={styles.Form}>
                            <TextInput
                                style={styles.Input}
                                placeholder="Email"
                                placeholderTextColor="#94A3B8"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />

                            <View style={styles.InputContainer}>
                                <TextInput
                                    style={styles.InputPassword}
                                    placeholder="Senha"
                                    placeholderTextColor="#94A3B8"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!isPasswordVisible}
                                />
                                <TouchableOpacity
                                    style={styles.EyeIcon}
                                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                                >
                                    <MaterialIcons
                                        name={isPasswordVisible ? "visibility" : "visibility-off"}
                                        size={22}
                                        color='#94A3B8'
                                    />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity 
                                style={styles.Button} 
                                activeOpacity={0.8} 
                                onPress={handleLogin}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#000000" />
                                ) : (
                                    <Text style={styles.ButtonText}>Entrar</Text>
                                )}
                            </TouchableOpacity>

                            <View style={styles.DividerContainer}>
                                <View style={styles.Line} />
                                <Text style={styles.DividerText}>ou entre com</Text>
                                <View style={styles.Line} />
                            </View>

                            <View style={styles.SocialRow}>
                                <TouchableOpacity style={styles.SocialButton} onPress={() => handleSocialLogin('Google')}>
                                    <AntDesign name="google" size={24} color="#FFF" />
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.SocialButton} onPress={() => handleSocialLogin('Facebook')}>
                                    <FontAwesome name="facebook" size={24} color="#FFF" />
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.SocialButton} onPress={() => handleSocialLogin('Twitter')}>
                                    <FontAwesome6 name="x-twitter" size={22} color="#FFF" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.boxText}>
                                {/* Ajustado para isolar o clique apenas no link "Crie agora!" */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                                    <Text style={styles.SecondaryButtonText}>Não tem conta? </Text>
                                    <TouchableOpacity onPress={() => router.push('/auth/register')}>
                                        <Text style={[styles.SecondaryButtonText, { fontWeight: 'bold', textDecorationLine: 'underline' }]}>
                                            Crie agora!
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                <TouchableOpacity 
                                    style={styles.thirdButton}
                                    onPress={() => router.push('/auth/forgot-password')}
                                >
                                    <Text style={styles.thirdButtonText}>Esqueceu a senha?</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <FeedbackModal
                isVisible={errorModalVisible}
                type="error"
                title="Erro no Acesso"
                subtitle={errorMessage}
                onAnimationFinish={() => setErrorModalVisible(false)}
            />
        </View>
    );
}