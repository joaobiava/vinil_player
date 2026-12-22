import { randomBytes } from "node:crypto";

const AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const EXPIRY_MARGIN_MS = 60_000;

export const PORT = 3000;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;

export type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

export type AuthSession = {
  tokens?: Tokens;
};

export function createState() {
  return randomBytes(16).toString("hex");
}

export function authorizeUrl(clientId: string, state: string) {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    state,
  });

  return `${AUTHORIZE_URL}?${params}`;
}

function toTokens(response: TokenResponse, refreshToken: string): Tokens {
  return {
    accessToken: response.access_token,
    refreshToken,
    expiresAt: Date.now() + response.expires_in * 1000,
  };
}

function postToken(clientId: string, clientSecret: string, body: Record<string, string>) {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  return fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(body),
  });
}

export async function exchangeCode(clientId: string, clientSecret: string, code: string) {
  const response = await postToken(clientId, clientSecret, {
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
  });
  if (!response.ok) throw new Error("Could not exchange the authorization code");

  const json = (await response.json()) as TokenResponse;
  if (!json.refresh_token) throw new Error("Spotify did not return a refresh token");
  return toTokens(json, json.refresh_token);
}

export class ClientConfigError extends Error {
  constructor() {
    super("Spotify rejected the app's credentials. Check the Client ID and Client Secret.");
  }
}

export async function refreshAccessToken(
  session: AuthSession,
  clientId: string,
  clientSecret: string,
  stillSignedIn: () => Promise<boolean>,
) {
  const tokens = session.tokens;
  if (!tokens) return null;

  const response = await postToken(clientId, clientSecret, {
    grant_type: "refresh_token",
    refresh_token: tokens.refreshToken,
  });

  // A sign-out while this request was pending wins. Don't write to the session.
  if (!(await stillSignedIn())) return null;

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    if (body.error === "invalid_grant") {
      // The refresh token is expired or revoked. Only a new sign-in helps.
      delete session.tokens;
      return null;
    }
    if (body.error === "invalid_client") {
      // The app's credentials are wrong. Signing in again or retrying won't help.
      throw new ClientConfigError();
    }
    // 429, 5xx and other errors are temporary. Keep the tokens for the next try.
    throw new Error(`Could not refresh the access token (${response.status})`);
  }

  const json = (await response.json()) as TokenResponse;
  const next = toTokens(json, json.refresh_token ?? tokens.refreshToken);
  session.tokens = next;
  return next.accessToken;
}

export async function getAccessToken(
  session: AuthSession,
  clientId: string,
  clientSecret: string,
  stillSignedIn: () => Promise<boolean>,
) {
  const tokens = session.tokens;
  if (!tokens) return null;
  if (Date.now() < tokens.expiresAt - EXPIRY_MARGIN_MS) return tokens.accessToken;
  return refreshAccessToken(session, clientId, clientSecret, stillSignedIn);
}

