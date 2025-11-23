import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";
import ExploreScreen from "./screens/ExploreScreen";
import ProfileScreen from "./screens/ProfileScreen";
import SavedScreen from "./screens/SavedScreen";

export type RootTabParamList = {
  Explorar: undefined;
  Salvos: undefined;
  Perfil: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function App() {
  return (
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#fff",
          tabBarInactiveTintColor: "#e0e0e0",
          tabBarStyle: {
            backgroundColor: "#49A357",
            height: 70,
            paddingBottom: 10,
            paddingTop: 10,
          },
          tabBarIcon: ({ color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === "Explorar") iconName = "compass";
            else if (route.name === "Salvos") iconName = "bookmark";
            else iconName = "person";

            return <Ionicons name={iconName} size={24} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Explorar" component={ExploreScreen} />
        <Tab.Screen name="Salvos" component={SavedScreen} />
        <Tab.Screen name="Perfil" component={ProfileScreen} />
      </Tab.Navigator>
  );
}
