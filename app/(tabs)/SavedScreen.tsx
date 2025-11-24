import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../auth/authContext";

export default function SavedScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) {
      // Mostra a mensagem rapidamente, então redireciona
      setTimeout(() => {
        router.replace("/(tabs)/ProfileScreen");
      }, 1000);
    } else {
      setChecking(false);
    }
  }, [user]);

  // Se não estiver logado → mostrar mensagem
  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.warning}>
          Para acessar os itens salvos é necessário efetuar o login
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Locais Salvos</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  text: { fontSize: 20, color: "#333" },
  warning: {
    fontSize: 18,
    color: "#333",
    textAlign: "center",
    fontWeight: "bold",
  },
});
