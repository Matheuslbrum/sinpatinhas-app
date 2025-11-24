import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiCreateSighting,
  apiDeleteAccount,
  apiLogin,
  apiRegister,
  clearTokens,
} from "../services/api";

interface User {
  id: string;
  email: string;
  username: string;
  phone: string;
  avatar_url?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<any>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<{ success: boolean; message?: string }>;
  createSighting: (data: {
    animal_name: string;
    specie: string;
    breed: string;
    size: string;
    color: string;
    type: "LOST" | "FOUND";
    description?: string;
    latitude: number;
    longitude: number;
    image_url?: string;
  }) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Carrega usuário salvo no dispositivo
  useEffect(() => {
    (async () => {
      try {
        const savedUser = await SecureStore.getItemAsync("user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.log("Erro ao carregar usuário", err);
      }
      setLoading(false);
    })();
  }, []);

  // =========================================================
  // LOGOUT
  // =========================================================
  const logout = async () => {
    await clearTokens();
    await SecureStore.deleteItemAsync("user");
    setUser(null);
  };

  // =========================================================
  // LOGIN
  // =========================================================
  const login = async (email: string, password: string) => {
    try {
      const res = await apiLogin(email, password);

      await SecureStore.setItemAsync("access", res.access);
      await SecureStore.setItemAsync("refresh", res.refresh);
      await SecureStore.setItemAsync("user", JSON.stringify(res.user));

      setUser(res.user);

      return { success: true };
    } catch {
      return { success: false, message: "Credenciais inválidas" };
    }
  };

  // =========================================================
  // REGISTER
  // =========================================================
  const register = async ({ name, email, phone, password }: any) => {
    try {
      const resReg = await apiRegister(name, email, phone, password);

      if (!resReg.success) {
        return { success: false, message: resReg.message };
      }

      // login automático
      const resLogin = await apiLogin(email, password);

      await SecureStore.setItemAsync("access", resLogin.access);
      await SecureStore.setItemAsync("refresh", resLogin.refresh);
      await SecureStore.setItemAsync("user", JSON.stringify(resLogin.user));

      setUser(resLogin.user);

      return { success: true };
    } catch (err) {
      return { success: false, message: "Erro inesperado ao registrar" };
    }
  };

  // =========================================================
  // DELETE ACCOUNT
  // =========================================================
  const deleteAccount = async () => {
    if (!user) return { success: false, message: "Usuário não encontrado" };

    try {
      const response = await apiDeleteAccount();

      if (response.success) {
        await logout();
        return { success: true };
      }

      return { success: false, message: response.message };
    } catch (err) {
      return { success: false, message: "Erro ao excluir conta" };
    }
  };

  // =========================================================
  // CREATE SIGHTING   (NOVO)
  // =========================================================
  const createSighting = async (data: any) => {
    try {
      const access = await SecureStore.getItemAsync("access");

      if (!access) {
        return { success: false, message: "Usuário não autenticado." };
      }

      const res = await apiCreateSighting(data);

      if (res?.id) {
        return { success: true, sighting: res };
      }

      return { success: false, message: "Erro ao criar registro." };
    } catch (err) {
      console.log("Erro createSighting:", err);
      return { success: false, message: "Erro inesperado ao criar avistamento." };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        deleteAccount,
        createSighting,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve estar dentro do AuthProvider");
  return ctx;
}
