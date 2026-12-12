// api.ts
import { Platform } from "react-native";
import Constants from "expo-constants";

function getApiUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  
  if (Platform.OS === "web") return "http://localhost:3001";

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return `http://${host ?? "localhost"}:3001`;
}

export const API = getApiUrl();