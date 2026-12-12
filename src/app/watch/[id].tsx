import { View, Text, useWindowDimensions, Pressable, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Vinil from "../../components/Vinil";
import { useState } from "react";
import { colors } from "@/styles/theme";
import { opacity } from "react-native-reanimated/lib/typescript/Colors";
import { Platform } from "expo";

export default function Watch() {
  const { title, artists, cover } = useLocalSearchParams<{
    id: string;
    title?: string;
    artists?: string;
    cover?: string;
  }>();

  const { width } = useWindowDimensions();
  const size = Math.min(width - 48, 320)

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  function changeState(isPlaying: Boolean){
    if(isPlaying) setStarted(true);
    setPlaying(isPlaying);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#121212" }}>
      <View style={{ alignItems: "center", paddingTop: 32, paddingBottom: 40 }}>

        <Vinil cover={cover} size={size}/>

        <Text style= {{ color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 24 }}>
          {title}
        </Text>
        <Text style={{ color: "#fff", marginTop: 4 }}>{artists}</Text>

        <Pressable
          onPress={() => setPlaying((p) =>!p)}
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

          <Ionicons name={playing ? "pause" : "play"} size={34} color="#1a1a1a"/>

        </Pressable>

        {Platform.OS !== "web" && !started && (
          <Text style={{ color: "#8a8a8a", marginTop: 16, textAlign: "center", paddingHorizontal: 24}}>
            Na primeira vez, toqque no play do vídeo abaixo
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}