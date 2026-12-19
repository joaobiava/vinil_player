import { useState } from "react";
import { router, Link, usePathname } from "expo-router";
import { Image } from "expo-image";
import {
  View,
  TextInput,
  FlatList,
  Text,
  Pressable,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons"

import { API } from "../services/ytmusic-api";

import { EmptyList } from "@/components/EmptyList";

import { colors } from "../styles/theme";
import { styles } from "../styles/index.style"

export default function SearchScreen() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [musics, setMusics] = useState<any[]>([])
  const [searched, setSeached] = useState(false)

  async function search() {
    const term = text.trim();
    if (!term) return;

    Keyboard.dismiss();
    setLoading(true);
    setError(null);

    try{
      const url = `${API}/search?q=${encodeURIComponent(term)}`;
      const response = await fetch(url);
      const data = await response.json();

      setMusics(data);
      setSeached(true);
    } catch(e) {
      console.error(e);
      setMusics([]);
      setError("Não foi possível buscar esta música. verifique o servidor");
    } finally{
      setLoading(false);
    }
  }

  async function clearSearch(){
    setText("");
    setMusics([]);
    setSeached(false);
    setError(null);
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Text style={styles.title}>VinilPlayer</Text>

      <View style={styles.inputWrapper}>
        <Ionicons name="search" size={20} color={colors.textoSuave}/>

        <TextInput
          style={styles.input}
          placeholder="Busque por uma música, artista ou álbum"
          placeholderTextColor={colors.textoSuave}
          value={text}
          onChangeText={setText}
          onSubmitEditing={search}
          returnKeyType="search"
        />
        <Pressable
          style={styles.clearButton}
          onPress={clearSearch}
        >
          <Ionicons name="close-circle-outline" size={20} color={colors.textoSuave}/>
        </Pressable>
        
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={musics}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyList loading={loading} error={error} searched={searched}/>}
        contentContainerStyle={{ flexGrow: 1 }}
        refreshing={loading}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({
              pathname: "/watch/[id]",
              params: {
                id: item.id,
                title: item.title,
                artists: item.artists,
                cover: item.cover,
              }}
              
            )}
            style={({pressed}) => [styles.musicCard, pressed && styles.cardPressesd]}
          >
            <Image style={styles.image}
              source={item.cover}
              contentFit="cover"
              transition={300}>
            </Image>
            <View>
              <Text style={ styles.musicTitle }>{item.title}</Text>
              <Text style={{ color: colors.textoSuave}}>{item.artists?.join(", ")} • {item.duration}</Text>
            </View>
          </Pressable>
        )}
      />

    </SafeAreaView>
  );
}