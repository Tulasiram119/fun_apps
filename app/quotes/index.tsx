import { Stack } from "expo-router";
import {
  View,
  FlatList,
  Text,
  TextInput,
  Pressable,
} from "react-native";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "../../hooks/useTheme";

import { type Quote, getDailyIndex } from "../components/types";
import { EmptyState } from "../components/EmptyState";
import { QuoteOfTheDay } from "../components/QuoteOfTheDay";
import { QuoteCard } from "../components/QuoteCard";
import { AddQuoteFab } from "../components/AddQuoteFab";
import { QuoteFormModal } from "../components/QuoteFormModal";
import {
  getAllQuotes,
  insertQuote,
  updateQuote,
  deleteQuote,
} from "../../db/quotesDb";

export default function QuotesScreen() {
  const { spacing, colors, typography, radius, shadows } = useTheme();

  // ── Data state ─────────────────────────────────────────────────────────────
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [searchText, setSearchText] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newQuote, setNewQuote] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newTags, setNewTags] = useState("");

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchQuotes = useCallback(async () => {
    try {
      const result = await getAllQuotes();
      setQuotes(result);
    } catch (e) {
      console.error("Failed to fetch quotes", e);
    }
  }, []);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  // ── All unique tags across all quotes ─────────────────────────────────────
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const q of quotes) {
      if (q.tags) {
        q.tags.split(",").forEach((t) => {
          const trimmed = t.trim();
          if (trimmed) tagSet.add(trimmed.toLowerCase());
        });
      }
    }
    return Array.from(tagSet).sort();
  }, [quotes]);

  // ── Filtered list ─────────────────────────────────────────────────────────
  const filteredQuotes = useMemo(() => {
    let list = quotes;

    if (activeTag) {
      list = list.filter((q) =>
        q.tags
          ?.split(",")
          .map((t) => t.trim().toLowerCase())
          .includes(activeTag)
      );
    }

    if (searchText.trim()) {
      const query = searchText.toLowerCase();
      list = list.filter(
        (q) =>
          q.quote.toLowerCase().includes(query) ||
          q.author?.toLowerCase().includes(query)
      );
    }

    return list;
  }, [quotes, activeTag, searchText]);

  // ── Stats ─────────────────────────────────────────────────────────────────
  const authorCount = useMemo(
    () => new Set(quotes.filter((q) => q.author).map((q) => q.author)).size,
    [quotes]
  );

  // ── Form helpers ───────────────────────────────────────────────────────────
  const resetForm = () => {
    setNewQuote("");
    setNewAuthor("");
    setNewTags("");
    setEditingId(null);
    setModalVisible(false);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (quote: Quote) => {
    setNewQuote(quote.quote);
    setNewAuthor(quote.author || "");
    setNewTags(quote.tags || "");
    setEditingId(quote.id);
    setModalVisible(true);
  };

  // ── CRUD ───────────────────────────────────────────────────────────────────
  const handleDelete = async (id: number) => {
    try {
      await deleteQuote(id);
      fetchQuotes();
    } catch (e) {
      console.error("Failed to delete quote", e);
    }
  };

  const handleSave = async () => {
    if (!newQuote.trim()) return;
    try {
      if (editingId) {
        await updateQuote(
          editingId,
          newQuote,
          newAuthor || null,
          newTags || null
        );
      } else {
        await insertQuote(newQuote, newAuthor || null, newTags || null);
      }
      resetForm();
      fetchQuotes();
    } catch (e) {
      console.error("Failed to save quote", e);
    }
  };

  // ── Quote of the Day ───────────────────────────────────────────────────────
  const qotdIndex = getDailyIndex(quotes.length);
  const qotdId = quotes.length > 0 ? quotes[qotdIndex].id : null;

  const isFiltering = !!activeTag || searchText.trim().length > 0;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Quotes Bank" }} />

      {quotes.length === 0 ? (
        <>
          <EmptyState onAdd={openAddModal} />
          <AddQuoteFab onPress={openAddModal} />
        </>
      ) : (
        <>
          {/* ── Search Bar ───────────────────────────────────────────────── */}
          <View
            style={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md,
              paddingBottom: spacing.xs,
            }}
          >
            <View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.surfaceRaised,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: spacing.md,
                  gap: spacing.sm,
                },
                shadows.sm,
              ]}
            >
              <Feather name="search" size={14} color={colors.textTertiary} />
              <TextInput
                style={{
                  flex: 1,
                  paddingVertical: spacing.sm + 2,
                  fontSize: typography.sizes.sm,
                  color: colors.text,
                }}
                placeholder="Search quotes or authors…"
                placeholderTextColor={colors.textTertiary}
                value={searchText}
                onChangeText={setSearchText}
                returnKeyType="search"
                clearButtonMode="while-editing"
              />
              {searchText.length > 0 && (
                <Pressable onPress={() => setSearchText("")} hitSlop={8}>
                  <Feather name="x" size={14} color={colors.textTertiary} />
                </Pressable>
              )}
            </View>
          </View>

          {/* ── Stats + Tag Filter Row ───────────────────────────────────── */}
          <View
            style={{
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.xs,
            }}
          >
            {/* Stats pills */}
            <View
              style={{
                flexDirection: "row",
                gap: spacing.sm,
                marginBottom: allTags.length > 0 ? spacing.sm : 0,
                flexWrap: "wrap",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xxs,
                  backgroundColor: colors.surfaceRaised,
                  borderRadius: radius.full,
                  borderWidth: 1,
                  borderColor: colors.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 10 }}>💬</Text>
                <Text
                  style={{
                    fontSize: typography.sizes.xxs,
                    color: colors.textSecondary,
                    fontWeight: typography.weights.semibold,
                  }}
                >
                  {quotes.length} quote{quotes.length !== 1 ? "s" : ""}
                </Text>
              </View>

              {authorCount > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xxs,
                    backgroundColor: colors.surfaceRaised,
                    borderRadius: radius.full,
                    borderWidth: 1,
                    borderColor: colors.borderSubtle,
                  }}
                >
                  <Text style={{ fontSize: 10 }}>✍️</Text>
                  <Text
                    style={{
                      fontSize: typography.sizes.xxs,
                      color: colors.textSecondary,
                      fontWeight: typography.weights.semibold,
                    }}
                  >
                    {authorCount} author{authorCount !== 1 ? "s" : ""}
                  </Text>
                </View>
              )}

              {allTags.length > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xxs,
                    backgroundColor: colors.surfaceRaised,
                    borderRadius: radius.full,
                    borderWidth: 1,
                    borderColor: colors.borderSubtle,
                  }}
                >
                  <Text style={{ fontSize: 10 }}>🏷️</Text>
                  <Text
                    style={{
                      fontSize: typography.sizes.xxs,
                      color: colors.textSecondary,
                      fontWeight: typography.weights.semibold,
                    }}
                  >
                    {allTags.length} tag{allTags.length !== 1 ? "s" : ""}
                  </Text>
                </View>
              )}

              {isFiltering && (
                <Pressable
                  onPress={() => {
                    setSearchText("");
                    setActiveTag(null);
                  }}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xxs,
                    backgroundColor: pressed
                      ? "rgba(239,68,68,0.1)"
                      : "transparent",
                    borderRadius: radius.full,
                    borderWidth: 1,
                    borderColor: colors.error,
                  })}
                >
                  <Feather name="x" size={10} color={colors.error} />
                  <Text
                    style={{
                      fontSize: typography.sizes.xxs,
                      color: colors.error,
                      fontWeight: typography.weights.semibold,
                    }}
                  >
                    Clear filters
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Tag filter pills */}
            {allTags.length > 0 && (
              <View
                style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
              >
                {allTags.map((tag) => {
                  const isActive = activeTag === tag;
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => setActiveTag(isActive ? null : tag)}
                      style={({ pressed }) => ({
                        paddingHorizontal: spacing.sm,
                        paddingVertical: spacing.xxs,
                        borderRadius: radius.full,
                        backgroundColor: isActive
                          ? colors.accent
                          : pressed
                          ? colors.accentSurface
                          : colors.surfaceRaised,
                        borderWidth: 1,
                        borderColor: isActive ? colors.accent : colors.border,
                      })}
                    >
                      <Text
                        style={{
                          fontSize: typography.sizes.xxs,
                          fontWeight: typography.weights.semibold,
                          color: isActive ? "white" : colors.accent,
                          letterSpacing: typography.letterSpacing.wider,
                        }}
                      >
                        #{tag.toUpperCase()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* ── Quote List ──────────────────────────────────────────────── */}
          <FlatList
            data={filteredQuotes}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.sm,
              paddingBottom: spacing.xxl + 72,
            }}
            ListHeaderComponent={
              !isFiltering && qotdId !== null ? (
                <QuoteOfTheDay quote={quotes[qotdIndex]} />
              ) : null
            }
            ListEmptyComponent={
              <View style={{ alignItems: "center", paddingTop: spacing.xxl }}>
                <Text style={{ fontSize: 32, marginBottom: spacing.md }}>🔍</Text>
                <Text
                  style={{
                    fontSize: typography.sizes.md,
                    fontWeight: typography.weights.semibold,
                    color: colors.text,
                    marginBottom: spacing.xs,
                  }}
                >
                  No results
                </Text>
                <Text
                  style={{
                    fontSize: typography.sizes.sm,
                    color: colors.textSecondary,
                    textAlign: "center",
                  }}
                >
                  Try a different search or clear the active filter.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <QuoteCard
                item={item}
                isQotd={item.id === qotdId}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            )}
          />
        </>
      )}

      <AddQuoteFab onPress={openAddModal} />

      <QuoteFormModal
        visible={modalVisible}
        isEditing={editingId !== null}
        quote={newQuote}
        author={newAuthor}
        tags={newTags}
        onChangeQuote={setNewQuote}
        onChangeAuthor={setNewAuthor}
        onChangeTags={setNewTags}
        onSave={handleSave}
        onCancel={resetForm}
      />
    </View>
  );
}
