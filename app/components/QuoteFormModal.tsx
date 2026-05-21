import { Modal, View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { useTheme } from "../../hooks/useTheme";

const MAX_QUOTE_LENGTH = 500;

type Props = {
  visible: boolean;
  isEditing: boolean;
  quote: string;
  author: string;
  tags: string;
  onChangeQuote: (v: string) => void;
  onChangeAuthor: (v: string) => void;
  onChangeTags: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function QuoteFormModal({
  visible,
  isEditing,
  quote,
  author,
  tags,
  onChangeQuote,
  onChangeAuthor,
  onChangeTags,
  onSave,
  onCancel,
}: Props) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  const charsLeft = MAX_QUOTE_LENGTH - quote.length;
  const isOverLimit = charsLeft < 0;
  const canSave = quote.trim().length > 0 && !isOverLimit;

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
              marginBottom: spacing.lg,
            }}
          >
            {isEditing ? "Edit Quote" : "New Quote"}
          </Text>

          {/* Quote text + char counter */}
          <TextInput
            style={[
              inputStyle,
              {
                minHeight: 110,
                textAlignVertical: "top",
                lineHeight: typography.sizes.sm * 1.6,
                marginBottom: spacing.xs,
                borderColor: isOverLimit ? colors.error : colors.border,
              },
            ]}
            placeholder="Enter your quote…"
            placeholderTextColor={colors.textTertiary}
            value={quote}
            onChangeText={onChangeQuote}
            multiline
            maxLength={MAX_QUOTE_LENGTH + 20} // allow a little over so user sees counter turn red
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              marginBottom: spacing.md,
            }}
          >
            <Text
              style={{
                fontSize: typography.sizes.xxs,
                color: isOverLimit ? colors.error : colors.textTertiary,
                fontWeight: isOverLimit ? typography.weights.bold : typography.weights.regular,
              }}
            >
              {charsLeft} / {MAX_QUOTE_LENGTH}
            </Text>
          </View>

          {/* Author */}
          <TextInput
            style={[inputStyle, { marginBottom: spacing.md }]}
            placeholder="Author (optional)"
            placeholderTextColor={colors.textTertiary}
            value={author}
            onChangeText={onChangeAuthor}
          />

          {/* Tags */}
          <TextInput
            style={[inputStyle, { marginBottom: spacing.xl }]}
            placeholder="Tags — comma separated (optional)"
            placeholderTextColor={colors.textTertiary}
            value={tags}
            onChangeText={onChangeTags}
            autoCapitalize="none"
          />

          {/* Action buttons */}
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
              onPress={onSave}
            >
              <Text
                style={{
                  color: colors.fabFg,
                  fontWeight: typography.weights.bold,
                  fontSize: typography.sizes.sm,
                  letterSpacing: typography.letterSpacing.wide,
                }}
              >
                {isEditing ? "Update Quote" : "Save Quote"}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default QuoteFormModal;
