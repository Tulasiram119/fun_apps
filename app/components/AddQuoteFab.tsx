import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";

type Props = { onPress: () => void };

export function AddQuoteFab({ onPress }: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  return (
    <View
      style={{
        position: "absolute",
        bottom: spacing.xl,
        left: spacing.lg,
        right: spacing.lg,
      }}
    >
      <Pressable
        style={({ pressed }) => [
          {
            backgroundColor: colors.fabBg,
            paddingVertical: spacing.md,
            borderRadius: radius.full,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: spacing.sm,
            opacity: pressed ? 0.88 : 1,
          },
          shadows.lg,
        ]}
        onPress={onPress}
      >
        <Feather name="plus" size={18} color={colors.fabFg} />
        <Text
          style={{
            color: colors.fabFg,
            fontSize: typography.sizes.sm,
            fontWeight: typography.weights.bold,
            letterSpacing: typography.letterSpacing.wide,
          }}
        >
          Add Quote
        </Text>
      </Pressable>
    </View>
  );
}

export default AddQuoteFab;
