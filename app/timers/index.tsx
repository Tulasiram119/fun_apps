import * as Haptics from "expo-haptics";
import { Stack } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { Pomodoro } from "./components/Pomodoro";
import { Stopwatch } from "./components/Stopwatch";
import { Timer } from "./components/Timer";

type TabId = "stopwatch" | "pomodoro" | "timer";

const TABS = [
  { id: "stopwatch" as TabId, label: "Stopwatch", emoji: "⏱️" },
  { id: "pomodoro" as TabId, label: "Pomodoro", emoji: "🍅" },
  { id: "timer" as TabId, label: "Timer", emoji: "⌛" },
] as const;

export default function TimersScreen() {
  const { colors, spacing, typography, radius, shadows, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>("stopwatch");

  const handleTabChange = (tabId: TabId) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics fail-safe
    }
    setActiveTab(tabId);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "stopwatch":
        return <Stopwatch />;
      case "pomodoro":
        return <Pomodoro />;
      case "timer":
        return <Timer />;
      default:
        return <Stopwatch />;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: "Intervals & Timers",
          headerTitleAlign: "center",
        }}
      />

      {/* Modern Segmented Tab Switcher */}
      <View style={{ paddingHorizontal: spacing.md, paddingTop: spacing.md }}>
        <View
          style={[
            styles.tabBar,
            shadows.sm,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: 4,
            },
          ]}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => handleTabChange(tab.id)}
                style={({ pressed }) => [
                  styles.tabItem,
                  {
                    backgroundColor: isActive ? colors.primary : "transparent",
                    borderRadius: radius.lg,
                    opacity: pressed && !isActive ? 0.7 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabEmoji,
                    {
                      fontSize: typography.sizes.sm,
                      marginRight: 4,
                    },
                  ]}
                >
                  {tab.emoji}
                </Text>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: isActive
                        ? colors.primaryForeground
                        : colors.textSecondary,
                      fontSize: typography.sizes.xs,
                      fontWeight: isActive
                        ? typography.weights.bold
                        : typography.weights.semibold,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Main Feature Content Body */}
      <View style={[styles.content, { padding: spacing.md }]}>
        {renderActiveTab()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    width: "100%",
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  tabEmoji: {
    textAlign: "center",
  },
  tabLabel: {
    textAlign: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
});
