import React from "react";
import { StyleSheet } from "react-native";
import FloatingButton from "./FloatingButton";

interface MapTypeButtonProps {
  onPress: () => void;
  style?: object;
}

export default function MapTypeButton({ onPress, style }: MapTypeButtonProps) {
  return (
    <FloatingButton
      onPress={onPress}
      style={[styles.button, style]}
      iconName="earth" // ícone de globo, muda para qualquer outro se quiser
    />
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#FF6F61", // cor padrão
  },
});
