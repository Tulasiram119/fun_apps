import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  deleteStopwatch,
  getAllStopwatches,
  SavedStopwatch,
  saveStopwatch,
} from "../../../db/timersDb";
import { useTheme } from "../../../hooks/useTheme";
import { SaveTimerModal } from "../../components/SaveTimerModal";
import {
  PresetItem,
  SavedPresetsSheet,
} from "../../components/SavedPresetsSheet";

interface Lap {
  id: number;
  lapTime: number;
  totalTime: number;
}

export function Stopwatch() {
  const { colors, spacing, typography, radius, shadows, isDark } = useTheme();

  // ── Stopwatch state ───────────────────────────────────────────────────────
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);

  // ── Saved session names state ─────────────────────────────────────────────
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showPresetsSheet, setShowPresetsSheet] = useState(false);
  const [savedSessions, setSavedSessions] = useState<SavedStopwatch[]>([]);

  // ── Refs ──────────────────────────────────────────────────────────────────
  const startTimeRef = useRef<number>(0);
  const elapsedBeforePauseRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load saved sessions ───────────────────────────────────────────────────
  const loadSessions = useCallback(async () => {
    const rows = await getAllStopwatches();
    setSavedSessions(rows);
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // ── Haptics ───────────────────────────────────────────────────────────────
  const triggerHaptic = (type: "light" | "medium" | "success") => {
    try {
      if (type === "light")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (type === "medium")
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (type === "success")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      /* fail-safe */
    }
  };

  // ── Controls ──────────────────────────────────────────────────────────────
  const startStopwatch = () => {
    triggerHaptic("medium");
    if (isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      elapsedBeforePauseRef.current = time;
      setIsRunning(false);
    } else {
      startTimeRef.current = Date.now();
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTime(
          Date.now() - startTimeRef.current + elapsedBeforePauseRef.current,
        );
      }, 30);
    }
  };

  const handleResetOrLap = () => {
    if (isRunning) {
      triggerHaptic("light");
      const totalTime = time;
      const prevLapTotal = laps.length > 0 ? laps[0].totalTime : 0;
      const lapTime = totalTime - prevLapTotal;
      setLaps((prev) => [{ id: prev.length + 1, lapTime, totalTime }, ...prev]);
    } else {
      triggerHaptic("medium");
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      startTimeRef.current = 0;
      elapsedBeforePauseRef.current = 0;
      setTime(0);
      setLaps([]);
    }
  };

  // ── Formatters ────────────────────────────────────────────────────────────
  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return {
      minutes: minutes.toString().padStart(2, "0"),
      seconds: seconds.toString().padStart(2, "0"),
      centiseconds: centiseconds.toString().padStart(2, "0"),
    };
  };

  const getLapHighlight = (lapTime: number) => {
    if (laps.length < 2) return null;
    let minLap = laps[0].lapTime,
      maxLap = laps[0].lapTime;
    for (let i = 1; i < laps.length; i++) {
      if (laps[i].lapTime < minLap) minLap = laps[i].lapTime;
      if (laps[i].lapTime > maxLap) maxLap = laps[i].lapTime;
    }
    if (lapTime === minLap) return "fastest";
    if (lapTime === maxLap) return "slowest";
    return null;
  };

  const formatted = formatTime(time);

  // ── Save / Load helpers ───────────────────────────────────────────────────
  const handleSave = async (name: string) => {
    await saveStopwatch(name);
    await loadSessions();
    setShowSaveModal(false);
  };

  // For stopwatch, "loading" a named session just names the current session —
  // there are no configurable parameters, so we just close the sheet.
  const handleLoad = (_item: PresetItem) => {
    setShowPresetsSheet(false);
    triggerHaptic("medium");
  };

  const handleDelete = (item: PresetItem) => {
    Alert.alert("Delete Session", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteStopwatch(item.id);
          await loadSessions();
        },
      },
    ]);
  };

  const presetsForSheet: PresetItem[] = savedSessions.map((s) => ({
    id: s.id,
    name: s.name,
    subtitle: new Date(s.created_at * 1000).toLocaleDateString(),
  }));

  return (
    <View style={styles.container}>
      {/* ── Display Card ──────────────────────────────────────────────────── */}
      <View
        style={[
          styles.displayCard,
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
        <View style={styles.timeWrapper}>
          <Text
            style={[
              styles.timeText,
              {
                color: colors.text,
                fontSize: typography.sizes.display,
                fontWeight: typography.weights.extrabold,
                letterSpacing: typography.letterSpacing.tight,
              },
            ]}
          >
            {formatted.minutes}
            <Text style={{ color: colors.textSecondary }}>:</Text>
            {formatted.seconds}
            <Text
              style={{
                fontSize: typography.sizes.xxl,
                color: colors.accent,
                fontWeight: typography.weights.semibold,
              }}
            >
              .{formatted.centiseconds}
            </Text>
          </Text>
        </View>

        <Text
          style={[
            styles.statusText,
            {
              color: isRunning ? colors.accent : colors.textTertiary,
              fontSize: typography.sizes.xs,
              fontWeight: typography.weights.semibold,
              letterSpacing: typography.letterSpacing.widest,
            },
          ]}
        >
          {isRunning ? "RUNNING" : time > 0 ? "PAUSED" : "READY"}
        </Text>
      </View>

      {/* ── Controls ─────────────────────────────────────────────────────── */}
      <View style={[styles.controlsRow, { marginBottom: spacing.md }]}>
        <Pressable
          onPress={handleResetOrLap}
          disabled={time === 0}
          style={({ pressed }) => [
            styles.circleButton,
            {
              backgroundColor:
                time === 0
                  ? colors.surface
                  : pressed
                    ? colors.surfaceHighlight
                    : colors.surfaceRaised,
              borderColor: colors.border,
              opacity: time === 0 ? 0.4 : 1,
            },
          ]}
        >
          <Text
            style={{
              color: time === 0 ? colors.textTertiary : colors.text,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.semibold,
            }}
          >
            {isRunning ? "Lap" : "Reset"}
          </Text>
        </Pressable>

        <Pressable
          onPress={startStopwatch}
          style={({ pressed }) => [
            styles.circleButton,
            styles.playButton,
            {
              backgroundColor: isRunning ? colors.error : colors.primary,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text
            style={{
              color: isRunning ? "#FFFFFF" : colors.primaryForeground,
              fontSize: typography.sizes.sm,
              fontWeight: typography.weights.bold,
            }}
          >
            {isRunning ? "Stop" : "Start"}
          </Text>
        </Pressable>
      </View>

      {/* ── Save / Load Row ───────────────────────────────────────────────── */}
      <View
        style={[styles.saveRow, { gap: spacing.sm, marginBottom: spacing.lg }]}
      >
        <Pressable
          onPress={() => setShowPresetsSheet(true)}
          style={({ pressed }) => [
            styles.saveBtn,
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
            Sessions
          </Text>
          {savedSessions.length > 0 && (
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
                {savedSessions.length}
              </Text>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={() => setShowSaveModal(true)}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              backgroundColor: colors.accentSurface,
              borderColor: colors.accent,
              borderRadius: radius.lg,
              flex: 1,
              opacity: pressed ? 0.8 : 1,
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
            Name Session
          </Text>
        </Pressable>
      </View>

      {/* ── Laps list ─────────────────────────────────────────────────────── */}
      {laps.length > 0 && (
        <View
          style={[
            styles.lapsHeader,
            {
              borderBottomColor: colors.borderSubtle,
              paddingBottom: spacing.xs,
              marginBottom: spacing.xs,
            },
          ]}
        >
          <Text
            style={[
              styles.headerText,
              { color: colors.textSecondary, fontSize: typography.sizes.xs },
            ]}
          >
            LAP
          </Text>
          <Text
            style={[
              styles.headerText,
              {
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                textAlign: "right",
                flex: 1,
                marginRight: spacing.lg,
              },
            ]}
          >
            LAP TIME
          </Text>
          <Text
            style={[
              styles.headerText,
              {
                color: colors.textSecondary,
                fontSize: typography.sizes.xs,
                textAlign: "right",
              },
            ]}
          >
            TOTAL
          </Text>
        </View>
      )}

      <FlatList
        data={laps}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        style={{ flex: 1, width: "100%" }}
        renderItem={({ item }) => {
          const highlight = getLapHighlight(item.lapTime);
          const formattedLap = formatTime(item.lapTime);
          const formattedTotal = formatTime(item.totalTime);

          let lapColor = colors.text;
          let lapBg = "transparent";
          let badgeText = "";

          if (highlight === "fastest") {
            lapColor = isDark ? "#4ADE80" : "#16A34A";
            lapBg = isDark ? "rgba(74,222,128,0.1)" : "rgba(22,163,74,0.08)";
            badgeText = "FASTEST";
          } else if (highlight === "slowest") {
            lapColor = isDark ? "#F87171" : "#DC2626";
            lapBg = isDark ? "rgba(248,113,113,0.1)" : "rgba(220,38,38,0.08)";
            badgeText = "SLOWEST";
          }

          return (
            <View
              style={[
                styles.lapItem,
                {
                  borderBottomColor: colors.borderSubtle,
                  paddingVertical: spacing.sm,
                  backgroundColor: lapBg,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.sm,
                },
              ]}
            >
              <View style={styles.lapNumberCol}>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: "monospace",
                    fontWeight: "600",
                  }}
                >
                  {item.id.toString().padStart(2, "0")}
                </Text>
                {badgeText !== "" && (
                  <View
                    style={[
                      styles.lapBadge,
                      {
                        backgroundColor:
                          highlight === "fastest"
                            ? isDark
                              ? "rgba(74,222,128,0.2)"
                              : "rgba(22,163,74,0.15)"
                            : isDark
                              ? "rgba(248,113,113,0.2)"
                              : "rgba(220,38,38,0.15)",
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        fontWeight: "700",
                        color: lapColor,
                      }}
                    >
                      {badgeText}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={[
                  styles.lapTimeCol,
                  {
                    color: lapColor,
                    fontFamily: "monospace",
                    fontWeight: highlight ? "700" : "500",
                    marginRight: spacing.lg,
                  },
                ]}
              >
                +{formattedLap.minutes}:{formattedLap.seconds}.
                {formattedLap.centiseconds}
              </Text>
              <Text
                style={[
                  styles.lapTotalCol,
                  { color: colors.text, fontFamily: "monospace" },
                ]}
              >
                {formattedTotal.minutes}:{formattedTotal.seconds}.
                {formattedTotal.centiseconds}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={[styles.emptyLaps, { marginTop: spacing.xl }]}>
            <Text
              style={{
                color: colors.textTertiary,
                fontSize: typography.sizes.sm,
                textAlign: "center",
              }}
            >
              Laps will appear here. Press Lap while running to track segments.
            </Text>
          </View>
        }
      />

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <SaveTimerModal
        visible={showSaveModal}
        subtitle="Give this stopwatch session a name to remember it"
        onSave={handleSave}
        onCancel={() => setShowSaveModal(false)}
      />

      <SavedPresetsSheet
        visible={showPresetsSheet}
        title="Named Sessions"
        presets={presetsForSheet}
        onLoad={handleLoad}
        onDelete={handleDelete}
        onClose={() => setShowPresetsSheet(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%", alignItems: "center" },
  displayCard: { width: "100%", alignItems: "center", borderWidth: 1 },
  timeWrapper: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
  },
  timeText: { fontFamily: "monospace", textAlign: "center" },
  statusText: { textAlign: "center", marginTop: 8 },
  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 320,
    gap: 20,
  },
  circleButton: {
    flex: 1,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 26,
  },
  playButton: { borderWidth: 0 },
  saveRow: { flexDirection: "row", width: "100%" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  lapsHeader: {
    flexDirection: "row",
    width: "100%",
    borderBottomWidth: 1,
    paddingHorizontal: 8,
  },
  headerText: { fontWeight: "700", letterSpacing: 1 },
  lapItem: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    width: "100%",
  },
  lapNumberCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: 75,
  },
  lapBadge: { paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4 },
  lapTimeCol: { textAlign: "right", flex: 1 },
  lapTotalCol: { width: 80, textAlign: "right" },
  emptyLaps: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
});

export default Stopwatch;
