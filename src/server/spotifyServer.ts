import express from "express";
import session from "express-session";
import {
    ClientConfigError,
    PORT,
    authorizeUrl,
    createState,
    exchangeCode,
    getAccessToken,
    refreshAccessToken,
    type Tokens,
} from "./spotifyAuth";

declare module "express-session" {
    interface SessionData {
        state: string;
        tokens: Tokens;
        notice: string;
    }
}

const clientId = process.env.SPOTIFY_CLIENT_ID ?? "";
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET ?? "";
const sessionSecret = process.env.SESSION_SECRET ?? "";

if (!clientId || !clientSecret || !sessionSecret) {
    throw new Error("Set SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, and SESSION_SECRET in .env");
}

function queryParam(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

const app = express();

app.use(
    session({
        name: "session",
        secret: sessionSecret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
        },
    }),
);

app.get("/login", (req, res) => {
    const state = createState();
    req.session.state = state;
    res.redirect(authorizeUrl(clientId, state));
});

app.get("/callback", async (req, res) => {
  const code = queryParam(req.query.code);
  const returnedState = queryParam(req.query.state);
  const error = queryParam(req.query.error);
  const expectedState = req.session.state;
  delete req.session.state;

  if (error) {
    res.status(400).type("html").send(messagePage(`Authorization failed: ${error}`));
    return;
  }
  if (!code || !returnedState || returnedState !== expectedState) {
    res.status(400).type("html").send(messagePage("State mismatch. Sign in again."));
    return;
  }

  try {
    req.session.tokens = await exchangeCode(clientId, clientSecret, code);
    res.redirect("/");
  } catch (cause) {
    const message =
      cause instanceof Error ? cause.message : "Could not exchange the authorization code";
    res.status(500).type("html").send(messagePage(message));
  }
});

// False once /logout has destroyed this session.
function stillSignedIn(req: express.Request) {
  return () =>
    new Promise<boolean>((resolve) => {
      req.sessionStore.get(req.sessionID, (error, stored) => resolve(!error && Boolean(stored)));
    });
}

app.post("/refresh", async (req, res) => {
  try {
    const token = await refreshAccessToken(req.session, clientId, clientSecret, stillSignedIn(req));
    if (token) {
      req.session.notice = `Access token refreshed at ${new Date().toLocaleTimeString()}`;
      console.log(token)
    }
    res.redirect("/");
  } catch (cause) {
    req.session.notice =
      cause instanceof ClientConfigError ? cause.message : "Could not reach Spotify. Try again.";
    res.redirect("/");
  }
});

app.get("/", async (req, res) => {
  const notice = req.session.notice;
  if (notice) delete req.session.notice;

  try {
    const token = await getAccessToken(req.session, clientId, clientSecret, stillSignedIn(req));
    if (!token) {
      res.type("html").send(signedOutPage());
      return;
    }

    let profile = await fetchProfile(token);
    if (!profile) {
      // Spotify rejected the access token. Renew it once and try again.
      const renewed = await refreshAccessToken(
        req.session,
        clientId,
        clientSecret,
        stillSignedIn(req),
      );
      profile = renewed ? await fetchProfile(renewed) : null;
    }
    if (!profile) {
      delete req.session.tokens;
      res.type("html").send(signedOutPage("Your session has expired. Sign in again."));
      return;
    }

    res.type("html").send(signedInPage(profile, notice));
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Could not load your profile";
    res.status(500).type("html").send(messagePage(message));
  }
});

type Profile = {
  display_name: string | null;
};

async function fetchProfile(token: string): Promise<Profile | null> {
  const response = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
  return response.json() as Promise<Profile>;
}

function page(body: string) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Authorization code</title>
  </head>
  <body style="max-width:420px;margin:80px auto;padding:24px;font-family:system-ui,sans-serif">
    ${body}
  </body>
</html>`;
}

function signedOutPage(notice?: string) {
  const note = notice ? `<p>${escapeHtml(notice)}</p>` : "";
  return page(`<h1>Welcome</h1>
    ${note}
    <p><a href="/login">Sign in with Spotify</a></p>`);
}

function signedInPage(profile: Profile, notice: string | undefined) {
  const note = notice ? `<p>${escapeHtml(notice)}</p>` : "";
  const name = profile.display_name ?? "Spotify user";
  return page(`<h1>Welcome back, ${escapeHtml(name)}</h1>
    ${note}
    <div style="display:flex;gap:8px">
      <form method="post" action="/refresh"><button>Refresh access token</button></form>
      <form method="post" action="/logout"><button>Sign out</button></form>
    </div>`);
}

function messagePage(message: string) {
  return page(`<p>${escapeHtml(message)}</p>
    <p><a href="/">Try again</a></p>`);
}

function escapeHtml(value: string | null | undefined) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("session");
    res.redirect("/");
  });
});

console.log(`listening on PORT: 127.0.0.1/${PORT}`)
app.listen(PORT, "127.0.0.1");

// tudo antes disso é direto do spotify, do tutoras, aqui em diante começa o bagulho real

