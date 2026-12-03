import {
  Blur,
  Canvas,
  Text as SkiaText,
  useFont,
} from "@shopify/react-native-skia";
import { useEffect, useMemo } from "react";
import { TouchableOpacity, View } from "react-native";
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useWorkerStore } from "../context";

const MAX_BLUR = 5;
const TEXT_X = 2;

export default function ColorPaletteName() {
  const colorArray = useWorkerStore((state) => state.colorArray);
  const currentWorker = useWorkerStore((state) => state.currentWorker);
  const setCurrentWorker = useWorkerStore((state) => state.setCurrentWorker);

  const font = useFont(require("../assets/fonts/NotoSans-Regular.ttf"), 16);

  const workerKey = `${currentWorker?.id ?? ""}-${currentWorker?.name ?? ""}`;
  const displayName = currentWorker?.name || "Chưa chọn";

  const blurProgress = useSharedValue(1);

  useEffect(() => {
    blurProgress.value = withSequence(
      withTiming(1, { duration: 120, easing: Easing.out(Easing.ease) }),
      withTiming(0, { duration: 260, easing: Easing.inOut(Easing.ease) }),
    );
  }, [workerKey, blurProgress]);

  const blurValue = useDerivedValue(() => blurProgress.value * MAX_BLUR);

  const handleNextWorker = () => {
    if (!Array.isArray(colorArray) || colorArray.length === 0) return;

    const currentIndex = colorArray.findIndex(
      (item) => item.id === currentWorker?.id,
    );
    const nextIndex =
      currentIndex >= 0 ? (currentIndex + 1) % colorArray.length : 0;

    setCurrentWorker(colorArray[nextIndex]);
  };

  const textWidth = useMemo(() => {
    if (!font) return 60;
    const measured = font.measureText(displayName)?.width ?? 40;
    return Math.max(24, Math.ceil(measured + TEXT_X + MAX_BLUR * 2 + 2));
  }, [font, displayName]);

  const canvasHeight = 28;
  const textY = 25;

  return (
    <TouchableOpacity
      onPress={handleNextWorker}
      hitSlop={{ right: 20, top: 5, bottom: 5 }}
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: canvasHeight,
        paddingLeft: 8,
        paddingRight: 10,
      }}
    >
      <View style={{ width: textWidth, height: canvasHeight }}>
        <Canvas style={{ width: textWidth, height: canvasHeight }}>
          {font && (
            <SkiaText
              x={TEXT_X}
              y={textY}
              text={displayName}
              font={font}
              color="#333333"
            >
              <Blur blur={blurValue} />
            </SkiaText>
          )}
        </Canvas>
      </View>
    </TouchableOpacity>
  );
}
