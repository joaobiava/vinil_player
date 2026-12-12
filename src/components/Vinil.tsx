import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";

type Props = {
  cover?: string;
  size: number; // lado da capa, em pixels
};

export default function Vinil({ cover, size }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.coverImage, { width: size, height: size }]}>
        {cover ? (
          <Image
            source={cover}
            style={{ width: size, height: size }}
            contentFit="cover"
            transition={300}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    coverImage: {
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#1e1e1e",
        shadowOpacity: 0.5,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        alignContent: "center",
        alignSelf: "center",
        alignItems: "center",
        textAlign: "center",
        justifyContent: "center"
    },
});