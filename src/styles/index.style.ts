import { StyleSheet } from "react-native"
import { colors, size } from "./theme"

export const styles = StyleSheet.create({
    title: {
        textAlign: "center",
        color: colors.destaque,
        fontSize: 38,
        fontWeight: "600",

    },
    input: {
        fontSize: size.normalText,
        flex: 1,
        color: colors.textoSuave,
    },
    error: {
        color: "red"
    },
    musicCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.textoSuave,
        marginTop: 10,
    },
    cardPressesd: {
        opacity: 0.85,
        transform: [{ scale: 0.99 }],
    },
    inputWrapper: {
        flexDirection: "row",
        alignSelf: "center",
        alignItems: "center",
        borderRadius: 12,
        borderStyle: "solid",
        borderWidth: 1,
        borderColor: colors.textoSuave,
        width: "100%",
    },
    clearButton: {
        marginLeft: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    capa: {
        width: 60,
        height: 60,
        borderRadius: 8,
    },
    musicTitle: {
        color: colors.texto,
        fontSize: 18,
        fontWeight: "600",
    },
    image: {
        width: 60,
        height: 60,
        marginRight: 12,
    },
    empty: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    text: {
        color: colors.textoSuave,
        fontSize: 15,
        textAlign: "center",
    },
})