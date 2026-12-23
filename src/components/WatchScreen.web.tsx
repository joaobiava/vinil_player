import { colors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSpotifyPlayer } from "@/hooks/useSpotifyPlayer";
import Record from "./Vinyl";

export function WatchScreen() {
  const { uri, title, artists, cover } = useLocalSearchParams<{
    uri: string;
    title: string;
    artists: string;
    cover: string;
  }>();
  const { isPlaying: playing, toggle, error } = useSpotifyPlayer(uri);

  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const size = wide ? Math.min(width * 0.35, 420) : Math.min(width - 48, 320);

  return (
    <View style={{ flex: 1, backgroundColor: "#121212" }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 32 }}
      >

        <View
          style={{
            flexDirection: wide ? "row" : "column",
            alignItems: "center",
            gap: wide ? size / 2 : 24,
            maxWidth: 1100,
            width: "100%",
            justifyContent: "center",
          }}
        >
          <Record cover={cover} size={size} playing={playing} />

          <View style={{ alignItems: wide ? "flex-start" : "center", flex: wide ? 1 : undefined, maxWidth: 480, width: "100%" }}>
            <Text style={{ color: "#fff", fontSize: wide ? 36 : 24, fontWeight: "800", textAlign: wide ? "left" : "center" }}>
              {title}
            </Text>
            <Text style={{ color: "#8a8a8a", fontSize: 18, marginTop: 6 }}>{artists}</Text>

            <Pressable
              onPress={toggle}
              style={(state: any) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                marginTop: 28,
                paddingVertical: 14,
                paddingHorizontal: 28,
                borderRadius: 999,
                backgroundColor: colors.destaque,
                opacity: state.hovered ? 0.85 : 1,
                cursor: "pointer",
              })}
            >
              <Ionicons name={playing ? "pause" : "play"} size={26} color="#1a1a1a" />
            </Pressable>

            {error && <Text style={{ color: "#8a8a8a", marginTop: 16 }}>{error}</Text>}

          </View>
        </View>
      </ScrollView>
    </View>
  );
}