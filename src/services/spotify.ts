import * as AuthSession from "expo-auth-session";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import { Linking, Platform } from "react-native";

WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID!;
const REDIRECT_URI = AuthSession.makeRedirectUri({ scheme: "vinilplayer", path: "callback" });
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const KEY = "spotify_tokens_v2"; // nome novo força um login com os novos escopos

export type Track = {
  id: string;
  uri: string;
  title: string;
  artists: string[];
  cover?: string;
  duration: string;
};

// SecureStore não existe no navegador
const web = Platform.OS === "web";
const storage = {
  get: async () => (web ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY)),
  set: async (v: string) => (web ? localStorage.setItem(KEY, v) : SecureStore.setItemAsync(KEY, v)),
  remove: async () => (web ? localStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY)),
};

type Tokens = { accessToken: string; refreshToken: string; expiresAt: number };

async function requestToken(body: Record<string, string>, oldRefresh = "") {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...body }).toString(),
  });
  const json = await response.json();
  if (!response.ok) {
    // refresh token expirado ou revogado: só um novo login resolve
    if (json.error === "invalid_grant") await storage.remove();
    throw new Error(`Falha no login do Spotify (${json.error})`);
  }
  const tokens: Tokens = {
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? oldRefresh,
    expiresAt: Date.now() + json.expires_in * 1000,
  };
  await storage.set(JSON.stringify(tokens));
  return tokens.accessToken;
}

async function login() {
  console.log("Cadastre esta Redirect URI no dashboard:", REDIRECT_URI);
  const request = new AuthSession.AuthRequest({
    clientId: CLIENT_ID,
    redirectUri: REDIRECT_URI,
    scopes: [
      "user-read-playback-state",
      "user-modify-playback-state",
      // o player dentro do navegador precisa destes
      ...(Platform.OS === "web" ? ["streaming", "user-read-email", "user-read-private"] : []),
    ],
    usePKCE: true,
  });
  const result = await request.promptAsync({
    authorizationEndpoint: "https://accounts.spotify.com/authorize",
  });
  if (result.type !== "success") throw new Error("Login cancelado");
  return requestToken({
    grant_type: "authorization_code",
    code: result.params.code,
    redirect_uri: REDIRECT_URI,
    code_verifier: request.codeVerifier!,
  });
}

export async function getToken() {
  const saved = await storage.get();
  if (!saved) return login();
  const tokens: Tokens = JSON.parse(saved);
  if (Date.now() < tokens.expiresAt - 60_000) return tokens.accessToken;
  return requestToken(
    { grant_type: "refresh_token", refresh_token: tokens.refreshToken },
    tokens.refreshToken,
  );
}

async function api(path: string, init: RequestInit = {}) {
  const token = await getToken();
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error(`Spotify respondeu ${response.status}`);
  const text = await response.text();
  // os comandos de player podem responder sem JSON
  return response.headers.get("content-type")?.includes("json") && text ? JSON.parse(text) : null;
}

function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export async function searchTracks(term: string): Promise<Track[]> {
  // no modo de desenvolvimento o limite máximo da busca é 10
  const data = await api(`/search?type=track&limit=10&q=${encodeURIComponent(term)}`);
  return data.tracks.items.map((t: any) => ({
    id: t.id,
    uri: t.uri,
    title: t.name,
    artists: t.artists.map((a: any) => a.name),
    cover: t.album.images[0]?.url,
    duration: formatDuration(t.duration_ms),
  }));
}

export async function play(uri: string) {
  const { devices } = await api("/me/player/devices");
  const device =
    devices.find((d: any) => d.is_active) ??
    devices.find((d: any) => d.type === "Smartphone") ??
    devices[0];
  if (!device) {
    await Linking.openURL(web ? "https://open.spotify.com" : "spotify:");
    throw new Error("Abra o Spotify, volte ao app e toque em play de novo");
  }
  await api(`/me/player/play?device_id=${device.id}`, {
    method: "PUT",
    body: JSON.stringify({ uris: [uri] }),
  });
}

export const playOnDevice = (uri: string, deviceId: string) =>
  api(`/me/player/play?device_id=${deviceId}`, {
    method: "PUT",
    body: JSON.stringify({ uris: [uri] }),
  });

export const pause = () => api("/me/player/pause", { method: "PUT" });
export const resume = () => api("/me/player/play", { method: "PUT" });
export const getPlayback = () => api("/me/player");