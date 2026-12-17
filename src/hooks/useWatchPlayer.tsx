import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

export function useWatchPlayer(){
    const { id, title, artists, cover } = useLocalSearchParams<{
    id: string;
    title?: string;
    artists?: string;
    cover?: string;
  }>();

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  function changeState(isPlaying: boolean) {
    if (isPlaying) setStarted(true);
    setPlaying(isPlaying);
  }

  function toggle() {
    setPlaying((p) => !p);
  }

  return { id, title, artists, cover, playing, started, changeState, toggle};
}