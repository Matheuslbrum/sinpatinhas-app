import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_URL = "https://sinpatinhas-production.up.railway.app/api";

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((req) => {
    if (token) req.resolve(token);
    else req.reject(error);
  });
  failedQueue = [];
};

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// ======================
// TOKENS
// ======================
async function saveTokens(access: string, refresh: string) {
  await SecureStore.setItemAsync("access", access);
  await SecureStore.setItemAsync("refresh", refresh);
}

async function getTokens() {
  return {
    access: await SecureStore.getItemAsync("access"),
    refresh: await SecureStore.getItemAsync("refresh"),
  };
}

export async function clearTokens() {
  await SecureStore.deleteItemAsync("access");
  await SecureStore.deleteItemAsync("refresh");
}

// ======================
// INTERCEPTOR DE REQUEST
// ======================
api.interceptors.request.use(async (config) => {
  const { access } = await getTokens();
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

// ======================
// INTERCEPTOR DE RESPONSE
// ======================
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      const { refresh } = await getTokens();

      if (!refresh) return Promise.reject(error);

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${API_URL}/users/token/refresh/`, { refresh });

        const newAccess = res.data.access;
        await saveTokens(newAccess, refresh);

        processQueue(null, newAccess);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        isRefreshing = false;
        await clearTokens();
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

// ================
// LOGIN
// ================
export async function apiLogin(email: string, password: string) {
  const res = await api.post("/users/login/", { email, password });
  const { access, refresh, user } = res.data;

  await saveTokens(access, refresh);
  console.log(user)

  return res.data;
}

// ================
// REGISTER
// ================
export async function apiRegister(name: string, email: string, phone: string, password: string) {
  try {
    const response = await axios.post(`${API_URL}/users/register/`, {
      name,
      email,
      phone,
      password,
    });

    console.log(response)

    return response.data;
  } catch (err: any) {
    return err.response?.data ?? { success: false, message: "Erro no servidor" };
  }
}

// ================
// DELETE USER
// ================
export async function apiDeleteAccount() {
  const token = await SecureStore.getItemAsync("access");

  try {
    const response = await axios.delete(`${API_URL}/users/delete/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (err: any) {
    return err.response?.data ?? { success: false, message: "Erro no servidor" };
  }
}
// ================
// CREATE SIGHTING
// ================

export async function apiCreateSighting(data: {
  animal_name: string;
  specie: string;
  breed: string;
  size: string;
  color: string;
  type: "LOST" | "FOUND";
  description?: string;
  latitude: number;
  longitude: number;
  image_url?: string; // ⬅ CORRIGIDO: remover o null
}) {
  try {
    // Apenas para debug opcional:
    const access = await SecureStore.getItemAsync("access");
    console.log("Token enviado:", access);

    const response = await api.post("/sightings/", data);

    return response.data;
  } catch (err: any) {
    console.log("Erro API createSighting:", err.response?.data || err);

    return (
      err.response?.data ?? {
        success: false,
        message: "Erro ao criar avistamento",
      }
    );
  }
}

export async function apiGetSightings() {
  try {
    const res = await api.get("/sightings/all/");
    return res.data;
  } catch (err: any) {
    console.log("Erro ao buscar sightings:", err.response?.data || err);
    return [];
  }
}

export async function apiGetMySightings() {
  try {
    const res = await api.get("/sightings/my/");
    return res.data;
  } catch (err: any) {
    console.log("Erro ao buscar my sightings:", err.response?.data || err);
    return [];
  }
}

export async function apiToggleSaveSighting(sightingId: number) {
    try {
        const response = await api.post(`/users/${sightingId}/save/`);
        return response.data;
    } catch (err: any) {
    console.log("Erro API saveSighting:", err.response?.data || err);
    return (
      err.response?.data ?? {
        success: false,
        message: "Erro ao salvar avistamento",
      }
    );
  }
}

export async function apiGetSavedSightings() {
    try {
    const res = await api.get("/users/save/");
    return res.data;
    } catch (err: any) {
    console.log("Erro ao buscar my sightings saved:", err.response?.data || err);
    return [];
    }
}

export async function apiDeleteMySightings(id: number) {
  try {
    const res = await api.delete(`/sightings/sightings/${id}/`);
    return { success: true, message: res.data?.message || "Deletado" };
  } catch (err: any) {
    console.log("Erro ao buscar my sightings:", err.response?.data || err);
    return {
      success: false,
      message: err.response?.data?.error || "Erro ao deletar avistamento"
    };
  }
}
