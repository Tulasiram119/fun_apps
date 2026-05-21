import { View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { TagPill } from "./TagPill";

type Props = {
  tags: string;
  /** Use the inverted pill style (for QOTD dark hero). */
  inverted?: boolean;
  marginTop?: number;
};

/**
 * Renders a row of `<TagPill>` elements from a comma-separated tags string.
 * Handles the split / trim / key logic in one place.
 */
export function TagRow({ tags, inverted = false, marginTop }: Props) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.xs,
        marginTop: marginTop ?? spacing.xs,
      }}
    >
      {tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .map((tag, i) => (
          <TagPill key={i} label={tag} inverted={inverted} />
        ))}
    </View>
  );
}

export default TagRow;
