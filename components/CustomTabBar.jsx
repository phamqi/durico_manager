import { router, usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import { Portal } from "react-native-paper";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRESET_COLORS } from "../constants";
import { useGlobalState, useWorkerStore } from "../context";
import { useAnchoredModalReanimated } from "../hooks/useAnchoreModal";
import AddColorInput from "./AddColorInput";
import BlurMaskActionIcon from "./BlurMaskActionIcon";
import ColorPaletteBar from "./ColorPaletteBar";
import ColorPaletteBarAlwayShow from "./ColorPaletteBarAlwayShow";

export default function CustomTabBar() {
  const pathname = usePathname();
  const isAddOrDetailScreen =
    pathname.includes("add") || pathname.includes("details");

  const insets = useSafeAreaInsets();

  const {
    addWorker,
    updateWorker,
    removeWorker,
    createAmountContext,
    amount,
    createTransaction,
    isTabActive,
  } = useGlobalState();
  const colorArray = useWorkerStore.getState().colorArray;
  const currentWorker = useWorkerStore((state) => state.currentWorker);
  const setCurrentWorker = useWorkerStore((state) => state.setCurrentWorker);
  const [tempColor, setTempColor] = useState(null);
  const childRef = useRef(null);

  const getColorName = (hex) => {
    const found = colorArray.find((c) => c.color === hex);
    return found
      ? setCurrentWorker(found)
      : setCurrentWorker({
          id: "none",
          year: "none",
          name: "",
          color: hex,
          total_weightning: 0,
        });
  };

  const addColorModal = useAnchoredModalReanimated();

  useEffect(() => {
    if (addColorModal?.visible) {
      addColorModal.close();
    }
  }, [pathname]);
  return (
    <View
      style={{
        flexDirection: "row",
        height: 52 + insets.bottom,
        paddingBottom: insets.bottom,
        borderTopWidth: 1,
        borderColor: "#ddd",
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 28,
      }}
    >
      {isTabActive && !isAddOrDetailScreen && <ColorPaletteBarAlwayShow />}
      {isAddOrDetailScreen ? (
        <ColorPaletteBar addColorModal={addColorModal} />
      ) : (
        <View style={{ width: 28 }} />
      )}
      <TouchableOpacity
        hitSlop={10}
        onPress={() => {
          if (!isAddOrDetailScreen) {
            router.push("/add");
          } else {
            createTransaction();
          }
        }}
        style={{ marginLeft: "auto" }}
      >
        <BlurMaskActionIcon isAddOrDetailScreen={isAddOrDetailScreen} />
      </TouchableOpacity>
      {addColorModal.visible && (
        <Portal>
          <Animated.View
            style={[
              {
                position: "absolute",
                width: addColorModal.MAX_RADIUS * 2,
                height: addColorModal.MAX_RADIUS * 2,
                borderRadius: addColorModal.MAX_RADIUS,
                backgroundColor: "#00000022",
                left: addColorModal.SCREEN_WIDTH / 2 - addColorModal.MAX_RADIUS,
                top: addColorModal.SCREEN_HEIGHT / 2 - addColorModal.MAX_RADIUS,
              },
              addColorModal.backdropStyle,
            ]}
          >
            <Pressable
              onPress={() => addColorModal.close()}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                left: 0,
                backgroundColor: "#00000022",
              }}
            />
          </Animated.View>
          <View
            style={{
              flex: 1,
              backgroundColor: "transparent",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Animated.View
              style={[
                {
                  width: 260,
                  backgroundColor: "#fff",
                  borderRadius: 12,
                  padding: 16,
                  gap: 12,
                },
                addColorModal.animatedStyle,
              ]}
            >
              <Text style={{ fontWeight: "600", fontSize: 16 }}>
                Thêm màu mới
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginVertical: 8,
                }}
              >
                {PRESET_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => {
                      setTempColor(c);
                      getColorName(c);
                    }}
                  >
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: c,
                        borderWidth: 2,
                        borderColor: c === tempColor ? "#000" : c,
                      }}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <AddColorInput
                ref={childRef}
                currentWorker={currentWorker}
                amount={amount}
                onDelete={() => removeWorker(currentWorker.id)}
              />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  gap: 20,
                }}
              >
                <TouchableOpacity
                  onPress={() => {
                    addColorModal.close();
                  }}
                >
                  <Text>Huỷ</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (currentWorker.name == "") {
                      addWorker(childRef?.current.getValue(), tempColor, 0);
                    } else {
                      updateWorker(
                        currentWorker?.id,
                        childRef?.current.getValue(),
                      );
                    }
                  }}
                >
                  <Text style={{ fontWeight: "600" }}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </Portal>
      )}
    </View>
  );
}
