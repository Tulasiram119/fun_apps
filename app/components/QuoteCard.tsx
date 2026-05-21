import { View, Text, Pressable, Alert, Share } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";
import { TagRow } from "./TagRow";
import type { Quote } from "./types";
import { formatRelativeDate } from "./types";
import { useState } from "react";

type Props = {
  item: Quote;
  isQotd: boolean;
  onEdit: (quote: Quote) => void;
  onDelete: (id: number) => void;
};

export function QuoteCard({ item, isQotd, onEdit, onDelete }: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleLongPress = async () => {
    try {
      const text = item.author
        ? `"${item.quote}" — ${item.author}`
        : `"${item.quote}"`;
      await Share.share({ message: text });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fail-safe
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Quote",
      "Are you sure you want to remove this quote?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(item.id),
        },
      ]
    );
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={400}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.lg,
          marginBottom: spacing.sm,
          borderWidth: 1,
          borderColor: isQotd ? colors.qotdCardBorder : colors.border,
          opacity: pressed ? 0.96 : 1,
        },
        shadows.sm,
      ]}
    >
      {/* QOTD indicator strip */}
      {isQotd && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            marginBottom: spacing.sm,
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: radius.full,
              backgroundColor: colors.qotdCardBorder,
            }}
          />
          <Text
            style={{
              fontSize: typography.sizes.xxs,
              fontWeight: typography.weights.bold,
              color: colors.qotdCardBorder,
              letterSpacing: typography.letterSpacing.widest,
            }}
          >
            TODAY&apos;S QUOTE
          </Text>
        </View>
      )}

      {/* Decorative quote mark */}
      <Text
        style={{
          fontSize: 48,
          lineHeight: 40,
          color: colors.quoteMark,
          fontWeight: typography.weights.extrabold,
          marginBottom: spacing.xs,
          opacity: 0.25,
        }}
        aria-hidden
      >
        &quot;
      </Text>

      {/* Quote text + action buttons */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: spacing.md,
        }}
      >
        <Text
          style={{
            flex: 1,
            fontSize: typography.sizes.sm,
            color: colors.text,
            lineHeight: typography.sizes.sm * 1.7,
            fontStyle: "italic",
          }}
        >
          {item.quote}
        </Text>

        {/* Action buttons */}
        <View style={{ flexDirection: "row", gap: spacing.xs, marginTop: spacing.xxs }}>
          <Pressable
            onPress={() => onEdit(item)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.5 : 1,
              padding: spacing.xs,
              backgroundColor: colors.editBg,
              borderRadius: radius.sm,
            })}
          >
            <Feather name="edit-2" size={14} color={colors.editFg} />
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => ({
              opacity: pressed ? 0.5 : 1,
              padding: spacing.xs,
              backgroundColor: colors.deleteBg,
              borderRadius: radius.sm,
            })}
          >
            <Feather name="trash-2" size={14} color={colors.deleteFg} />
          </Pressable>
        </View>
      </View>

      {/* Author */}
      {item.author ? (
        <Text
          style={{
            fontSize: typography.sizes.xs,
            color: colors.textSecondary,
            marginTop: spacing.sm,
            fontWeight: typography.weights.medium,
            letterSpacing: typography.letterSpacing.wide,
          }}
        >
          — {item.author}
        </Text>
      ) : null}

      {/* Tags */}
      {item.tags ? <TagRow tags={item.tags} marginTop={spacing.sm} /> : null}

      {/* Footer: date + copy feedback */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: spacing.sm,
        }}
      >
        <Text
          style={{
            fontSize: typography.sizes.xxs,
            color: colors.textTertiary,
            letterSpacing: typography.letterSpacing.wide,
          }}
        >
          {formatRelativeDate(item.created_at)}
          {item.updated_at &&
          item.updated_at !== item.created_at &&
          item.updated_at > (item.created_at ?? 0)
            ? " · edited"
            : ""}
        </Text>

        {copied && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              backgroundColor: colors.accentSurface,
              paddingHorizontal: spacing.sm,
              paddingVertical: 2,
              borderRadius: radius.full,
            }}
          >
            <Feather name="check" size={10} color={colors.accent} />
            <Text
              style={{
                fontSize: typography.sizes.xxs,
                color: colors.accent,
                fontWeight: typography.weights.semibold,
              }}
            >
              Copied
            </Text>
          </View>
        )}

        {!copied && (
          <Text
            style={{
              fontSize: typography.sizes.xxs,
              color: colors.textTertiary,
              letterSpacing: typography.letterSpacing.normal,
            }}
          >
            {item.quote.length} chars
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export default QuoteCard;
