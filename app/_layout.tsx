import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { Pressable, Text } from "react-native";
import { AppThemeProvider } from "../context/ThemeContext";
import { useTheme } from "../hooks/useTheme";

// Separated so it can safely call useTheme() inside AppThemeProvider
function RootLayoutContent() {
  const { colors, isDark, spacing, typography, radius, toggleTheme } =
    useTheme();

  // Keep the native OS background in sync with the theme to eliminate white navigation flash
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerShadowVisible: true,
          animation: "fade",
          animationDuration: 200,
          headerTitleStyle: {
            fontSize: typography.sizes.md,
            fontWeight: typography.weights.semibold,
          },
          headerRight: () => (
            <Pressable
              onPress={toggleTheme}
              style={({ pressed }) => ({
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
                borderRadius: radius.full,
                backgroundColor: pressed
                  ? colors.surfaceHighlight
                  : "transparent",
                marginRight: spacing.xs,
              })}
            >
              <Text
                style={{
                  fontSize: typography.sizes.md,
                  color: colors.text,
                }}
              >
                {isDark ? "☀️" : "🌙"}
              </Text>
            </Pressable>
          ),
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Fun Apps",
          }}
        />
      </Stack>
      <StatusBar style={isDark ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <RootLayoutContent />
    </AppThemeProvider>
  );
}
