import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView, { MapPressEvent, MapType, Marker } from "react-native-maps";
import Modal from "react-native-modal";
import FloatingButton from "../../components/FloatingButton";
import MapTypeButton from "../../components/MapTypeButton";
import SearchBar from "../../components/SearchBar";

interface PinData {
  coordinate: { latitude: number; longitude: number };
  street: string;
  number: string;
  note: string;
}

export default function ExploreScreen() {
  const mapRef = useRef<MapView>(null);
  const [mapType, setMapType] = useState<MapType>("hybrid");
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const [pins, setPins] = useState<PinData[]>([]);
  const [selectedPin, setSelectedPin] = useState<PinData | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [note, setNote] = useState("");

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
      if (status !== "granted") {
        console.log("Permissão de localização negada");
        return;
      }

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
  }, []);

  const handleMapPress = async (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    let streetName = "";
    try {
      const reverse = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (reverse.length > 0) {
        streetName = reverse[0].street || "";
      }
    } catch (err) {
      console.log("Erro ao buscar rua:", err);
    }

    setSelectedPin({
      coordinate: { latitude, longitude },
      street: streetName,
      number: "",
      note: "",
    });

    setStreet(streetName);
    setNumber("");
    setNote("");
    setModalVisible(true);
  };

  const savePin = () => {
    if (selectedPin) {
      setPins([...pins, { ...selectedPin, street, number, note }]);
    }
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* MapView atrás de tudo */}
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

        {pins.map((pin, index) => (
          <Marker
            key={index}
            coordinate={pin.coordinate}
            title={pin.street}
            description={`${pin.number} - ${pin.note}`}
          />
        ))}
      </MapView>

      {/* SearchBar flutuante */}
      <View style={styles.searchBarContainer} pointerEvents="box-none">
        <SearchBar mapRef={mapRef} />
      </View>

      <FloatingButton onPress={() => console.log("Botão + pressionado")} />
      <MapTypeButton onPress={toggleMapType} style={{ bottom: 100, right: 25 }} />

      {/* Modal para adicionar pin */}
      <Modal isVisible={modalVisible}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Adicionar Pin</Text>
          <TextInput
            style={styles.input}
            placeholder="Rua"
            value={street}
            onChangeText={setStreet}
          />
          <TextInput
            style={styles.input}
            placeholder="Número"
            value={number}
            onChangeText={setNumber}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="Observação"
            value={note}
            onChangeText={setNote}
          />
          <Button title="Salvar" onPress={savePin} />
          <Button title="Cancelar" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
});
