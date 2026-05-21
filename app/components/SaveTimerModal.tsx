import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";

interface Props {
  visible: boolean;
  /** Short description shown beneath the title, e.g. "25 min focus · 5 min break" */
  subtitle?: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

/**
 * Generic "name this preset" bottom-sheet modal.
 * Used by Pomodoro, Timer and Stopwatch to persist a named preset to SQLite.
 */
export function SaveTimerModal({ visible, subtitle, onSave, onCancel }: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();
  const [name, setName] = useState("");

  // Reset field every time the modal opens
  useEffect(() => {
    if (visible) setName("");
  }, [visible]);

  const canSave = name.trim().length > 0;

  const inputStyle = {
    backgroundColor: colors.surfaceRaised,
    color: colors.text,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: typography.sizes.sm,
  } as const;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, justifyContent: "flex-end" }}
      >
        <View style={{ flex: 1, backgroundColor: colors.backdrop }} />
        <View
          style={[
            {
              backgroundColor: colors.background,
              padding: spacing.xl,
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
              marginBottom: subtitle ? spacing.xs : spacing.lg,
            }}
          >
            Save Preset
          </Text>

          {subtitle ? (
            <Text
              style={{
                fontSize: typography.sizes.xs,
                color: colors.textSecondary,
                marginBottom: spacing.lg,
                letterSpacing: typography.letterSpacing.wide,
              }}
            >
              {subtitle}
            </Text>
          ) : null}

          <TextInput
            style={[inputStyle, { marginBottom: spacing.xl }]}
            placeholder="Give this preset a name…"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
            autoFocus
            maxLength={40}
            returnKeyType="done"
            onSubmitEditing={() => canSave && onSave(name)}
          />

          <View style={{ flexDirection: "row", gap: spacing.md }}>
            <Pressable
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: spacing.md,
                borderRadius: radius.full,
                alignItems: "center",
                backgroundColor: colors.surfaceHighlight,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              })}
              onPress={onCancel}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontWeight: typography.weights.semibold,
                  fontSize: typography.sizes.sm,
                }}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              disabled={!canSave}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: spacing.md,
                borderRadius: radius.full,
                alignItems: "center",
                backgroundColor: colors.fabBg,
                opacity: !canSave ? 0.4 : pressed ? 0.88 : 1,
              })}
              onPress={() => onSave(name)}
            >
              <Text
                style={{
                  color: colors.fabFg,
                  fontWeight: typography.weights.bold,
                  fontSize: typography.sizes.sm,
                  letterSpacing: typography.letterSpacing.wide,
                }}
              >
                Save
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default SaveTimerModal;
