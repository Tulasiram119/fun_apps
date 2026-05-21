import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  deleteTimer,
  getAllTimers,
  SavedTimer,
  saveTimer,
} from "../../../db/timersDb";
import { useTheme } from "../../../hooks/useTheme";
import { SaveTimerModal } from "../../components/SaveTimerModal";
import {
  PresetItem,
  SavedPresetsSheet,
} from "../../components/SavedPresetsSheet";

const BUILTIN_PRESETS = [
  { label: "1 Min", seconds: 60 },
  { label: "5 Min", seconds: 300 },
  { label: "10 Min", seconds: 600 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min", seconds: 1800 },
  { label: "60 Min", seconds: 3600 },
];

export function Timer() {
  const { colors, spacing, typography, radius, shadows } = useTheme();

  // ── Config state ──────────────────────────────────────────────────────────
  const [cfgHours, setCfgHours] = useState(0);
  const [cfgMinutes, setCfgMinutes] = useState(10);
  const [cfgSeconds, setCfgSeconds] = useState(0);

  // ── Runtime state ─────────────────────────────────────────────────────────
  const [isConfiguring, setIsConfiguring] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [initialSeconds, setInitialSeconds] = useState(600);
  const [isFinished, setIsFinished] = useState(false);

  // ── Modal / sheet states ──────────────────────────────────────────────────
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showPresetsSheet, setShowPresetsSheet] = useState(false);
  const [savedPresets, setSavedPresets] = useState<SavedTimer[]>([]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load presets ──────────────────────────────────────────────────────────
  const loadPresets = useCallback(async () => {
    const rows = await getAllTimers();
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

  // ── Haptics ───────────────────────────────────────────────────────────────
  const triggerHaptic = (type: "light" | "medium" | "success" | "alarm") => {
    try {
      if (type === "light")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (type === "medium")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (type === "success")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === "alarm") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setTimeout(
          () =>
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
          400,
        );
      }
    } catch {
      /* fail-safe */
    }
  };

  // ── Timer tick ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isRunning && !isConfiguring && !isFinished) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
            setIsRunning(false);
            setIsFinished(true);
            triggerHaptic("alarm");
            return 0;
          }
          return prev - 1;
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
  }, [isRunning, isConfiguring, isFinished]);

  // ── Config adjusters ──────────────────────────────────────────────────────
  const adjustConfig = (unit: "h" | "m" | "s", direction: "up" | "down") => {
    triggerHaptic("light");
    if (unit === "h") {
      setCfgHours((prev) =>
        Math.max(0, Math.min(23, direction === "up" ? prev + 1 : prev - 1)),
      );
    } else if (unit === "m") {
      setCfgMinutes((prev) => {
        const n = direction === "up" ? prev + 1 : prev - 1;
        return n > 59 ? 0 : n < 0 ? 59 : n;
      });
    } else {
      setCfgSeconds((prev) => {
        const n = direction === "up" ? prev + 5 : prev - 5;
        return n > 59 ? 0 : n < 0 ? 55 : n;
      });
    }
  };

  // ── Timer start ───────────────────────────────────────────────────────────
  const handleStartTimer = (customSeconds?: number) => {
    const totalSeconds =
      customSeconds !== undefined
        ? customSeconds
        : cfgHours * 3600 + cfgMinutes * 60 + cfgSeconds;
    if (totalSeconds <= 0) return;
    triggerHaptic("medium");
    setInitialSeconds(totalSeconds);
    setTimeLeft(totalSeconds);
    setIsConfiguring(false);
    setIsFinished(false);
    setIsRunning(true);
  };

  const handlePauseResume = () => {
    triggerHaptic("medium");
    setIsRunning(!isRunning);
  };
  const handleCancelTimer = () => {
    triggerHaptic("medium");
    setIsRunning(false);
    setIsFinished(false);
    setIsConfiguring(true);
  };
  const handleDismissFinished = () => {
    triggerHaptic("medium");
    setIsFinished(false);
    setIsConfiguring(true);
  };

  // ── Formatter ─────────────────────────────────────────────────────────────
  const formatTimeLeft = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    const h = hrs > 0 ? `${hrs.toString().padStart(2, "0")}:` : "";
    return `${h}${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercentage =
    initialSeconds > 0 ? (timeLeft / initialSeconds) * 100 : 100;

  // ── Save / Load helpers ───────────────────────────────────────────────────
  const currentConfigSeconds = cfgHours * 3600 + cfgMinutes * 60 + cfgSeconds;

  const handleSave = async (name: string) => {
    await saveTimer(name, currentConfigSeconds);
    await loadPresets();
    setShowSaveModal(false);
  };

  const handleLoad = (item: PresetItem) => {
    const preset = savedPresets.find((p) => p.id === item.id);
    if (!preset) return;
    // Update the config fields to match the saved duration
    const h = Math.floor(preset.total_seconds / 3600);
    const m = Math.floor((preset.total_seconds % 3600) / 60);
    const s = preset.total_seconds % 60;
    setCfgHours(h);
    setCfgMinutes(m);
    setCfgSeconds(s);
    setShowPresetsSheet(false);
    triggerHaptic("medium");
    // Auto-start the loaded preset
    handleStartTimer(preset.total_seconds);
  };

  const handleDelete = (item: PresetItem) => {
    Alert.alert("Delete Preset", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTimer(item.id);
          await loadPresets();
        },
      },
    ]);
  };

  const presetsForSheet: PresetItem[] = savedPresets.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: formatTimeLeft(p.total_seconds),
  }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      {isFinished ? (
        /* ── Finished State ──────────────────────────────────────────────── */
        <View
          style={[
            styles.card,
            shadows.lg,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.xl,
              alignItems: "center",
              borderWidth: 2,
            },
          ]}
        >
          <Text
            style={[styles.alarmEmoji, { fontSize: typography.sizes.display }]}
          >
            🔔
          </Text>
          <Text
            style={{
              color: colors.text,
              fontSize: typography.sizes.xl,
              fontWeight: typography.weights.extrabold,
              marginBottom: spacing.xs,
            }}
          >
            Time&apos;s Up!
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: typography.sizes.sm,
              marginBottom: spacing.xl,
              textAlign: "center",
            }}
          >
            Your timer for {formatTimeLeft(initialSeconds)} has completed.
          </Text>
          <Pressable
            onPress={handleDismissFinished}
            style={({ pressed }) => [
              styles.dismissBtn,
              {
                backgroundColor: colors.accent,
                borderRadius: radius.full,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text
              style={{
                color: "white",
                fontSize: typography.sizes.sm,
                fontWeight: typography.weights.bold,
              }}
            >
              Dismiss
            </Text>
          </Pressable>
        </View>
      ) : isConfiguring ? (
        /* ── Config State ────────────────────────────────────────────────── */
        <View style={styles.configWrapper}>
          {/* Built-in Quick Presets */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.bold,
                letterSpacing: typography.letterSpacing.wider,
                marginBottom: spacing.sm,
              },
            ]}
          >
            QUICK PRESETS
          </Text>
          <View style={[styles.presetsGrid, { marginBottom: spacing.lg }]}>
            {BUILTIN_PRESETS.map((preset, index) => (
              <Pressable
                key={index}
                onPress={() => handleStartTimer(preset.seconds)}
                style={({ pressed }) => [
                  styles.presetBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: typography.sizes.sm,
                    fontWeight: typography.weights.semibold,
                    color: colors.text,
                  }}
                >
                  {preset.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Saved Presets (user-defined) */}
          {savedPresets.length > 0 && (
            <>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.sizes.xs,
                    fontWeight: typography.weights.bold,
                    letterSpacing: typography.letterSpacing.wider,
                    marginBottom: spacing.sm,
                  },
                ]}
              >
                MY PRESETS
              </Text>
              <View style={[styles.presetsGrid, { marginBottom: spacing.lg }]}>
                {savedPresets.slice(0, 4).map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => handleStartTimer(p.total_seconds)}
                    style={({ pressed }) => [
                      styles.presetBtn,
                      {
                        backgroundColor: pressed
                          ? colors.accentSurface
                          : colors.accentSurface,
                        borderColor: colors.accent,
                        borderRadius: radius.lg,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: typography.sizes.xs,
                        color: colors.accent,
                        fontWeight: typography.weights.bold,
                      }}
                      numberOfLines={1}
                    >
                      {p.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: typography.sizes.xxs,
                        color: colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {formatTimeLeft(p.total_seconds)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* Custom Timer picker */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.bold,
                letterSpacing: typography.letterSpacing.wider,
                marginBottom: spacing.sm,
              },
            ]}
          >
            CUSTOM TIMER
          </Text>

          <View
            style={[
              styles.timeSelectorCard,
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
            <View style={styles.columnGrid}>
              {/* Hours */}
              {(["h", "m", "s"] as const).map((unit) => {
                const value =
                  unit === "h"
                    ? cfgHours
                    : unit === "m"
                      ? cfgMinutes
                      : cfgSeconds;
                const label =
                  unit === "h" ? "Hours" : unit === "m" ? "Minutes" : "Seconds";
                const setFn =
                  unit === "h"
                    ? setCfgHours
                    : unit === "m"
                      ? setCfgMinutes
                      : setCfgSeconds;
                const isZero = unit === "h" ? value === 0 : false;
                return (
                  <View key={unit} style={styles.columnCol}>
                    <Text
                      style={{
                        color: colors.textSecondary,
                        fontSize: typography.sizes.xs,
                        fontWeight: typography.weights.semibold,
                        marginBottom: spacing.xs,
                      }}
                    >
                      {label}
                    </Text>
                    <Pressable
                      onPress={() => adjustConfig(unit, "up")}
                      style={({ pressed }) => [
                        styles.adjustBtn,
                        {
                          backgroundColor: colors.surfaceRaised,
                          borderColor: colors.border,
                          borderRadius: radius.sm,
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.adjustBtnText, { color: colors.text }]}
                      >
                        ▲
                      </Text>
                    </Pressable>
                    <Text
                      style={[
                        styles.columnVal,
                        {
                          color: colors.text,
                          fontSize: typography.sizes.lg,
                          fontWeight: typography.weights.bold,
                        },
                      ]}
                    >
                      {value.toString().padStart(2, "0")}
                    </Text>
                    <Pressable
                      onPress={() => adjustConfig(unit, "down")}
                      disabled={isZero}
                      style={({ pressed }) => [
                        styles.adjustBtn,
                        {
                          backgroundColor: colors.surfaceRaised,
                          borderColor: colors.border,
                          borderRadius: radius.sm,
                          opacity: isZero ? 0.3 : pressed ? 0.7 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.adjustBtnText, { color: colors.text }]}
                      >
                        ▼
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <Pressable
              onPress={() => handleStartTimer()}
              disabled={currentConfigSeconds === 0}
              style={({ pressed }) => [
                styles.customStartBtn,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.lg,
                  marginTop: spacing.md,
                  opacity: currentConfigSeconds === 0 ? 0.4 : pressed ? 0.9 : 1,
                },
              ]}
            >
              <Text
                style={{
                  color: colors.primaryForeground,
                  fontSize: typography.sizes.sm,
                  fontWeight: typography.weights.bold,
                }}
              >
                Start Custom Timer
              </Text>
            </Pressable>
          </View>

          {/* ── Save / Load Row ────────────────────────────────────────── */}
          <View style={[styles.presetRow, { gap: spacing.sm }]}>
            <Pressable
              onPress={() => setShowPresetsSheet(true)}
              style={({ pressed }) => [
                styles.saveLoadBtn,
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
                  <Text
                    style={{ color: "white", fontSize: 10, fontWeight: "700" }}
                  >
                    {savedPresets.length}
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable
              onPress={() => setShowSaveModal(true)}
              disabled={currentConfigSeconds === 0}
              style={({ pressed }) => [
                styles.saveLoadBtn,
                {
                  backgroundColor: colors.accentSurface,
                  borderColor: colors.accent,
                  borderRadius: radius.lg,
                  flex: 1,
                  opacity: currentConfigSeconds === 0 ? 0.4 : pressed ? 0.8 : 1,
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
        </View>
      ) : (
        /* ── Running / Paused State ──────────────────────────────────────── */
        <View
          style={[
            styles.card,
            shadows.md,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.xl,
              borderWidth: 1,
            },
          ]}
        >
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: typography.sizes.xs,
              fontWeight: typography.weights.semibold,
              letterSpacing: typography.letterSpacing.wider,
              marginBottom: spacing.md,
              textAlign: "center",
            }}
          >
            TIMER COUNTDOWN
          </Text>

          <Text
            style={[
              styles.countdownText,
              {
                color: colors.text,
                fontSize: typography.sizes.display,
                fontWeight: typography.weights.extrabold,
                letterSpacing: typography.letterSpacing.tight,
                marginBottom: spacing.sm,
                textAlign: "center",
              },
            ]}
          >
            {formatTimeLeft(timeLeft)}
          </Text>

          <View
            style={[
              styles.progressBarTrack,
              {
                backgroundColor: colors.borderSubtle,
                borderRadius: radius.full,
                marginBottom: spacing.xl,
              },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${progressPercentage}%`,
                  backgroundColor: colors.accent,
                  borderRadius: radius.full,
                },
              ]}
            />
          </View>

          <View style={styles.actionRow}>
            <Pressable
              onPress={handleCancelTimer}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: pressed
                    ? colors.surfaceHighlight
                    : colors.surfaceRaised,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                },
              ]}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: typography.sizes.sm,
                  fontWeight: typography.weights.semibold,
                }}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              onPress={handlePauseResume}
              style={({ pressed }) => [
                styles.primaryBtn,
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
                {isRunning ? "Pause" : "Resume"}
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <SaveTimerModal
        visible={showSaveModal}
        subtitle={
          currentConfigSeconds > 0
            ? formatTimeLeft(currentConfigSeconds)
            : undefined
        }
        onSave={handleSave}
        onCancel={() => setShowSaveModal(false)}
      />

      <SavedPresetsSheet
        visible={showPresetsSheet}
        title="Saved Timer Presets"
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
  card: { width: "100%", borderWidth: 1 },
  alarmEmoji: { textAlign: "center", marginBottom: 8 },
  dismissBtn: {
    height: 48,
    paddingHorizontal: 40,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    maxWidth: 240,
  },
  configWrapper: { width: "100%" },
  sectionTitle: { paddingLeft: 4 },
  presetsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
  },
  presetBtn: {
    width: "48%",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  timeSelectorCard: { width: "100%", borderWidth: 1 },
  columnGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    gap: 8,
  },
  columnCol: { alignItems: "center", flex: 1 },
  adjustBtn: {
    width: 44,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  adjustBtnText: { fontSize: 10, fontWeight: "bold" },
  columnVal: {
    fontFamily: "monospace",
    marginVertical: 10,
    minWidth: 44,
    textAlign: "center",
  },
  customStartBtn: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  countdownText: { fontFamily: "monospace" },
  progressBarTrack: { width: "100%", height: 8, overflow: "hidden" },
  progressBarFill: { height: "100%" },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    gap: 16,
  },
  primaryBtn: {
    height: 52,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtn: {
    height: 52,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  presetRow: { flexDirection: "row", width: "100%", marginTop: 4 },
  saveLoadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
});

export default Timer;
