import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { MapPressEvent, MapType, Marker } from "react-native-maps";
import Modal from "react-native-modal";
import { useAuth } from "../../auth/authContext";
import FloatingButton from "../../components/FloatingButton";
import MapTypeButton from "../../components/MapTypeButton";
import SearchBar from "../../components/SearchBar";
import { apiGetSightings } from "../../services/api";

export default function ExploreScreen() {
  const mapRef = useRef<MapView>(null);
  const { user, login, register, createSighting } = useAuth();

  const [mapType, setMapType] = useState<MapType>("hybrid");
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [modalVisible, setModalVisible] = useState(false);

  // Local selecionado
  const [selectedCoords, setSelectedCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Nome da rua
  const [streetName, setStreetName] = useState("");

  // Campos
  const [type, setType] = useState<"LOST" | "FOUND">("LOST");
  const [animalName, setAnimalName] = useState("");
  const [specie, setSpecie] = useState("");
  const [breed, setBreed] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [addressNumber, setAddressNumber] = useState("");

  // Login
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [authError, setAuthError] = useState("");

  const [sightings, setSightings] = useState<any[]>([]);

  const toggleMapType = () => {
    setMapType((prev) =>
      prev === "standard"
        ? "hybrid"
        : prev === "hybrid"
        ? "satellite"
        : "standard"
    );
  };

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      setCurrentLocation({ latitude, longitude });

      mapRef.current?.animateToRegion(
        {
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    })();

    async function loadSightings() {
      const data = await apiGetSightings();
      setSightings(data);
    }
    loadSightings();
  }, []);

  const goToCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;

    setCurrentLocation({ latitude, longitude });

    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      1000
    );
  };

  // ===================================================
  // 📍 Quando clica no mapa → pega rua + abre modal
  // ===================================================
  const handleMapPress = async (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    setSelectedCoords({ latitude, longitude });

    // Buscar nome da rua
    try {
      const result = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (result.length > 0) {
        const data = result[0];
        setStreetName(
          data.street || data.name || data.streetNumber || "Endereço não encontrado"
        );
      } else {
        setStreetName("Endereço não encontrado");
      }
    } catch {
      setStreetName("Erro ao obter nome da rua");
    }

    setModalVisible(true);
  };

  // ===================================================
  // 🔐 Login / Register
  // ===================================================
  const handleLogin = async () => {
    setAuthError("");

    const result = await login(email, password);

    if (!result.success) {
      setAuthError(result.message ?? "Erro ao fazer login");
      return;
    }
  };

  const handleRegister = async () => {
    setAuthError("");

    const result = await register({
      email,
      password,
      name,
      phone,
    });

    if (!result.success) {
      setAuthError(result.message ?? "Erro ao registrar");
      return;
    }

    const autoLogin = await login(email, password);
    if (!autoLogin.success) {
      setAuthError(autoLogin.message ?? "Erro ao entrar após registrar");
      return;
    }
  };

  // ===================================================
  // 📸 Selecionar imagem
  // ===================================================
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("Permissão de galeria negada.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // ===================================================
  // 📌 Salvar animal
  // ===================================================
  const saveAnimal = async () => {
    if (!selectedCoords) return;

    console.log({
      type,
      animalName,
      specie,
      breed,
      size,
      color,
      description,
      address_number: addressNumber,
      // Nome da rua NÃO vai para o backend
      latitude: selectedCoords.latitude,
      longitude: selectedCoords.longitude,
      image,
    });

    const result = await createSighting({
      type,
      animal_name: animalName,
      specie,
      breed,
      size,
      color,
      description,
      latitude: selectedCoords.latitude,
      longitude: selectedCoords.longitude,
      image_url: image ?? undefined,
    })

      if (!result || result?.success === false) {
        alert("Erro ao criar o avistamento!");
        return;
      }
      const updated = await apiGetSightings();
      setSightings(updated);

      // 🔄 Limpa estado
      setAnimalName("");
      setSpecie("");
      setBreed("");
      setSize("");
      setColor("");
      setDescription("");
      setImage(null);
      setAddressNumber("");

      // Fecha modal
      setModalVisible(false);

      alert("Animal registrado!");
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        mapType={mapType}
        initialRegion={{
          latitude: -22.971177,
          longitude: -43.182543,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={handleMapPress}
      >
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="Você está aqui"
            pinColor="blue"
          />
        )}
        {sightings.map((item) => (
          <Marker
            key={item.id}
            coordinate={{
              latitude: item.latitude,
              longitude: item.longitude,
            }}
            pinColor="red"
            title={item.animal_name || "Animal"}
            description={item.type === "LOST" ? "Perdido" : "Animal de Rua"}
          />
        ))}
      </MapView>

      <View style={styles.searchBarContainer} pointerEvents="box-none">
        <SearchBar mapRef={mapRef} />
      </View>

      <FloatingButton onPress={() => {}} />
      <FloatingButton
        iconName="locate"
        style={{ bottom: 100, right: 25 }}
        onPress={goToCurrentLocation}
      />

      <MapTypeButton
        onPress={toggleMapType}
        style={{ bottom: 170, right: 25 }}
      />

      {/* ===================================================
          MODAL
      =================================================== */}
      <Modal isVisible={modalVisible}>
        <View style={styles.modalContainer}>
          {!user ? (
            <>
              <Text style={styles.modalTitle}>Faça login para continuar</Text>

              <TextInput
                style={styles.input}
                placeholder="E-mail"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                style={styles.input}
                placeholder="Senha"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              {isRegisterMode && (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    value={name}
                    onChangeText={setName}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Telefone"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </>
              )}

              {authError ? (
                <Text style={styles.error}>{authError}</Text>
              ) : null}

              <TouchableOpacity
                style={styles.authButton}
                onPress={isRegisterMode ? handleRegister : handleLogin}
              >
                <Text style={styles.authButtonText}>
                  {isRegisterMode ? "Registrar" : "Entrar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setIsRegisterMode(!isRegisterMode)}
                style={{ marginTop: 12 }}
              >
                <Text style={{ textAlign: "center", color: "blue" }}>
                  {isRegisterMode
                    ? "Já tem conta? Fazer login"
                    : "Não tem conta? Registrar-se"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.authButton, { backgroundColor: "gray" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.authButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.modalTitle}>Registrar Animal</Text>

              {/* 📍 VISUALIZAÇÃO DO LOCAL */}
              {selectedCoords && (
                <View style={{ marginBottom: 15 }}>
                  <Text style={{ fontWeight: "bold", marginBottom: 6 }}>
                    Endereço selecionado:
                  </Text>

                  <Text
                    style={{
                      textAlign: "center",
                      marginBottom: 10,
                      fontSize: 16,
                    }}
                  >
                    {streetName}
                  </Text>

                  {/* Mini mapa com zoom */}
                  <View
                    style={{
                      height: 140,
                      borderRadius: 10,
                      overflow: "hidden",
                      borderWidth: 1,
                      borderColor: "#ccc",
                      marginBottom: 8,
                    }}
                  >
                    <MapView
                      style={{ flex: 1 }}
                      pointerEvents="none"
                      initialRegion={{
                        latitude: selectedCoords.latitude,
                        longitude: selectedCoords.longitude,
                        latitudeDelta: 0.001,
                        longitudeDelta: 0.001,
                      }}
                    >
                      <Marker coordinate={selectedCoords} />
                    </MapView>
                  </View>

                  {/* Número do endereço */}
                  <TextInput
                    style={styles.input}
                    placeholder="Número"
                    keyboardType="numeric"
                    value={addressNumber}
                    onChangeText={setAddressNumber}
                  />
                </View>
              )}

              {/* Tipo LOST / FOUND */}
              <View style={{ flexDirection: "row", marginBottom: 10 }}>
                <TouchableOpacity
                  onPress={() => setType("LOST")}
                  style={[
                    styles.choiceButton,
                    type === "LOST" && styles.choiceActive,
                  ]}
                >
                  <Text style={styles.choiceText}>Perdido</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setType("FOUND")}
                  style={[
                    styles.choiceButton,
                    type === "FOUND" && styles.choiceActive,
                  ]}
                >
                  <Text style={styles.choiceText}>Animal de Rua</Text>
                </TouchableOpacity>
              </View>
              {type === 'LOST' &&(
                <TextInput
                  style={styles.input}
                  placeholder="Nome do animal"
                  value={animalName}
                  onChangeText={setAnimalName}
                />
              )}
              <TextInput
                style={styles.input}
                placeholder="Espécie"
                value={specie}
                onChangeText={setSpecie}
              />

              <TextInput
                style={styles.input}
                placeholder="Raça"
                value={breed}
                onChangeText={setBreed}
              />

              <TextInput
                style={styles.input}
                placeholder="Porte"
                value={size}
                onChangeText={setSize}
              />

              <TextInput
                style={styles.input}
                placeholder="Cor"
                value={color}
                onChangeText={setColor}
              />

              <TextInput
                style={[styles.input, { height: 70 }]}
                placeholder="Descrição"
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                <Text style={styles.authButtonText}>Selecionar Imagem</Text>
              </TouchableOpacity>

              {image && (
                <Image
                  source={{ uri: image }}
                  style={{ width: "100%", height: 180, marginBottom: 15 }}
                />
              )}

              <TouchableOpacity style={styles.authButton} onPress={saveAnimal}>
                <Text style={styles.authButtonText}>Salvar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.authButton, { backgroundColor: "gray" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.authButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

// ============================
// 🎨 ESTILOS
// ============================

const styles = StyleSheet.create({
  container: { flex: 1 },

  searchBarContainer: {
    position: "absolute",
    top: 10,
    left: 0,
    right: 0,
  },

  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },

  authButton: {
    backgroundColor: "#49A357",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },

  authButtonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },

  imageButton: {
    backgroundColor: "#4a90e2",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },

  choiceButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    alignItems: "center",
    marginRight: 5,
  },

  choiceActive: {
    backgroundColor: "#49A357",
  },

  choiceText: {
    color: "#000",
    fontWeight: "bold",
  },
});
