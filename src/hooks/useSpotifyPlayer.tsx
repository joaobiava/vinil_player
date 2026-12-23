import { useEffect, useState } from "react";
import { getPlayback, pause, play, resume } from "../services/spotify";

export function useSpotifyPlayer(uri: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, playing: boolean) {
    try {
      setError(null);
      await action();
      setIsPlaying(playing);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro no player");
    }
  }

  useEffect(() => {
    run(() => play(uri), true);
    // acompanha pausas feitas direto no app do Spotify
    const timer = setInterval(async () => {
      try {
        const state = await getPlayback();
        setIsPlaying(Boolean(state?.is_playing && state.item?.uri === uri));
      } catch {}
    }, 4000);
    return () => clearInterval(timer);
  }, [uri]);

  const toggle = () =>
    isPlaying
      ? run(pause, false)
      : run(async () => {
          const state = await getPlayback();
          // só retoma se a faixa desta tela ainda for a atual
          if (state?.item?.uri === uri) await resume();
          else await play(uri);
        }, true);

  return { isPlaying, toggle, error };
}