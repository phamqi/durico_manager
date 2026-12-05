import { ColumnCard, ColumnSumCard } from "@/components";
import { useColumnSumStore, useDuricoAlert } from "@/context";
import { usePathname, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAnchoredModalReanimated } from "../../hooks/useAnchoreModal";
import { useAddScreenEnterAnimation } from "../../hooks/useAnchoreTab";

export default function AddScreen() {
  const alert = useDuricoAlert();
  const typeModal = useAnchoredModalReanimated();
  const { animatedStyle, handleBack } = useAddScreenEnterAnimation();
  const pathname = usePathname();
  const router = useRouter();
  const resetAllSums = useColumnSumStore((state) => state.resetAllSums);
  const [ArrayColumn, setArrayColumn] = useState([{ id: Date.now() }]);
  const [gridWidth, setGridWidth] = useState(0);

  useEffect(() => {
    if (typeModal?.visible) {
      typeModal.close();
    }
  }, [pathname]);

  const handleAddColumn = useCallback(() => {
    setArrayColumn((prevColumns) => [
      ...prevColumns,
      { id: Date.now() + Math.random() },
    ]);
  }, []);

  const handleResetColumn = useCallback(() => {
    setArrayColumn([{ id: Date.now() + Math.random() }]);
    resetAllSums();
  }, [resetAllSums]);

  const handleRemoveColumn = useCallback(
    (colId) => {
      setArrayColumn((prev) => {
        if (prev.length <= 1) {
          resetAllSums();
          return [{ id: Date.now() + Math.random() }];
        }
        return prev.filter((col) => col.id !== colId);
      });
    },
    [resetAllSums],
  );
  const insets = useSafeAreaInsets();
  console.log("addScreen rerender");

  return (
    <Animated.View
      style={[
        {
          flex: 1,
          backgroundColor: "#fff",
          paddingTop: 30 + insets.top,
          paddingHorizontal: 20,
        },
      ]}
    >
      <View
        style={{
          width: "100%",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          height: 52,
          paddingHorizontal: 8,
          backgroundColor: "transparent",
        }}
      >
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#DFE3E6",
            borderRadius: 12,
            height: 52,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              try {
                router.back();
              } catch {
                router.replace("/(tabs)");
              }
            }}
            hitSlop={10}
            style={{
              padding: 10,
            }}
          >
            <ArrowLeft />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, padding: 10 }}>Thêm lịch sử</Text>
        </View>
      </View>

      <ScrollView
        style={{
          flex: 1,
          backgroundColor: "#FFF",
          padding: 8,
          paddingTop: 20,
        }}
        contentContainerStyle={{ paddingBottom: 320 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && w !== gridWidth) {
              setGridWidth(w);
            }
          }}
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {ArrayColumn &&
            ArrayColumn.length > 0 &&
            ArrayColumn.map((item, colIdx) => (
              <ColumnCard
                key={item.id}
                colId={item.id}
                colIdx={colIdx}
                handleAddColumn={handleAddColumn}
                handleResetColumn={handleResetColumn}
                onRemoveColumn={handleRemoveColumn}
              />
            ))}
          <ColumnSumCard
            handleAddColumn={handleAddColumn}
            handleResetColumn={handleResetColumn}
            rowWidth={gridWidth}
          />
        </View>
      </ScrollView>
    </Animated.View>
  );
}
