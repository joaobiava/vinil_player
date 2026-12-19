import { View, Text, useWindowDimensions, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Player from "./Player";
import { useWatchPlayer } from "../hooks/useWatchPlayer";
import { colors } from "@/styles/theme";
import Record from "./Record";

export function WatchScreen() {
  const { id, title, artists, cover, playing, started, changeState, toggle } = useWatchPlayer();

  const { width } = useWindowDimensions();
  const size = Math.min(width - 128 / 1.35, 200);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#121212" }}>
      <ScrollView
        contentContainerStyle={{ alignItems: "center", padding: 32, paddingBottom: 40 }}
      >
        <Record cover={cover} size={size} playing={playing} />

        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 24, textAlign: "center" }}>
          {title}
        </Text>
        <Text style={{ color: "#8a8a8a", marginTop: 4 }}>{artists}</Text>

        <Pressable
          onPress={toggle}
          style={({ pressed }) => ({
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: colors.destaque,
            alignItems: "center",
            justifyContent: "center",
            marginTop: 28,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Ionicons name={playing ? "pause" : "play"} size={34} color="#1a1a1a" />
        </Pressable>

        {!started && (
          <Text style={{ color: "#8a8a8a", marginTop: 16, textAlign: "center", paddingHorizontal: 24 }}>
            Na primeira vez, toque no play do vídeo abaixo
          </Text>
        )}

        <View style={{ width: "100%", maxWidth: 500, marginTop: 24, paddingHorizontal: 24 }}>
          <Player videoId={String(id)} tocando={playing} onMudarEstado={changeState} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}