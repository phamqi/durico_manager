import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { useWindowDimensions } from "react-native";
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export function useAddScreenEnterAnimation() {
  const { width } = useWindowDimensions();
  const router = useRouter();

  const translateX = useSharedValue(width);

  useFocusEffect(
    useCallback(() => {
      translateX.value = width;
      translateX.value = withTiming(0, { duration: 300 });
    }, [width, translateX]),
  );

  const navigateBack = useCallback(() => {
    try {
      router.back();
    } catch {
      router.replace("/");
    }
  }, [router]);

  const handleBack = useCallback(() => {
    translateX.value = withTiming(width, { duration: 250 }, (finished) => {
      if (finished) {
        runOnJS(navigateBack)();
      }
    });
  }, [width, translateX, navigateBack]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return { animatedStyle, handleBack };
}
