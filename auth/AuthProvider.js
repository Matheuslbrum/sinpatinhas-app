import * as AuthSession from "expo-auth-session";
import * as SecureStore from "expo-secure-store";
import * as React from "react";
import { authDomain, clientId } from "./auth0.ts";

// Custom hook de autenticação
export function useAuth() {
  // discovery MUST be called inside a hook/component
  const discovery = AuthSession.useAutoDiscovery(
    authDomain
  );

  // redirectUri (proxy do Expo Go)
  const redirectUri = AuthSession.makeRedirectUri({
    useProxy: true,
    preferLocalhost: false
  });

  console.log("Redirect URI:", redirectUri);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: clientId,
      redirectUri,
      responseType: "token", // mantém seu fluxo atual (implicit). Recomendado migrar para "code" + PKCE.
      scopes: ["openid", "profile", "email"],
    },
    discovery
  );

  React.useEffect(() => {
    async function handleResponse() {
      if (response?.type === "success") {
        const token = response.params?.access_token;
        if (token) {
          try {
            await SecureStore.setItemAsync("authToken", token);
          } catch (err) {
            console.error("Erro ao salvar token:", err);
          }
        }
      } else if (response?.type === "error") {
        console.warn("Auth error:", response);
      }
    }

    handleResponse();
  }, [response]);

  return {
    request,
    promptAsync,
    response,
    redirectUri,
  };
}
