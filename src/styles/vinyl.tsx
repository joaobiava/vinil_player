import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    coverImage: {
        position: "absolute",
        left: 0,
        top: 0,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#1e1e1e",
        elevation: 14,
        shadowColor: "#000",
        shadowOpacity: 0.5,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
    },
    record: {
        position: "absolute",
        backgroundColor: "#0d0d0d",
        borderWidth: 2,
        borderColor: "#262626",
        justifyContent: "center",
        alignItems: "center"
    },
    ring: {
        position: "absolute",
        borderWidth: 1,
        borderColor: "#2a2a2a"
    },
});