import React, { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SubjectItem } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { ExamType, useSubjects } from "@/context/SubjectContext";
import { getScoreTotal, parseScoreValue } from "@/utils/attendance";

const EXAM_FIELDS: {
  key: ExamType;
  label: string;
  placeholder: string;
}[] = [
  { key: "quiz1", label: "Quiz 1", placeholder: "e.g. 15" },
  { key: "quiz2", label: "Quiz 2", placeholder: "e.g. 18" },
  { key: "mid_sem", label: "Mid Sem", placeholder: "e.g. 42" },
  { key: "end_sem", label: "End Sem", placeholder: "e.g. 78" },
];

export default function TestScoresScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subjects, updateScore } = useSubjects();
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const summary = useMemo(() => {
    const scoredTotals: number[] = [];
    let bestName: string | null = null;
    let bestScore = -1;

    for (const sub of subjects) {
      const hasAnyScore = EXAM_FIELDS.some(
        (f) => sub.scores[f.key].trim().length > 0,
      );
      if (!hasAnyScore) continue;
      const total = getScoreTotal(sub.scores);
      scoredTotals.push(total);
      if (total > bestScore) {
        bestScore = total;
        bestName = sub.name;
      }
    }

    const avg =
      scoredTotals.length === 0
        ? null
        : Number(
            (
              scoredTotals.reduce((acc, v) => acc + v, 0) / scoredTotals.length
            ).toFixed(1),
          );

    return {
      avg,
      bestName,
      bestScore: bestScore >= 0 ? bestScore : null,
    };
  }, [subjects]);

  const renderHeader = () => (
    <View style={{ paddingHorizontal: 18, paddingBottom: 12, gap: 12 }}>
      <View>
        <Text
          style={{
            fontFamily: "display-bold",
            fontSize: 28,
            color: DarkPalette.textPrimary,
            letterSpacing: -0.5,
          }}
        >
          Test Scores
        </Text>
        <Text
          style={{
            fontFamily: "sans-medium",
            fontSize: 13,
            color: DarkPalette.textSecondary,
            marginTop: 1,
          }}
        >
          Track quizzes, mid-sem, and end-sem marks
        </Text>
      </View>

      {subjects.length > 0 && (
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            padding: 12,
            flexDirection: "row",
            gap: 10,
          }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 12,
              padding: 11,
              borderWidth: 1,
              borderColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              Avg Total
            </Text>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 17,
                color: DarkPalette.textPrimary,
                marginTop: 2,
              }}
            >
              {summary.avg === null ? "—" : summary.avg}
            </Text>
          </View>

          <View
            style={{
              flex: 1.4,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 12,
              padding: 11,
              borderWidth: 1,
              borderColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              Highest Subject
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "mono-bold",
                fontSize: 14.5,
                color: DarkPalette.presentBright,
                marginTop: 3,
              }}
            >
              {summary.bestScore === null
                ? "—"
                : `${summary.bestScore} · ${summary.bestName}`}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderItem = ({ item }: { item: SubjectItem }) => {
    const total = getScoreTotal(item.scores);
    const quizzesSum = Number(
      (
        parseScoreValue(item.scores.quiz1) +
        parseScoreValue(item.scores.quiz2)
      ).toFixed(2),
    );
    const midVal = parseScoreValue(item.scores.mid_sem);
    const endVal = parseScoreValue(item.scores.end_sem);

    return (
      <View style={{ paddingHorizontal: 18 }}>
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            padding: 14,
          }}
        >
          {/* Card Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 11,
              borderBottomWidth: 1,
              borderBottomColor: DarkPalette.border,
              marginBottom: 12,
              gap: 10,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "display-semibold",
                fontSize: 16.5,
                color: DarkPalette.textPrimary,
                flex: 1,
              }}
            >
              {item.name}
            </Text>

            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.borderStrong,
              }}
            >
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 12,
                  color: DarkPalette.textPrimary,
                }}
              >
                Total {total}
              </Text>
            </View>
          </View>

          {/* 2x2 Score Grid */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 10,
            }}
          >
            {EXAM_FIELDS.map((field) => {
              const fieldToken = `${item.id}:${field.key}`;
              const isFocused = focusedField === fieldToken;

              return (
                <View key={field.key} style={{ width: "48%" }}>
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 11,
                      color: DarkPalette.textSecondary,
                      marginBottom: 5,
                    }}
                  >
                    {field.label}
                  </Text>
                  <TextInput
                    value={item.scores[field.key]}
                    onChangeText={(text) =>
                      updateScore(item.id, field.key, text)
                    }
                    onFocus={() => setFocusedField(fieldToken)}
                    onBlur={() =>
                      setFocusedField((prev) =>
                        prev === fieldToken ? null : prev,
                      )
                    }
                    placeholder={field.placeholder}
                    placeholderTextColor={DarkPalette.textMuted}
                    keyboardType="decimal-pad"
                    style={{
                      backgroundColor: DarkPalette.surfaceElevated,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: isFocused
                        ? DarkPalette.accentSolid
                        : DarkPalette.border,
                      paddingHorizontal: 12,
                      paddingVertical: 9,
                      fontFamily: "mono-bold",
                      fontSize: 15,
                      color: DarkPalette.textPrimary,
                    }}
                  />
                </View>
              );
            })}
          </View>

          {/* Breakdown Strip */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 12,
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              Quizzes: {quizzesSum}
            </Text>
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              Mid: {midVal}
            </Text>
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              End: {endVal}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{
        flex: 1,
        backgroundColor: DarkPalette.bg,
        paddingTop: Math.max(insets.top, 14) + 6,
      }}
    >
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 11 }} />}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 16) + 112,
          flexGrow: 1,
        }}
        ListEmptyComponent={
          <View
            style={{
              marginHorizontal: 18,
              marginTop: 8,
              backgroundColor: DarkPalette.surface,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: DarkPalette.borderStrong,
              padding: 24,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.borderStrong,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
              }}
            >
              <Ionicons
                name="trophy-outline"
                size={24}
                color={DarkPalette.textPrimary}
              />
            </View>
            <Text
              style={{
                fontFamily: "display-bold",
                fontSize: 19,
                color: DarkPalette.textPrimary,
                textAlign: "center",
              }}
            >
              No Subjects to Score Yet
            </Text>
            <Text
              style={{
                fontFamily: "sans-regular",
                fontSize: 13.5,
                lineHeight: 19,
                color: DarkPalette.textSecondary,
                textAlign: "center",
                marginTop: 6,
                marginBottom: 18,
              }}
            >
              Add your subjects in the Attendance tab first, then record your Quiz, Mid Sem, and End Sem marks here.
            </Text>
            <Pressable
              onPress={() => router.push("/")}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 12,
                borderRadius: 13,
                backgroundColor: DarkPalette.accentSolid,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 13.5,
                  color: DarkPalette.accentSolidText,
                }}
              >
                Go to Attendance
              </Text>
            </Pressable>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}
