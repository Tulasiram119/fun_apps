import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";

const SAMPLE_QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Einstein" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
];

type Props = {
  onAdd?: () => void;
};

export function EmptyState({ onAdd }: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: spacing.xl,
      }}
    >
      {/* Icon container */}
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: radius.xxl,
          backgroundColor: colors.accentSurface,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.lg,
        }}
      >
        <Text style={{ fontSize: 40 }}>💬</Text>
      </View>

      <Text
        style={{
          fontSize: typography.sizes.xl,
          fontWeight: typography.weights.bold,
          color: colors.text,
          marginBottom: spacing.xs,
          letterSpacing: typography.letterSpacing.tight,
          textAlign: "center",
        }}
      >
        Your quote bank is empty
      </Text>

      <Text
        style={{
          fontSize: typography.sizes.sm,
          color: colors.textSecondary,
          textAlign: "center",
          lineHeight: typography.sizes.sm * 1.65,
          maxWidth: 280,
          marginBottom: spacing.xl,
        }}
      >
        Save your favourite quotes, wisdom, and inspiration here — tap them to share, filter by tag, and revisit them any time.
      </Text>

      {/* Sample quotes */}
      <View
        style={{
          width: "100%",
          marginBottom: spacing.xl,
          gap: spacing.sm,
        }}
      >
        {SAMPLE_QUOTES.map((q, i) => (
          <View
            key={i}
            style={[
              {
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                padding: spacing.md,
                borderWidth: 1,
                borderColor: colors.borderSubtle,
              },
              shadows.sm,
            ]}
          >
            <Text
              style={{
                fontSize: typography.sizes.xs,
                color: colors.text,
                fontStyle: "italic",
                lineHeight: typography.sizes.xs * 1.7,
                marginBottom: 4,
              }}
            >
              &quot;{q.text}&quot;
            </Text>
            <Text
              style={{
                fontSize: typography.sizes.xxs,
                color: colors.textTertiary,
                letterSpacing: typography.letterSpacing.wide,
              }}
            >
              — {q.author}
            </Text>
          </View>
        ))}
      </View>

      {/* CTA button */}
      {onAdd && (
        <Pressable
          onPress={onAdd}
          style={({ pressed }) => [
            {
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              backgroundColor: colors.fabBg,
              paddingVertical: spacing.md,
              paddingHorizontal: spacing.xl,
              borderRadius: radius.full,
              opacity: pressed ? 0.88 : 1,
            },
            shadows.md,
          ]}
        >
          <Feather name="plus" size={16} color={colors.fabFg} />
          <Text
            style={{
              color: colors.fabFg,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.bold,
              letterSpacing: typography.letterSpacing.wide,
            }}
          >
            Add Your First Quote
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export default EmptyState;
