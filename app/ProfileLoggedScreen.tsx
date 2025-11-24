import React, { useState } from "react";
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import { useAuth } from "../auth/authContext";

export default function ProfileLoggedScreen() {
  const { user, logout, deleteAccount } = useAuth(); 
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.profileContainer}>

      {/* MODAL DE CONFIRMAÇÃO */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>
              Tem certeza que deseja excluir sua conta?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Não</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => {
                  setModalVisible(false);
                  deleteAccount();       // <-- chama o método do authProvider
                }}
              >
                <Text style={styles.modalButtonText}>Sim</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Avatar */}
      <TouchableOpacity style={styles.avatarButton}>
        <Image
          source={require("../assets/images/icon.png")}
          style={styles.avatar}
        />
        <Text style={styles.changePhoto}>Adicionar foto</Text>
      </TouchableOpacity>

      {/* Dados do usuário */}
      <Text style={styles.profileName}>{user?.username ?? "Sem nome"}</Text>
      <Text style={styles.profileInfo}>{user?.phone ?? "Telefone não informado"}</Text>
      <Text style={styles.profileInfo}>{user?.email}</Text>

      {/* Botões */}
      <TouchableOpacity style={styles.actionButton}>
        <Text style={styles.actionText}>Minhas Publicações</Text>
      </TouchableOpacity>

      {/* Excluir conta */}
      <TouchableOpacity
        style={[styles.actionButton, styles.deleteButton]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.actionText}>Excluir Conta</Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity
        onPress={logout}
        style={[styles.actionButton, styles.logoutButton]}
      >
        <Text style={styles.actionText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    flex: 1,
    paddingTop: 40,
    alignItems: "center",
  },

  avatarButton: {
    alignItems: "center",
    marginBottom: 10,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 60,
    backgroundColor: "#ddd",
  },

  changePhoto: {
    marginTop: 6,
    color: "#49A357",
    fontWeight: "600",
  },

  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 10,
  },

  profileInfo: {
    fontSize: 16,
    color: "#444",
    marginTop: 4,
  },

  actionButton: {
    backgroundColor: "#49A357",
    width: "85%",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },

  actionText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  deleteButton: {
    backgroundColor: "#b3261e",
  },

  logoutButton: {
    backgroundColor: "#2D7F42",
  },

  // ===== Modal =====
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "80%",
    padding: 25,
    backgroundColor: "#fff",
    borderRadius: 12,
    alignItems: "center",
  },

  modalText: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },

  modalButtons: {
    flexDirection: "row",
    gap: 10,
  },

  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
  },

  cancelButton: {
    backgroundColor: "#777",
  },

  confirmButton: {
    backgroundColor: "#b3261e",
  },

  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
