import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import MapView from "react-native-maps";

interface SearchBarProps {
  mapRef: React.RefObject<MapView | null>;
}

export default function SearchBar({ mapRef }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const GOOGLE_API_KEY = "AIzaSyA56bglzb2KTaKFIKmHU5hxTbQYO6UXWkc";

  // 🔍 Buscar sugestões da API do Google
  const fetchPlaces = async (text: string) => {
    setQuery(text);

    if (text.length < 2) {
      setPlaces([]);
      return;
    }

    try {
      setLoading(true);

      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        text
      )}&key=${GOOGLE_API_KEY}&language=pt-BR`;

      const response = await fetch(url);
      const json = await response.json();

      setPlaces(json.predictions || []);
    } catch (err) {
      console.log("Erro ao buscar autocomplete:", err);
    } finally {
      setLoading(false);
    }
  };

  // 📍 Ao selecionar uma sugestão
const handleSelectPlace = async (placeId: string, description: string) => {
  // 🔥 limpa imediatamente o campo
  setQuery("");
  setPlaces([]);

  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?key=${GOOGLE_API_KEY}&place_id=${placeId}`;

    const response = await fetch(url);
    const json = await response.json();

    const location = json.result.geometry.location;

    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    }

    Keyboard.dismiss();
  } catch (err) {
    console.log("Erro ao pegar detalhes do lugar:", err);
  }
};

  return (
    <View style={styles.wrapper}>
      {/* 🔎 Barra de pesquisa */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#777" style={styles.icon} />
        <TextInput
          placeholder="Procurando algum local?"
          placeholderTextColor="#777"
          style={styles.input}
          value={query}
          onChangeText={fetchPlaces}
        />

        <TouchableOpacity onPress={() => fetchPlaces(query)}>
          <Ionicons name="arrow-forward" size={20} color="#777" style={styles.icon} />
        </TouchableOpacity>
      </View>

      {/* 📌 Lista de autocomplete */}
      {places.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={places}
            keyExtractor={(item) => item.place_id}
            renderItem={({ item }) => (
              <TouchableWithoutFeedback
                onPress={() => handleSelectPlace(item.place_id, item.description)}
              >
                <View style={styles.item}>
                  <Ionicons
                    name="location-sharp"
                    size={18}
                    color="#49A357"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.itemText}>{item.description}</Text>
                </View>
              </TouchableWithoutFeedback>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 50,
    width: "100%",
    alignItems: "center",
    zIndex: 9999,
  },
  searchContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    height: 50,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },
  dropdown: {
    marginTop: 5,
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 10,
    maxHeight: 220,
    elevation: 4,
    paddingVertical: 5,
  },
  item: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 0.4,
    borderColor: "#ddd",
    alignItems: "center",
  },
  itemText: {
    fontSize: 15,
    flexShrink: 1,
  },
});
