import { useEffect, useRef, useState } from "react";
import { getToken, playOnDevice } from "../services/spotify";

type Web = { player: any; deviceId: string };
let connection: Promise<Web> | null = null; // um único player para o site todo

function connect() {
  connection ??= new Promise<Web>((resolve, reject) => {
    const w = window as any;
    const fail = ({ message }: { message: string }) => {
      connection = null;
      reject(new Error(message));
    };
    w.onSpotifyWebPlaybackSDKReady = () => {
      const player = new w.Spotify.Player({
        name: "VinilPlayer",
        getOAuthToken: (cb: (token: string) => void) => getToken().then(cb),
      });
      player.addListener("ready", ({ device_id }: any) => resolve({ player, deviceId: device_id }));
      player.addListener("initialization_error", fail);
      player.addListener("authentication_error", fail);
      player.addListener("account_error", fail); // conta sem Premium
      player.connect();
    };
    const script = document.createElement("script");
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.onerror = () => fail({ message: "Não foi possível carregar o player do Spotify" });
    document.body.appendChild(script);
  });
  return connection;
}

const isTrack = (state: any, uri: string) => {
  const track = state?.track_window?.current_track;
  return track?.uri === uri || track?.linked_from?.uri === uri;
};

export function useSpotifyPlayer(uri: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const web = useRef<Web | null>(null);
  const message = (e: unknown) => (e instanceof Error ? e.message : "Erro no player");

  useEffect(() => {
    let active = true;
    const onState = (state: any) => setIsPlaying(isTrack(state, uri) && !state.paused);
    const onBlocked = () => setError("Toque no play para começar");

    connect()
      .then(async (connected) => {
        if (!active) return;
        web.current = connected;
        connected.player.addListener("player_state_changed", onState);
        connected.player.addListener("autoplay_failed", onBlocked);
        await playOnDevice(uri, connected.deviceId);
      })
      .catch((e) => active && setError(message(e)));

    return () => {
      active = false;
      web.current?.player.removeListener("player_state_changed", onState);
      web.current?.player.removeListener("autoplay_failed", onBlocked);
      web.current?.player.pause();
    };
  }, [uri]);

  async function toggle() {
    if (!web.current) return;
    const { player, deviceId } = web.current;
    try {
      setError(null);
      await player.activateElement(); // libera o áudio após o clique
      const state = await player.getCurrentState();
      if (isTrack(state, uri)) await player.togglePlay();
      else await playOnDevice(uri, deviceId);
    } catch (e) {
      setError(message(e));
    }
  }

  return { isPlaying, toggle, error };
}