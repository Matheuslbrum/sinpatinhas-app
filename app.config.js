export default {
  expo: {
    name: "Sinpatinhas",
    slug: "Sinpatinhas",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",

    // Deep linking e Auth0
    scheme: "sinpatinhas",

    owner: "mathbrum",
    userInterfaceStyle: "automatic",

    // Desativado devido a incompatibilidades de libs
    newArchEnabled: false,

    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.mathbrum.sinpatinhas",
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Precisamos da sua localização para mostrar o mapa"
      }
    },

    android: {
      package: "com.mathbrum.sinpatinhas",
      permissions: ["ACCESS_FINE_LOCATION"],

      adaptiveIcon: {
        foregroundImage: "./assets/images/icon.png",
        backgroundColor: "#FFFFFF"
      },

      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,

      config: {
        googleMaps: {
          apiKey: "AIzaSyA56bglzb2KTaKFIKmHU5hxTbQYO6UXWkc"
        }
      },

      // Deep linking para Auth0 (sem manifestPlaceholders)
      intentFilters: [
        {
          action: "VIEW",
          data: [
            {
              scheme: "sinpatinhas",
              host: "dev-dm0y8m4ta747mppe.us.auth0.com",
              pathPrefix: "/android/com.mathbrum.sinpatinhas/callback"
            }
          ],
          category: ["BROWSABLE", "DEFAULT"]
        }
      ]
    },

    web: {
      output: "static"
    },

    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#5FCC59",
          dark: {
            backgroundColor: "#5FCC59"
          }
        }
      ],
      "expo-secure-store" // compatível sem New Architecture
    ],

    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },

    extra: {
      router: {},
      eas: {
        projectId: "0c42a901-be91-4882-ac4f-464d08e18d14"
      }
    }
  }
};
