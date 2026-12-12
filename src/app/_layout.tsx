import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../styles/theme";

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.fundo },
        }}
      />
    </>
  );
}