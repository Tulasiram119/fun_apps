import { View, Text } from "react-native";
import { useTheme } from "../../hooks/useTheme";

type Props = {
  label: string;
  /** Pass `true` for the inverted amber variant used inside the QOTD hero. */
  inverted?: boolean;
};

export function TagPill({ label, inverted = false }: Props) {
  const { colors, typography, radius, spacing } = useTheme();

  if (inverted) {
    return (
      <View
        style={{
          backgroundColor: colors.qotdTagBg,
          borderRadius: radius.full,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xxs,
        }}
      >
        <Text
          style={{
            color: colors.qotdTagFg,
            fontSize: typography.sizes.xxs,
            fontWeight: typography.weights.semibold,
            letterSpacing: typography.letterSpacing.wider,
          }}
        >
          #{label.trim().toUpperCase()}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: colors.accentSurface,
        borderRadius: radius.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
      }}
    >
      <Text
        style={{
          color: colors.accent,
          fontSize: typography.sizes.xxs,
          fontWeight: typography.weights.semibold,
          letterSpacing: typography.letterSpacing.wider,
        }}
      >
        #{label.trim().toUpperCase()}
      </Text>
    </View>
  );
}

export default TagPill;
