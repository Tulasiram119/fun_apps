import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  deletePomodoro,
  getAllPomodoros,
  SavedPomodoro,
  savePomodoro,
} from "../../../db/timersDb";
import { useTheme } from "../../../hooks/useTheme";
import { SaveTimerModal } from "../../components/SaveTimerModal";
import {
  PresetItem,
  SavedPresetsSheet,
} from "../../components/SavedPresetsSheet";

export function Pomodoro() {
  const { colors, spacing, typography, radius, shadows } = useTheme();

  // ── Settings states (in minutes) ─────────────────────────────────────────
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);

  // ── Timer states ──────────────────────────────────────────────────────────
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [completedSessions, setCompletedSessions] = useState(0);

  // ── Modal / sheet states ──────────────────────────────────────────────────
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showPresetsSheet, setShowPresetsSheet] = useState(false);
  const [savedPresets, setSavedPresets] = useState<SavedPomodoro[]>([]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load presets from DB ──────────────────────────────────────────────────
  const loadPresets = useCallback(async () => {
    const rows = await getAllPomodoros();
    setSavedPresets(rows);
  }, []);

  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Update timeLeft when duration settings change (only if paused)
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
    }
  }, [focusDuration, breakDuration, mode]);

  // ── Haptics helper ────────────────────────────────────────────────────────
  const triggerHaptic = (type: "light" | "medium" | "success" | "warning") => {
    try {
      if (type === "light")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (type === "medium")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (type === "success")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === "warning")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      // Haptics fail-safe
    }
  };

  // ── Main countdown tick ───────────────────────────────────────────────────
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
            setIsRunning(false);
            if (mode === "focus") {
              triggerHaptic("success");
              setCompletedSessions((prev) => prev + 1);
              setMode("break");
              setTimeLeft(breakDuration * 60);
            } else {
              triggerHaptic("warning");
              setMode("focus");
              setTimeLeft(focusDuration * 60);
            }
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, focusDuration, breakDuration]);

  // ── Controls ──────────────────────────────────────────────────────────────
  const toggleTimer = () => {
    triggerHaptic("medium");
    setIsRunning(!isRunning);
  };
  const resetTimer = () => {
    triggerHaptic("medium");
    setIsRunning(false);
    setMode("focus");
    setTimeLeft(focusDuration * 60);
  };
  const skipSession = () => {
    triggerHaptic("medium");
    setIsRunning(false);
    if (mode === "focus") {
      setMode("break");
      setTimeLeft(breakDuration * 60);
    } else {
      setMode("focus");
      setTimeLeft(focusDuration * 60);
    }
  };

  // ── Duration adjusters ────────────────────────────────────────────────────
  const adjustDuration = (
    type: "focus" | "break",
    direction: "up" | "down",
  ) => {
    triggerHaptic("light");
    if (type === "focus") {
      setFocusDuration((prev) =>
        Math.max(5, Math.min(120, direction === "up" ? prev + 5 : prev - 5)),
      );
    } else {
      setBreakDuration((prev) =>
        Math.max(1, Math.min(45, direction === "up" ? prev + 1 : prev - 1)),
      );
    }
  };

  // ── Formatters ────────────────────────────────────────────────────────────
  const formatTimeLeft = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalSessionSeconds =
    (mode === "focus" ? focusDuration : breakDuration) * 60;
  const progressPercentage =
    ((totalSessionSeconds - timeLeft) / totalSessionSeconds) * 100;

  // ── Save / Load helpers ───────────────────────────────────────────────────
  const handleSave = async (name: string) => {
    await savePomodoro(name, focusDuration, breakDuration);
    await loadPresets();
    setShowSaveModal(false);
  };

  const handleLoad = (item: PresetItem) => {
    const preset = savedPresets.find((p) => p.id === item.id);
    if (!preset) return;
    setIsRunning(false);
    setFocusDuration(preset.focus_minutes);
    setBreakDuration(preset.break_minutes);
    setMode("focus");
    setTimeLeft(preset.focus_minutes * 60);
    setShowPresetsSheet(false);
    triggerHaptic("medium");
  };

  const handleDelete = (item: PresetItem) => {
    Alert.alert("Delete Preset", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deletePomodoro(item.id);
          await loadPresets();
        },
      },
    ]);
  };

  const presetsForSheet: PresetItem[] = savedPresets.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: `${p.focus_minutes} min focus · ${p.break_minutes} min break`,
  }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      {/* ── Session Card ─────────────────────────────────────────────────── */}
      <View
        style={[
          styles.card,
          shadows.md,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.xl,
            padding: spacing.xl,
            marginBottom: spacing.lg,
          },
        ]}
      >
        {/* Mode Pill */}
        <View
          style={[
            styles.modePill,
            {
              backgroundColor:
                mode === "focus" ? colors.accentSurface : colors.borderSubtle,
              borderRadius: radius.full,
              paddingVertical: spacing.xxs,
              paddingHorizontal: spacing.sm,
              marginBottom: spacing.md,
            },
          ]}
        >
          <Text
            style={{
              fontSize: typography.sizes.xs,
              fontWeight: typography.weights.bold,
              color: mode === "focus" ? colors.accent : colors.textSecondary,
              letterSpacing: typography.letterSpacing.wider,
            }}
          >
            {mode === "focus" ? "🍅 FOCUS SESSION" : "☕ BREAK TIME"}
          </Text>
        </View>

        {/* Timer display */}
        <Text
          style={[
            styles.timerText,
            {
              color: colors.text,
              fontSize: typography.sizes.display,
              fontWeight: typography.weights.extrabold,
              letterSpacing: typography.letterSpacing.tight,
              marginBottom: spacing.sm,
            },
          ]}
        >
          {formatTimeLeft()}
        </Text>

        {/* Progress bar */}
        <View
          style={[
            styles.progressBarTrack,
            {
              backgroundColor: colors.borderSubtle,
              borderRadius: radius.full,
              marginBottom: spacing.lg,
            },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercentage}%`,
                backgroundColor:
                  mode === "focus" ? colors.accent : colors.success,
                borderRadius: radius.full,
              },
            ]}
          />
        </View>

        {/* Playback Controls */}
        <View style={styles.playbackRow}>
          <Pressable
            onPress={resetTimer}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: pressed
                  ? colors.surfaceHighlight
                  : colors.surfaceRaised,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <Text style={{ fontSize: typography.sizes.md, color: colors.text }}>
              🔄
            </Text>
          </Pressable>

          <Pressable
            onPress={toggleTimer}
            style={({ pressed }) => [
              styles.playBtn,
              {
                backgroundColor: isRunning ? colors.error : colors.primary,
                borderRadius: radius.full,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text
              style={{
                color: isRunning ? "white" : colors.primaryForeground,
                fontSize: typography.sizes.sm,
                fontWeight: typography.weights.bold,
              }}
            >
              {isRunning ? "Pause" : "Start"}
            </Text>
          </Pressable>

          <Pressable
            onPress={skipSession}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: pressed
                  ? colors.surfaceHighlight
                  : colors.surfaceRaised,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <Text style={{ fontSize: typography.sizes.md, color: colors.text }}>
              ⏭️
            </Text>
          </Pressable>
        </View>

        {/* Completed sessions */}
        <View style={[styles.completedSessions, { marginTop: spacing.md }]}>
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: typography.sizes.xs,
              fontWeight: typography.weights.semibold,
            }}
          >
            Completed Today:{" "}
            {completedSessions === 0 ? (
              <Text style={{ color: colors.textTertiary }}>None yet</Text>
            ) : (
              Array.from({ length: Math.min(5, completedSessions) }).map(
                (_, i) => <Text key={i}>🍅 </Text>,
              )
            )}
            {completedSessions > 5 && ` (+${completedSessions - 5})`}
          </Text>
        </View>
      </View>

      {/* ── Session Settings ─────────────────────────────────────────────── */}
      <View
        style={[
          styles.adjustmentCard,
          shadows.sm,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.xl,
            padding: spacing.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <Text
          style={[
            styles.panelTitle,
            {
              color: colors.text,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.bold,
              letterSpacing: typography.letterSpacing.normal,
              marginBottom: spacing.md,
            },
          ]}
        >
          Session Settings (minutes)
        </Text>

        <View style={styles.settingsRow}>
          {/* Focus */}
          <View style={styles.settingCol}>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.semibold,
                marginBottom: spacing.xs,
              }}
            >
              Focus Duration
            </Text>
            <View style={styles.pickerControls}>
              <Pressable
                onPress={() => adjustDuration("focus", "down")}
                disabled={focusDuration <= 5}
                style={({ pressed }) => [
                  styles.pickerBtn,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.border,
                    borderRadius: radius.sm,
                    opacity: focusDuration <= 5 ? 0.4 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.pickerBtnText, { color: colors.text }]}>
                  -
                </Text>
              </Pressable>
              <Text
                style={[
                  styles.pickerVal,
                  {
                    color: colors.text,
                    fontSize: typography.sizes.sm,
                    fontWeight: typography.weights.bold,
                  },
                ]}
              >
                {focusDuration}m
              </Text>
              <Pressable
                onPress={() => adjustDuration("focus", "up")}
                disabled={focusDuration >= 120}
                style={({ pressed }) => [
                  styles.pickerBtn,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.border,
                    borderRadius: radius.sm,
                    opacity: focusDuration >= 120 ? 0.4 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.pickerBtnText, { color: colors.text }]}>
                  +
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Break */}
          <View style={styles.settingCol}>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.semibold,
                marginBottom: spacing.xs,
              }}
            >
              Break Duration
            </Text>
            <View style={styles.pickerControls}>
              <Pressable
                onPress={() => adjustDuration("break", "down")}
                disabled={breakDuration <= 1}
                style={({ pressed }) => [
                  styles.pickerBtn,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.border,
                    borderRadius: radius.sm,
                    opacity: breakDuration <= 1 ? 0.4 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.pickerBtnText, { color: colors.text }]}>
                  -
                </Text>
              </Pressable>
              <Text
                style={[
                  styles.pickerVal,
                  {
                    color: colors.text,
                    fontSize: typography.sizes.sm,
                    fontWeight: typography.weights.bold,
                  },
                ]}
              >
                {breakDuration}m
              </Text>
              <Pressable
                onPress={() => adjustDuration("break", "up")}
                disabled={breakDuration >= 45}
                style={({ pressed }) => [
                  styles.pickerBtn,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.border,
                    borderRadius: radius.sm,
                    opacity: breakDuration >= 45 ? 0.4 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.pickerBtnText, { color: colors.text }]}>
                  +
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* ── Save / Load Row ──────────────────────────────────────────────── */}
      <View style={[styles.presetRow, { gap: spacing.sm }]}>
        <Pressable
          onPress={() => setShowPresetsSheet(true)}
          style={({ pressed }) => [
            styles.presetBtn,
            {
              backgroundColor: pressed
                ? colors.surfaceHighlight
                : colors.surfaceRaised,
              borderColor: colors.border,
              borderRadius: radius.lg,
              flex: 1,
            },
          ]}
        >
          <Text style={{ fontSize: typography.sizes.xs, marginRight: 4 }}>
            📂
          </Text>
          <Text
            style={{
              color: colors.text,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.semibold,
            }}
          >
            Load Preset
          </Text>
          {savedPresets.length > 0 && (
            <View
              style={{
                backgroundColor: colors.accent,
                borderRadius: radius.full,
                minWidth: 18,
                height: 18,
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 6,
                paddingHorizontal: 4,
              }}
            >
              <Text style={{ color: "white", fontSize: 10, fontWeight: "700" }}>
                {savedPresets.length}
              </Text>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={() => setShowSaveModal(true)}
          style={({ pressed }) => [
            styles.presetBtn,
            {
              backgroundColor: pressed
                ? colors.accentSurface
                : colors.accentSurface,
              borderColor: colors.accent,
              borderRadius: radius.lg,
              flex: 1,
            },
          ]}
        >
          <Text style={{ fontSize: typography.sizes.xs, marginRight: 4 }}>
            💾
          </Text>
          <Text
            style={{
              color: colors.accent,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.semibold,
            }}
          >
            Save Preset
          </Text>
        </Pressable>
      </View>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <SaveTimerModal
        visible={showSaveModal}
        subtitle={`${focusDuration} min focus · ${breakDuration} min break`}
        onSave={handleSave}
        onCancel={() => setShowSaveModal(false)}
      />

      <SavedPresetsSheet
        visible={showPresetsSheet}
        title="Saved Pomodoro Presets"
        presets={presetsForSheet}
        onLoad={handleLoad}
        onDelete={handleDelete}
        onClose={() => setShowPresetsSheet(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  card: { width: "100%", alignItems: "center", borderWidth: 1 },
  modePill: { alignSelf: "center" },
  timerText: { fontFamily: "monospace", textAlign: "center" },
  progressBarTrack: { width: "100%", height: 8, overflow: "hidden" },
  progressBarFill: { height: "100%" },
  playbackRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    gap: 16,
  },
  playBtn: {
    height: 52,
    paddingHorizontal: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  completedSessions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  adjustmentCard: { width: "100%", borderWidth: 1 },
  panelTitle: { textAlign: "center" },
  settingsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 16,
  },
  settingCol: { flex: 1, alignItems: "center" },
  pickerControls: { flexDirection: "row", alignItems: "center", gap: 12 },
  pickerBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  pickerBtnText: { fontSize: 16, fontWeight: "700" },
  pickerVal: { minWidth: 32, textAlign: "center", fontFamily: "monospace" },
  presetRow: { flexDirection: "row", width: "100%" },
  presetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
});

export default Pomodoro;
