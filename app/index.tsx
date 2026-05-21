import { useCallback, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../hooks/useTheme";

// ── App catalogue ──────────────────────────────────────────────────────────
const APPS = [
  {
    id: "quotes",
    label: "Quotes Bank",
    emoji: "💬",
    description: "Curated quotes to spark your thinking",
    tag: "Inspiration",
  },
  {
    id: "timers",
    label: "Timers",
    emoji: "⏱️",
    description: "Beautiful intervals for focus and productivity",
    tag: "Focus",
  },
  // Add more apps here when you create them
] as const;

// ── AppCard ────────────────────────────────────────────────────────────────
function AppCard({
  app,
  colors,
  spacing,
  typography,
  radius,
  shadows,
  isDark,
}: {
  app: (typeof APPS)[number];
  colors: ReturnType<typeof useTheme>["colors"];
  spacing: ReturnType<typeof useTheme>["spacing"];
  typography: ReturnType<typeof useTheme>["typography"];
  radius: ReturnType<typeof useTheme>["radius"];
  shadows: ReturnType<typeof useTheme>["shadows"];
  isDark: boolean;
}) {
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = useCallback(() => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scale]);

  const onPress = useCallback(() => {
    router.push(`/${app.id}` as any);
  }, [router, app.id]);

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
      <Animated.View
        style={[
          styles.card,
          shadows.md,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.xl,
            transform: [{ scale }],
          },
        ]}
      >
        {/* Emoji icon badge */}
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: colors.accentSurface,
              borderRadius: radius.lg,
            },
          ]}
        >
          <Text style={styles.iconEmoji}>{app.emoji}</Text>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <Text
              style={{
                color: colors.text,
                fontSize: typography.sizes.md,
                fontWeight: typography.weights.semibold,
                letterSpacing: typography.letterSpacing.tight,
              }}
            >
              {app.label}
            </Text>

            {/* Tag pill */}
            <View
              style={[
                styles.tag,
                {
                  backgroundColor: colors.accentSurface,
                  borderRadius: radius.full,
                },
              ]}
            >
              <Text
                style={{
                  color: colors.accent,
                  fontSize: typography.sizes.xxs,
                  fontWeight: typography.weights.semibold,
                  letterSpacing: typography.letterSpacing.wider,
                }}
              >
                {app.tag.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text
            style={{
              color: colors.textSecondary,
              fontSize: typography.sizes.sm,
              marginTop: spacing.xs,
              lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
            }}
          >
            {app.description}
          </Text>
        </View>

        {/* Chevron */}
        <Text
          style={{
            color: colors.textTertiary,
            fontSize: typography.sizes.lg,
            paddingLeft: spacing.sm,
          }}
        >
          ›
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// ── Index screen ───────────────────────────────────────────────────────────
export default function Index() {
  const { colors, typography, spacing, radius, shadows, isDark } = useTheme();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero section */}
      <View style={[styles.hero, { marginBottom: spacing.xl }]}>
        <Text
          style={{
            fontSize: typography.sizes.xxl,
            fontWeight: typography.weights.extrabold,
            color: colors.text,
            letterSpacing: typography.letterSpacing.tight,
            lineHeight: typography.sizes.xxl * typography.lineHeights.tight,
          }}
        >
          Your Apps
        </Text>
        <Text
          style={{
            fontSize: typography.sizes.sm,
            color: colors.textSecondary,
            marginTop: spacing.xs,
            lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
          }}
        >
          {APPS.length} {APPS.length === 1 ? "app" : "apps"} ready to explore
        </Text>
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          {
            backgroundColor: colors.borderSubtle,
            marginBottom: spacing.lg,
          },
        ]}
      />

      {/* App list */}
      <View style={styles.list}>
        {APPS.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            colors={colors}
            spacing={spacing}
            typography={typography}
            radius={radius}
            shadows={shadows}
            isDark={isDark}
          />
        ))}
      </View>

      {/* Footer note */}
      <Text
        style={{
          textAlign: "center",
          color: colors.textTertiary,
          fontSize: typography.sizes.xs,
          marginTop: spacing.xxl,
          letterSpacing: typography.letterSpacing.wide,
        }}
      >
        MORE COMING SOON
      </Text>
    </ScrollView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  hero: {
    paddingTop: 8,
  },
  divider: {
    height: 1,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
  },
  iconBadge: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  iconEmoji: {
    fontSize: 22,
  },
  cardBody: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
});
