export default {
  expo: {
    name: "Sinpatinhas",
    slug: "Sinpatinhas", // ❗ Slug sempre minúsculo
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",

    // Scheme para Auth0 e deep linking
    scheme: "sinpatinhas",

    owner: "mathbrum",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,

    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.mathbrum.sinpatinhas",
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Precisamos da sua localização para mostrar o mapa"
      }
    },

    android: {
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

      package: "com.mathbrum.sinpatinhas",

      // Deep link correto para Auth0 no Android
      intentFilters: [
        {
          action: "VIEW",
          data: [
            {
              scheme: "sinpatinhas", // ❗ O scheme deve ser o mesmo do app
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

      "expo-secure-store",

      // Plugin necessário para usar manifestPlaceholders
      [
        "expo-build-properties",
        {
          android: {
            manifestPlaceholders: {
              auth0Domain: "dev-dm0y8m4ta747mppe.us.auth0.com",
              auth0Scheme: "sinpatinhas" // ❗ precisa ser o scheme e não o package
            }
          }
        }
      ]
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
