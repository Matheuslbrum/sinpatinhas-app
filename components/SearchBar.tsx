import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useState } from "react";
import { Keyboard, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import MapView from "react-native-maps";

interface SearchBarProps {
  mapRef: React.RefObject<MapView | null>;
}

export default function SearchBar({ mapRef }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSearch = async () => {
    if (!query) return;

    try {
      const results = await Location.geocodeAsync(query);

      if (results.length > 0 && mapRef.current) {
        const { latitude, longitude } = results[0];
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      } else {
        console.log("Local não encontrado");
      }

      Keyboard.dismiss();
    } catch (error) {
      console.log("Erro ao buscar endereço:", error);
    }
  };

  return (
    <View style={styles.searchContainer}>
      <Ionicons name="search" size={20} color="#777" style={styles.icon} />
      <TextInput
        placeholder="Procurando algum local?"
        placeholderTextColor="#777"
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
      />
      <TouchableOpacity onPress={handleSearch}>
        <Ionicons name="arrow-forward" size={20} color="#777" style={styles.icon} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    position: "absolute",
    top: 50,
    alignSelf: "center",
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
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },
});
