import { useEffect, useRef } from "react";
import { View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

type Props = {
  videoId: string;
  tocando: boolean;
  onMudarEstado?: (tocando: boolean) => void;
};

export default function Player({ videoId, tocando, onMudarEstado }: Props) {
  // só aceita "paused" depois de o vídeo ter tocado de verdade
  const jaTocou = useRef(false);

  // música nova: recomeça do zero
  useEffect(() => {
    jaTocou.current = false;
  }, [videoId]);

  return (
    <View style={{ width: "100%" }}>
      <YoutubePlayer
        height={220}
        videoId={videoId}
        play={tocando}
        forceAndroidAutoplay
        onReady={() => console.log("Player pronto")}
        onError={(e: string) => console.log("Erro do player:", e)}
        onChangeState={(estado: string) => {
          console.log("Estado:", estado);

          if (estado === "playing") {
            jaTocou.current = true;
            onMudarEstado?.(true);
          } else if (estado === "paused" && jaTocou.current) {
            onMudarEstado?.(false);
          } else if (estado === "ended") {
            jaTocou.current = false;
            onMudarEstado?.(false);
          }
        }}
        webViewProps={{
          androidLayerType: "hardware",
          mediaPlaybackRequiresUserAction: false,
          allowsInlineMediaPlayback: true,
        }}
      />
    </View>
  );
}