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
      scoredCount: scoredTotals.length,
      avg,
      bestName,
      bestScore: bestScore >= 0 ? bestScore : null,
    };
  }, [subjects]);

  const renderHeader = () => (
    <View style={{ paddingHorizontal: 20, paddingBottom: 14, gap: 16 }}>
      <View>
        <Text
          style={{
            fontFamily: "display-bold",
            fontSize: 30,
            color: DarkPalette.textPrimary,
            letterSpacing: -0.5,
          }}
        >
          Test Scores
        </Text>
        <Text
          style={{
            fontFamily: "sans-medium",
            fontSize: 13.5,
            color: DarkPalette.textSecondary,
            marginTop: 2,
          }}
        >
          Track quizzes, mid-sem, and end-sem marks
        </Text>
      </View>

      {subjects.length > 0 && (
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
            padding: 16,
            flexDirection: "row",
            gap: 10,
          }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 14,
              padding: 12,
              borderWidth: 1,
              borderColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11,
                color: DarkPalette.textSecondary,
              }}
            >
              Avg Total
            </Text>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 18,
                color: "#A5B4FC",
                marginTop: 3,
              }}
            >
              {summary.avg === null ? "—" : summary.avg}
            </Text>
          </View>

          <View
            style={{
              flex: 1.35,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 14,
              padding: 12,
              borderWidth: 1,
              borderColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11,
                color: DarkPalette.textSecondary,
              }}
            >
              Highest Subject
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "mono-bold",
                fontSize: 15,
                color: DarkPalette.presentBright,
                marginTop: 4,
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
      <View style={{ paddingHorizontal: 20 }}>
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            padding: 16,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 4,
          }}
        >
          {/* Card Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 14,
              borderBottomWidth: 1,
              borderBottomColor: DarkPalette.border,
              marginBottom: 14,
              gap: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                flex: 1,
              }}
            >
              <View
                style={{
                  width: 9,
                  height: 24,
                  borderRadius: 4,
                  backgroundColor: item.color,
                }}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 18,
                  color: DarkPalette.textPrimary,
                  flex: 1,
                }}
              >
                {item.name}
              </Text>
            </View>

            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: DarkPalette.accentSoft,
                borderWidth: 1,
                borderColor: DarkPalette.accentBorder,
              }}
            >
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 13,
                  color: "#A5B4FC",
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
              rowGap: 12,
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
                      fontSize: 11.5,
                      color: DarkPalette.textSecondary,
                      marginBottom: 6,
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
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: isFocused
                        ? DarkPalette.accent
                        : DarkPalette.border,
                      paddingHorizontal: 14,
                      paddingVertical: 11,
                      fontFamily: "mono-bold",
                      fontSize: 16,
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
              marginTop: 14,
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: DarkPalette.border,
            }}
          >
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11.5,
                color: DarkPalette.textMuted,
              }}
            >
              Quizzes: {quizzesSum}
            </Text>
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11.5,
                color: DarkPalette.textMuted,
              }}
            >
              Mid: {midVal}
            </Text>
            <Text
              style={{
                fontFamily: "mono-medium",
                fontSize: 11.5,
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
        paddingTop: Math.max(insets.top, 14) + 8,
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
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 16) + 112,
          flexGrow: 1,
        }}
        ListEmptyComponent={
          <View
            style={{
              marginHorizontal: 20,
              marginTop: 8,
              backgroundColor: DarkPalette.surface,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: DarkPalette.borderStrong,
              padding: 28,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: DarkPalette.accentSoft,
                borderWidth: 1,
                borderColor: DarkPalette.accentBorder,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
              }}
            >
              <Ionicons name="trophy-outline" size={26} color="#A5B4FC" />
            </View>
            <Text
              style={{
                fontFamily: "display-bold",
                fontSize: 20,
                color: DarkPalette.textPrimary,
                textAlign: "center",
              }}
            >
              No Subjects to Score Yet
            </Text>
            <Text
              style={{
                fontFamily: "sans-regular",
                fontSize: 14,
                lineHeight: 20,
                color: DarkPalette.textSecondary,
                textAlign: "center",
                marginTop: 8,
                marginBottom: 20,
              }}
            >
              Add your subjects in the Attendance tab first, then record your Quiz, Mid Sem, and End Sem marks here.
            </Text>
            <Pressable
              onPress={() => router.push("/")}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 13,
                borderRadius: 15,
                backgroundColor: DarkPalette.accentSolid,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 14,
                  color: "#FFFFFF",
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
