import { StyleSheet } from "react-native"
import { colors } from "../theme"

export const styles = StyleSheet.create({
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
    },
})