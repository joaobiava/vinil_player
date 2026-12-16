import { useState } from "react";
import { View, Text, useWindowDimensions, Pressable, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Vinil from "../../components/Vinil";
import Player from "../..//components/Player"
import { colors } from "@/styles/theme";

export default function Watch() {
  const { id, title, artists, cover } = useLocalSearchParams<{
    id: string;
    title?: string;
    artists?: string;
    cover?: string;
  }>();


  const { width } = useWindowDimensions();
  const size = Math.min(width - 48, 320)

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  function changeState(isPlaying: Boolean) {
    if (isPlaying) setStarted(true);
    setPlaying(isPlaying);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#121212" }}>
      <ScrollView contentContainerStyle={{ alignItems: "center", padding: 32, paddingBottom: 40 }}>
        <Vinil cover={cover} size={size}/>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 24, textAlign: "center" }}>
          {title}
        </Text>
        <Text style={{ color: "#8a8a8a", marginTop: 4}}>{artists}</Text>

        <Pressable
          onPress={() => setPlaying((p) => !p)}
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

          <Ionicons name={playing ? "pause" : "play"} size={34} color={"#1a1a1a"}/>
        </Pressable>

        {Platform.OS !== "web" && !started && (
          <Text style={{ color: "#8a8a8a", marginTop: 16, textAlign: "center", paddingHorizontal: 24}}>
            Na primeiza vez toque no play do vídeo abaixo
          </Text>
        )}

        <View style={{ width: "100%", maxWidth: 500, marginTop: 24, paddingHorizontal: 24 }}>
          <Player
            videoId={String(id)}
            tocando={playing}
            onMudarEstado={changeState}
          />
        </View> 
      </ScrollView>
      
    </SafeAreaView>
  );
}