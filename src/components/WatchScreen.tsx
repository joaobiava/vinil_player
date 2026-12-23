import { colors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSpotifyPlayer } from "../hooks/useSpotifyPlayer";
import Record from "./Vinyl";

export function WatchScreen() {
  const { uri, title, artists, cover } = useLocalSearchParams<{
    uri: string;
    title: string;
    artists: string;
    cover: string;
  }>();
  const { isPlaying, toggle, error } = useSpotifyPlayer(uri);

  const { width } = useWindowDimensions();
  const wide = width >= 768; // computador ou tablet deitado
  const size = wide ? 320 : Math.min(width - 128 / 1.35, 200);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#121212" }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          flexDirection: wide ? "row" : "column",
          alignItems: "center",
          justifyContent: wide ? "center" : "flex-start",
          gap: wide ? 64 : 0,
          padding: 32,
          paddingBottom: 40,
        }}
      >
        <Record cover={cover} size={size} playing={isPlaying} />

        <View style={{ alignItems: "center", maxWidth: 420 }}>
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
          <Ionicons name={isPlaying ? "pause" : "play"} size={34} color="#1a1a1a" />
        </Pressable>

        {error && (
          <Text style={{ color: "#8a8a8a", marginTop: 16, textAlign: "center", paddingHorizontal: 24 }}>
            {error}
          </Text>
        )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}