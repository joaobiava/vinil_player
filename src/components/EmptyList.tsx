import { colors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View, Text } from "react-native";
import { styles } from "@/styles/index.style";

type Props = {
    loading: boolean;
    error: string | null;
    searched: boolean;
}

export function EmptyList({ loading, error, searched}: Props){
    if (loading) return null;

    let icon: keyof typeof Ionicons.glyphMap = "musical-note"
    let message = "Busque uma Música para começar"

    if (error){
        icon = "cloud-offline";
        message = error;
    } else if(searched){
        icon = "search"
        message = "Nenhuma música encontrada!"
    }

    return (
        <View style = {styles.empty}>
            <Ionicons name={icon} size={72} color={colors.textoSuave}/>
            <Text style = {styles.text}>{message}</Text>
        </View>
    )
}