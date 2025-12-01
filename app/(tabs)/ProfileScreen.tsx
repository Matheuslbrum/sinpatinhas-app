import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../auth/authContext";
import ProfileLoggedScreen from "../ProfileLoggedScreen";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, login, register } = useAuth();

  const [isRegister, setIsRegister] = useState(false);

  // Inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  // Se estiver logado → exibe tela de perfil
  if (user) return <ProfileLoggedScreen />;

  // LOGIN
  const handleLogin = async () => {
    setError("");

    const result = await login(email, password);

    if (!result.success) {
      setError(result.message ?? "Erro ao fazer login");
    }
  };

  // REGISTER
  const handleRegister = async () => {
    setError("");

    const result = await register({
      email,
      name,
      phone,
      password,
    });

    if (!result.success) {
      setError(result.message ?? "Erro ao criar conta");
      return;
    }

    // Cadastro concluído → volta para modo login
    setIsRegister(false);
    setEmail("");
    setPassword("");
    setName("");
    setPhone("");
  };

  return (
    
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/icon.png")}
        style={styles.avatar}
      />
      <Text style={styles.title}>{isRegister ? "Criar Conta" : "Entrar"}</Text>

      {isRegister && (
        <>
          <TextInput
            placeholder="Nome completo"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />

          <TextInput
            placeholder="Telefone"
            value={phone}
            onChangeText={setPhone}
            style={styles.input}
            keyboardType="phone-pad"
          />
        </>
      )}

      <TextInput
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Senha"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* BOTÃO PRINCIPAL */}
      <TouchableOpacity
        onPress={isRegister ? handleRegister : handleLogin}
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          {isRegister ? "Registrar" : "Entrar"}
        </Text>
      </TouchableOpacity>

      {/* ALTERNAR ENTRE LOGIN E REGISTER */}
      <TouchableOpacity
        onPress={() => setIsRegister(!isRegister)}
        style={[styles.button, styles.secondaryButton]}
      >
        <Text style={styles.buttonText}>
          {isRegister ? "Cancelar" : "Criar nova conta"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, marginBottom: 20, marginTop:50, textAlign: "center" },

  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },

    avatar: {
    width: 200,
    height: 200,
    borderRadius: 60,
    alignSelf: "center"
  },

  button: {
    backgroundColor: "#49A357",
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },

  secondaryButton: {
    backgroundColor: "#2D7F42",
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },
});
