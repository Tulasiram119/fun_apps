import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";

export interface PresetItem {
  id: number;
  name: string;
  subtitle: string; // e.g. "25 min focus · 5 min break" or "10:00"
}

interface Props {
  visible: boolean;
  title: string;
  presets: PresetItem[];
  onLoad: (item: PresetItem) => void;
  onDelete: (item: PresetItem) => void;
  onClose: () => void;
}

/**
 * Generic bottom-sheet that lists saved presets.
 * Used by Pomodoro, Timer, and Stopwatch screens.
 */
export function SavedPresetsSheet({
  visible,
  title,
  presets,
  onLoad,
  onDelete,
  onClose,
}: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.backdrop }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </View>

      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xxl,
            borderTopRightRadius: radius.xxl,
          },
          shadows.lg,
        ]}
      >
        {/* Drag handle */}
        <View
          style={{
            width: 36,
            height: 4,
            borderRadius: radius.full,
            backgroundColor: colors.border,
            alignSelf: "center",
            marginBottom: spacing.lg,
          }}
        />

        <Text
          style={{
            fontSize: typography.sizes.lg,
            fontWeight: typography.weights.bold,
            color: colors.text,
            letterSpacing: typography.letterSpacing.tight,
            marginBottom: spacing.md,
            paddingHorizontal: spacing.xl,
          }}
        >
          {title}
        </Text>

        {presets.length === 0 ? (
          <View style={[styles.empty, { paddingVertical: spacing.xxl }]}>
            <Text
              style={{
                fontSize: typography.sizes.sm,
                color: colors.textTertiary,
                textAlign: "center",
              }}
            >
              No saved presets yet.{"\n"}Save your current settings to get
              started.
            </Text>
          </View>
        ) : (
          <FlatList
            data={presets}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl }}
            style={{ maxHeight: 360 }}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.row,
                  {
                    borderBottomColor: colors.borderSubtle,
                    paddingVertical: spacing.sm,
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: typography.sizes.sm,
                      fontWeight: typography.weights.semibold,
                      color: colors.text,
                    }}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      color: colors.textSecondary,
                    }}
                  >
                    {item.subtitle}
                  </Text>
                </View>

                {/* Load button */}
                <Pressable
                  onPress={() => onLoad(item)}
                  style={({ pressed }) => ({
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.xs,
                    borderRadius: radius.full,
                    backgroundColor: pressed
                      ? colors.accentSurface
                      : colors.surfaceRaised,
                    borderWidth: 1,
                    borderColor: colors.border,
                    marginRight: spacing.sm,
                  })}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: colors.accent,
                    }}
                  >
                    Load
                  </Text>
                </Pressable>

                {/* Delete button */}
                <Pressable
                  onPress={() => onDelete(item)}
                  style={({ pressed }) => ({
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.xs,
                    borderRadius: radius.full,
                    backgroundColor: pressed
                      ? "rgba(239,68,68,0.12)"
                      : "transparent",
                    borderWidth: 1,
                    borderColor: colors.borderSubtle,
                  })}
                >
                  <Text
                    style={{
                      fontSize: typography.sizes.xs,
                      fontWeight: typography.weights.semibold,
                      color: colors.error,
                    }}
                  >
                    Delete
                  </Text>
                </Pressable>
              </View>
            )}
          />
        )}

        {/* Close button */}
        <View style={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xl }}>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => ({
              paddingVertical: spacing.md,
              borderRadius: radius.full,
              alignItems: "center",
              backgroundColor: colors.surfaceHighlight,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text
              style={{
                color: colors.textSecondary,
                fontWeight: typography.weights.semibold,
                fontSize: typography.sizes.sm,
              }}
            >
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: 16,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  empty: {
    alignItems: "center",
    paddingHorizontal: 40,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
  },
});

export default SavedPresetsSheet;
