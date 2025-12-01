import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Modal from "react-native-modal";
import { useAuth } from "../../auth/authContext";
import { api } from "../../services/api";

export default function MySightings() {
  const { user, deleteMySightings } = useAuth();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedSighting, setSelectedSighting] = useState<any | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [address, setAddress] = useState<string>("");

  const loadMyPosts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/sightings/my");
      setPosts(response.data);
    } catch (err) {
      console.log("Erro ao carregar minhas publicações", err);
    } finally {
      setLoading(false);
    }
  };

    const handleDelete = async () => {
    if (!selectedSighting) return;

    const result = await deleteMySightings(selectedSighting.id);

    if (result.success) {
      alert("Avistamento deletado!");
      setDetailModalVisible(false);
      loadMyPosts(); // ⬅ atualiza a lista
    } else {
      alert(result.message);
    }
  };

  useEffect(() => {
    loadMyPosts();
  }, []);

  useEffect(() => {
  const fetchAddress = async () => {
    if (!selectedSighting) return;

    try {
      const result = await Location.reverseGeocodeAsync({
        latitude: selectedSighting.latitude,
        longitude: selectedSighting.longitude,
      });

      if (result.length > 0) {
        const info = result[0];

        const fullAddress =
          `${info.street || ""} ${info.name || ""}`.trim() ||
          info.formattedAddress ||
          "Endereço não encontrado";

        setAddress(fullAddress);
      }
    } catch (err) {
      console.log("Erro ao converter coordenadas:", err);
      setAddress("Não foi possível obter o endereço");
    }
  };

  fetchAddress();
}, [selectedSighting]);

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={{ fontSize: 18 }}>Você precisa estar logado.</Text>
      </View>
    );
  }

  const openDetailModal = (item: any) => {
    setSelectedSighting(item);
    setDetailModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Minhas Publicações</Text>

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      ) : posts.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20, fontSize: 16 }}>
          Você ainda não publicou nenhum avistamento.
        </Text>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => openDetailModal(item)}
            >
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.image} />
              ) : null}

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.animal_name || "Animal"}</Text>
                <Text style={styles.type}>
                  {item.type === "LOST" ? "Perdido" : "Animal de Rua"}
                </Text>
                <Text style={styles.desc}>{item.description}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* --------- MODAL DE DETALHES --------- */}
      <Modal isVisible={detailModalVisible}>
        <View style={styles.modalContainer}>
          {selectedSighting && (
            <>
              <Text style={styles.modalTitle}>Detalhes do Avistamento</Text>

              {/* Nome */}
              {selectedSighting.animal_name ? (
                <Text style={styles.modalName}>{selectedSighting.animal_name}</Text>
              ) : (
                <Text style={styles.modalNoName}>(Animal sem nome)</Text>
              )}

              <Text style={styles.modalItem}>
                Endereço: <Text style={styles.bold}>{address || "Carregando..."}</Text>
              </Text>

              {/* Tipo */}
              <Text style={styles.modalItem}>
                Tipo: <Text style={styles.bold}>
                  {selectedSighting.type === "LOST" ? "Perdido" : "Animal de Rua"}
                </Text>
              </Text>

              {/* Espécie */}
              <Text style={styles.modalItem}>
                Espécie: <Text style={styles.bold}>{selectedSighting.specie}</Text>
              </Text>

              {/* Raça */}
              {selectedSighting.breed && (
                <Text style={styles.modalItem}>
                  Raça: <Text style={styles.bold}>{selectedSighting.breed}</Text>
                </Text>
              )}

              {/* Porte */}
              {selectedSighting.size && (
                <Text style={styles.modalItem}>
                  Porte: <Text style={styles.bold}>{selectedSighting.size}</Text>
                </Text>
              )}

              {/* Cor */}
              {selectedSighting.color && (
                <Text style={styles.modalItem}>
                  Cor: <Text style={styles.bold}>{selectedSighting.color}</Text>
                </Text>
              )}

              {/* Descrição */}
              {selectedSighting.description && (
                <Text style={styles.modalItem}>
                  Descrição: <Text style={styles.bold}>
                    {selectedSighting.description}
                  </Text>
                </Text>
              )}

              {/* Imagens */}
              {selectedSighting.images && selectedSighting.images.length > 0 ? (
                <ScrollView
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  style={styles.carousel}
                >
                  {selectedSighting.images.map((img: any, index: number) => (
                    <Image
                      key={index}
                      source={{ uri: img.image_url }}
                      style={styles.carouselImage}
                    />
                  ))}
                </ScrollView>
              ) : (
                <Text style={{ marginTop: 10, color: "#777" }}>
                  Nenhuma imagem disponível
                </Text>
              )}

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDelete}
              >
                <Text style={styles.closeButtonText}>Deletar</Text>
              </TouchableOpacity>

              {/* Fechar */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setDetailModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>Fechar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingTop: 70,
  },

  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#f1f1f1",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },

  image: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginRight: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
  },

  type: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },

  desc: {
    marginTop: 6,
    color: "#555",
  },

  /* Modal */
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },

  modalName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },

  modalNoName: {
    fontSize: 16,
    color: "#555",
    marginBottom: 6,
  },

  modalItem: {
    marginBottom: 6,
    fontSize: 16,
  },

  bold: {
    fontWeight: "bold",
  },

  carousel: {
    width: "100%",
    height: 220,
    marginTop: 15,
    borderRadius: 10,
  },

  carouselImage: {
    width: 300,
    height: 220,
    borderRadius: 10,
    marginRight: 10,
  },

  closeButton: {
    backgroundColor: "#49A357",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 5,
    alignItems: "center",
  },

    deleteButton: {
    backgroundColor: "#ff0000ff",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },

  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
