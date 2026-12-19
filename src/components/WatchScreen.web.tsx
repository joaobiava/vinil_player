import { Pressable, useWindowDimensions, ScrollView, Text, View } from "react-native";
import { colors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import Player from "./Player";
import { useWatchPlayer } from "@/hooks/useWatchPlayer";
import Record from "./Record";

export function WatchScreen(){
    const { id, title, artists, cover, playing, started, changeState, toggle } = useWatchPlayer();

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
            gap: wide ? size/2 : 24,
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

            <View style={{ width: "100%", marginTop: 24 }}>
              <Player videoId={String(id)} tocando={playing} onMudarEstado={changeState} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}