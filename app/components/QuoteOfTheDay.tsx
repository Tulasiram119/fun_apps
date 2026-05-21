import { View, Text, Pressable, Share } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";
import { TagRow } from "./TagRow";
import type { Quote } from "./types";

type Props = { quote: Quote };

export function QuoteOfTheDay({ quote }: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  const handleShare = async () => {
    try {
      const text = quote.author
        ? `"${quote.quote}" — ${quote.author}`
        : `"${quote.quote}"`;
      await Share.share({ message: text });
    } catch {
      // fail-safe
    }
  };

  return (
    <View
      style={[
        {
          backgroundColor: colors.qotdBg,
          borderRadius: radius.xl,
          padding: spacing.xl,
          marginBottom: spacing.xl,
          overflow: "hidden",
        },
        shadows.lg,
      ]}
    >
      {/* Decorative large quote mark */}
      <Text
        style={{
          position: "absolute",
          top: -8,
          left: spacing.lg,
          fontSize: 120,
          color: colors.qotdFg,
          opacity: 0.12,
          fontWeight: typography.weights.extrabold,
          lineHeight: 120,
        }}
        aria-hidden
      >
        &quot;
      </Text>

      {/* Header row: label + share button */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: spacing.md,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Text style={{ fontSize: typography.sizes.sm }}>✨</Text>
          <Text
            style={{
              fontSize: typography.sizes.xs,
              fontWeight: typography.weights.semibold,
              color: colors.qotdFgMuted,
              letterSpacing: typography.letterSpacing.widest,
            }}
          >
            QUOTE OF THE DAY
          </Text>
        </View>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => ({
            padding: spacing.xs,
            borderRadius: radius.full,
            backgroundColor: pressed ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.06)",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Feather name="share-2" size={14} color={colors.qotdFgMuted} />
        </Pressable>
      </View>

      {/* Quote text */}
      <Text
        style={{
          fontSize: typography.sizes.lg,
          fontWeight: typography.weights.semibold,
          color: colors.qotdFg,
          lineHeight: typography.sizes.lg * 1.6,
          marginBottom: spacing.md,
        }}
      >
        &quot;{quote.quote}&quot;
      </Text>

      {/* Author */}
      {quote.author ? (
        <Text
          style={{
            fontSize: typography.sizes.sm,
            color: colors.qotdFgMuted,
            fontStyle: "italic",
            marginBottom: quote.tags ? spacing.sm : 0,
          }}
        >
          — {quote.author}
        </Text>
      ) : null}

      {/* Tags */}
      {quote.tags ? (
        <TagRow tags={quote.tags} inverted marginTop={spacing.xs} />
      ) : null}
    </View>
  );
}

export default QuoteOfTheDay;
