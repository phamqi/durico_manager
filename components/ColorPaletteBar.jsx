import { DEFAULT_WORKER_COLOR } from "@/constants";
import { Blur, Canvas, Circle } from "@shopify/react-native-skia";
import { Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import Animated, {
  FadeIn,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useWorkerStore } from "../context";
import ColorPaletteName from "./ColorPaletteName";

export default function ColorPaletteBar({ addColorModal }) {
  const colorArray = useWorkerStore.getState().colorArray;
  const currentWorker = useWorkerStore((state) => state.currentWorker);
  const setCurrentWorker = useWorkerStore((state) => state.setCurrentWorker);
  const [isOpen, setIsOpen] = useState(false);

  const scaleXAnim = useSharedValue(0);
  const opacityAnim = useSharedValue(0);
  const progressAnim = useSharedValue(0);

  const INITIAL_BLUR = 5;
  const blurAnim = useSharedValue(INITIAL_BLUR);
  const canvasSize = 44;
  const center = canvasSize / 2;
  const activeColor = currentWorker?.color || DEFAULT_WORKER_COLOR;
  useEffect(() => {
    blurAnim.value = withTiming(0, { duration: 300 });
  }, []);
  useEffect(() => {
    blurAnim.value = withSequence(
      withTiming(INITIAL_BLUR, { duration: 240 }),
      withTiming(0, { duration: 240 }),
    );
  }, [activeColor]);
  const togglePalette = () => {
    blurAnim.value = withSequence(
      withTiming(5, { duration: 150 }),
      withTiming(0, { duration: 220 }),
    );

    if (isOpen) {
      opacityAnim.value = withTiming(0, { duration: 200 });
      progressAnim.value = withTiming(0, { duration: 250 });
      scaleXAnim.value = withTiming(
        0,
        {
          damping: 30,
          stiffness: 250,
        },
        (isFinished) => {
          if (isFinished) {
            runOnJS(setIsOpen)(false);
          }
        },
      );
    } else {
      setIsOpen(true);
      scaleXAnim.value = withSpring(1, { damping: 40, stiffness: 250 });
      opacityAnim.value = withTiming(1, { duration: 300 });
      progressAnim.value = withTiming(1, { duration: 450 });
    }
  };

  const mainButtonAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progressAnim.value,
      [0, 1],
      ["transparent", "#e4dada"],
    ),
    borderTopRightRadius: interpolate(progressAnim.value, [0, 1], [20, 0]),
    borderBottomRightRadius: interpolate(progressAnim.value, [0, 1], [20, 0]),
  }));

  const paletteAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: scaleXAnim.value }],
    opacity: opacityAnim.value,
    backgroundColor: interpolateColor(
      progressAnim.value,
      [0, 1],
      ["transparent", "#e4dada"],
    ),
  }));

  const innerButtonOpacityStyle = useAnimatedStyle(() => ({
    opacity: opacityAnim.value,
  }));

  return (
    <View
      style={{
        position: "relative",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 20,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Animated.View
          ref={addColorModal.anchorRef}
          entering={FadeIn.duration(350)}
          style={[
            {
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderTopLeftRadius: 20,
              borderBottomLeftRadius: 20,
              overflow: "visible",
            },
            mainButtonAnimatedStyle,
          ]}
        >
          <TouchableOpacity
            onPress={togglePalette}
            hitSlop={{ left: 10, top: 5, bottom: 5, right: 0 }}
            activeOpacity={0.85}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Canvas
              pointerEvents="none"
              style={{
                width: canvasSize,
                height: canvasSize,
                position: "absolute",
              }}
            >
              <Circle cx={center} cy={center} r={14} color={activeColor}>
                <Blur blur={blurAnim} />
              </Circle>
            </Canvas>
          </TouchableOpacity>
        </Animated.View>

        {isOpen && (
          <Animated.View
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                paddingRight: 8,
                paddingVertical: 6,
                borderTopRightRadius: 20,
                borderBottomRightRadius: 20,
                borderTopLeftRadius: 0,
                borderBottomLeftRadius: 0,
                gap: 8,
                overflow: "hidden",
                transformOrigin: "left",
              },
              paletteAnimatedStyle,
            ]}
          >
            <Animated.View
              style={[
                { flexDirection: "row", alignItems: "center", gap: 8 },
                innerButtonOpacityStyle,
              ]}
            >
              {colorArray.map(
                (c, i) =>
                  c.color !== currentWorker?.color && (
                    <TouchableOpacity
                      key={c.id || i}
                      onPress={() => {
                        setCurrentWorker(c);
                        togglePalette();
                      }}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: c.color,
                      }}
                    />
                  ),
              )}
              <View>
                <TouchableOpacity
                  onPress={() => {
                    togglePalette();
                    addColorModal.open();
                  }}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#fff",
                  }}
                >
                  <Plus size={16} color="#333" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        )}
      </View>
      {!isOpen && <ColorPaletteName />}
    </View>
  );
}
