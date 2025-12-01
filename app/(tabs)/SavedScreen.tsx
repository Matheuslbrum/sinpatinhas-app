import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { apiGetSavedSightings } from "../../services/api";

export default function SavedScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savedList, setSavedList] = useState<any[]>([]);
  const [selectedSighting, setSelectedSighting] = useState<any | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [address, setAddress] = useState<string>("");

  const isMounted = useRef(true);
  const redirectTimeout = useRef<number | null>(null);

  const loadSaved = async () => {
    if (!user) {
      setSavedList([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await apiGetSavedSightings();
      const parsed = Array.isArray(res) ? res.map((item: any) => item.sighting) : [];
      if (isMounted.current) setSavedList(parsed);
    } catch (err) {
      if (isMounted.current) setSavedList([]);
      console.log("Erro ao carregar salvos:", err);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  // Carrega sempre que a tela for aberta
  useFocusEffect(
    useCallback(() => {
      if (user) loadSaved();
    }, [user])
  );

  // Redireciona se não logado
  useEffect(() => {
    isMounted.current = true;

    if (!user) {
      redirectTimeout.current = setTimeout(() => {
        if (isMounted.current) router.replace("/(tabs)/ProfileScreen");
      }, 1000) as unknown as number;
    } else {
      setChecking(false);
    }

    return () => {
      isMounted.current = false;
      if (redirectTimeout.current) clearTimeout(redirectTimeout.current);
    };
  }, [user]);

  // Geocode igual ao MySightings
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
        } else {
          setAddress("Endereço não encontrado");
        }
      } catch (err) {

        console.log("Erro geocode:", err);
        setAddress("Não foi possível obter o endereço");
      }
    };

    fetchAddress();
  }, [selectedSighting]);

  const openDetailModal = (item: any) => {
    setSelectedSighting(item);
    setDetailModalVisible(true);
  };

  // Caso não logado
  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.warning}>
          Para acessar os itens salvos é necessário efetuar o login
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Avistamentos Salvos</Text>

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      ) : savedList.length === 0 ? (
        <Text style={styles.noItems}>Nenhum item salvo ainda.</Text>
      ) : (
        <FlatList
          data={savedList}
          keyExtractor={(item, index) => item?.id?.toString() ?? String(index)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => openDetailModal(item)}>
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

      {/* --- MODAL IDÊNTICO AO MySightings --- */}
      <Modal isVisible={detailModalVisible}>
        <View style={styles.modalContainer}>
          {selectedSighting && (
            <>
              <Text style={styles.modalTitle}>Detalhes do Avistamento</Text>

              {selectedSighting.animal_name ? (
                <Text style={styles.modalName}>{selectedSighting.animal_name}</Text>
              ) : (
                <Text style={styles.modalNoName}>(Animal sem nome)</Text>
              )}

              <Text style={styles.modalItem}>
                Endereço: <Text style={styles.bold}>{address || "Carregando..."}</Text>
              </Text>

              <Text style={styles.modalItem}>
                Tipo:{" "}
                <Text style={styles.bold}>
                  {selectedSighting.type === "LOST" ? "Perdido" : "Animal de Rua"}
                </Text>
              </Text>

              <Text style={styles.modalItem}>
                Espécie: <Text style={styles.bold}>{selectedSighting.specie}</Text>
              </Text>

              {selectedSighting.breed && (
                <Text style={styles.modalItem}>
                  Raça: <Text style={styles.bold}>{selectedSighting.breed}</Text>
                </Text>
              )}

              {selectedSighting.size && (
                <Text style={styles.modalItem}>
                  Porte: <Text style={styles.bold}>{selectedSighting.size}</Text>
                </Text>
              )}

              {selectedSighting.color && (
                <Text style={styles.modalItem}>
                  Cor: <Text style={styles.bold}>{selectedSighting.color}</Text>
                </Text>
              )}

              {selectedSighting.description && (
                <Text style={styles.modalItem}>
                  Descrição: <Text style={styles.bold}>{selectedSighting.description}</Text>
                </Text>
              )}

              {selectedSighting.images && selectedSighting.images.length > 0 ? (
                <ScrollView
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  style={styles.carousel}
                >
                  {selectedSighting.images.map((img: any, idx: number) => (
                    <Image
                      key={idx}
                      source={{ uri: img.image_url }}
                      style={styles.carouselImage}
                    />
                  ))}
                </ScrollView>
              ) : (
                <Text style={styles.noImages}>Nenhuma imagem disponível</Text>
              )}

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

/* --- ESTILOS IGUAIS AO MySightings --- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingTop: 70,
  },

  header: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 15 },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  warning: {
    fontSize: 18,
    textAlign: "center",
    color: "#333",
    fontWeight: "bold",
  },

  noItems: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#555" },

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

  title: { fontSize: 18, fontWeight: "bold" },

  type: { fontSize: 14, color: "#666", marginTop: 4 },

  desc: { marginTop: 6, color: "#555" },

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

  modalItem: { marginBottom: 6, fontSize: 16 },

  bold: { fontWeight: "bold" },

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

  noImages: { marginTop: 10, color: "#777" },

  closeButton: {
    backgroundColor: "#49A357",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },

  closeButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
