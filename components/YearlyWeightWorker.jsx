import { formatShortAmount, numberToWords, useColumnStore } from "@/context";
import { usePathname } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Keyboard,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    Easing,
    interpolate,
    LinearTransition,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import CustomKeypadAdvanced from "./CustomKeypadAdvanced";

const SUMMARY_COL_ID = "yearly_weight_summary";
const EXPANDED_BODY_HEIGHT = 116;

const evaluateThousandIfNeeded = (rawValue) => {
  const trimmed = String(rawValue ?? "")
    .trim()
    .toLowerCase();
  if (!trimmed || !trimmed.includes("k")) return null;

  const kCount = (trimmed.match(/k/g) || []).length;
  if (kCount !== 1) return null;

  const [beforeK, afterK = ""] = trimmed.split("k");
  if (!beforeK || !/^\d+$/.test(beforeK)) return null;
  if (afterK && !/^\d+$/.test(afterK)) return null;

  const baseNum = Number(beforeK);
  if (!Number.isFinite(baseNum)) return null;

  if (!afterK) {
    return baseNum * 1000;
  }

  const decimalValue = Number(`${beforeK}.${afterK}`);
  if (!Number.isFinite(decimalValue)) return null;
  return Math.round(decimalValue * 1000);
};

const parseNumericWeight = (rawWeight) => {
  if (typeof rawWeight === "number") {
    return Number.isFinite(rawWeight) ? rawWeight : 0;
  }
  if (!rawWeight) return 0;

  const normalized = String(rawWeight)
    .replace(",", ".")
    .match(/-?\d+(\.\d+)?/);
  if (!normalized) return 0;

  const num = Number(normalized[0]);
  return Number.isFinite(num) ? num : 0;
};

export default function YearlyWeighWorker({ totalWeight }) {
  const isActiveColumn = useColumnStore(
    (state) => state.activeColumnIndex === SUMMARY_COL_ID,
  );
  const setActiveColumn = useColumnStore((state) => state.setActiveColumn);
  const setKeyMode = useColumnStore((state) => state.setKeyMode);

  const [expanded, setExpanded] = useState(false);
  const [priceInput, setPriceInput] = useState("");
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const priceInputRef = useRef(null);
  const priceTimerRef = useRef(null);
  const latestPriceRef = useRef("");
  latestPriceRef.current = priceInput;

  const expandProgress = useSharedValue(0);

  useEffect(() => {
    expandProgress.value = withTiming(expanded ? 1 : 0, {
      duration: 280,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [expanded, expandProgress]);

  const expandBodyAnimStyle = useAnimatedStyle(() => ({
    height: interpolate(
      expandProgress.value,
      [0, 1],
      [0, EXPANDED_BODY_HEIGHT],
    ),
    opacity: interpolate(expandProgress.value, [0, 0.35, 1], [0, 0.4, 1]),
    transform: [
      {
        scaleY: interpolate(expandProgress.value, [0, 1], [0.92, 1]),
      },
    ],
  }));

  const clearPriceTimer = useCallback(() => {
    if (priceTimerRef.current) {
      clearTimeout(priceTimerRef.current);
      priceTimerRef.current = null;
    }
  }, []);

  const resolvePriceIfThousand = useCallback(() => {
    clearPriceTimer();
    const raw = latestPriceRef.current;
    if (!/k/i.test(raw)) return;

    const computed = evaluateThousandIfNeeded(raw);
    if (computed !== null) {
      const nextStr = String(computed);
      latestPriceRef.current = nextStr;
      setPriceInput(nextStr);
    }
  }, [clearPriceTimer]);

  const updatePriceValue = useCallback(
    (nextVal) => {
      setPriceInput(nextVal);
      latestPriceRef.current = nextVal;
      clearPriceTimer();

      if (/k/i.test(nextVal)) {
        priceTimerRef.current = setTimeout(() => {
          resolvePriceIfThousand();
        }, 3000);
      }
    },
    [clearPriceTimer, resolvePriceIfThousand],
  );

  const handleKeyPress = useCallback(
    (key) => {
      const currentVal = latestPriceRef.current || "";

      if (key === "k") {
        if (!currentVal || /k/i.test(currentVal)) return;
        updatePriceValue(`${currentVal}k`);
        return;
      }

      if (key === "." && currentVal.includes(".")) return;
      updatePriceValue(`${currentVal}${key}`);
    },
    [updatePriceValue],
  );

  const handleDelete = useCallback(() => {
    const currentVal = latestPriceRef.current || "";
    if (currentVal.length > 0) {
      updatePriceValue(currentVal.slice(0, -1));
    }
  }, [updatePriceValue]);

  const handleResetPrice = useCallback(() => {
    clearPriceTimer();
    latestPriceRef.current = "";
    setPriceInput("");
  }, [clearPriceTimer]);

  const handlePriceFocus = useCallback(() => {
    resolvePriceIfThousand();
    setActiveColumn(SUMMARY_COL_ID);
    Keyboard.dismiss();
    setKeyMode("thousand");
    setIsKeyboardVisible(true);
  }, [resolvePriceIfThousand, setActiveColumn, setKeyMode]);

  const hideKeyboard = useCallback(() => {
    resolvePriceIfThousand();
    setIsKeyboardVisible(false);
    if (priceInputRef.current) {
      priceInputRef.current.blur();
    }
  }, [resolvePriceIfThousand]);

  const handleToggleExpand = useCallback(() => {
    setExpanded((prev) => {
      const next = !prev;
      if (!next) {
        resolvePriceIfThousand();
        setIsKeyboardVisible(false);
        if (priceInputRef.current) {
          priceInputRef.current.blur();
        }
      }
      return next;
    });
  }, [resolvePriceIfThousand]);

  useEffect(() => {
    if (!isKeyboardVisible || !isActiveColumn) return;
    setKeyMode("thousand");
  }, [isKeyboardVisible, isActiveColumn, setKeyMode]);

  useEffect(() => {
    if (!isActiveColumn) {
      resolvePriceIfThousand();
      setIsKeyboardVisible(false);
    }
  }, [isActiveColumn, resolvePriceIfThousand]);

  const pathname = usePathname();
  useEffect(() => {
    resolvePriceIfThousand();
    setIsKeyboardVisible(false);
  }, [pathname, resolvePriceIfThousand]);

  useEffect(() => {
    return () => {
      clearPriceTimer();
    };
  }, [clearPriceTimer]);

  const parsedPrice = useMemo(() => {
    if (/k/i.test(priceInput)) {
      const converted = evaluateThousandIfNeeded(priceInput);
      return converted !== null ? converted : 0;
    }
    const num = Number(priceInput);
    return Number.isNaN(num) ? 0 : num;
  }, [priceInput]);

  const numericWeight = useMemo(
    () => parseNumericWeight(totalWeight),
    [totalWeight],
  );

  const totalAmount = useMemo(() => {
    if (!(parsedPrice > 0) || !(numericWeight > 0)) return 0;
    return Math.round(numericWeight * parsedPrice);
  }, [numericWeight, parsedPrice]);

  const formattedAmount = useMemo(
    () => totalAmount.toLocaleString("vi-VN"),
    [totalAmount],
  );

  const shortAmount = useMemo(
    () => (totalAmount > 0 ? formatShortAmount(totalAmount) : ""),
    [totalAmount],
  );

  const wordsAmount = useMemo(
    () => (totalAmount > 0 ? numberToWords(totalAmount) : ""),
    [totalAmount],
  );

  const isPriceFocused = isKeyboardVisible && isActiveColumn && expanded;

  return (
    <Animated.View
      layout={LinearTransition.duration(260)}
      style={{
        zIndex: 1,
        backgroundColor: "rgba(255, 255, 255, 0.88)",
        borderBottomWidth: 1,
        borderBottomColor: "#e1e4e8",
        paddingHorizontal: 20,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 15, color: "#555", fontWeight: "600" }}>
          Tổng sản lượng năm:
        </Text>

        <TouchableOpacity
          onPress={handleToggleExpand}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 12, right: 8 }}
        >
          <Text style={{ fontSize: 18, fontWeight: "bold", color: "#333" }}>
            {totalWeight}
          </Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        pointerEvents={expanded ? "auto" : "none"}
        style={[
          {
            overflow: "hidden",
            justifyContent: "center",
          },
          expandBodyAnimStyle,
        ]}
      >
        <View
          style={{
            paddingTop: 10,
            gap: 6,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 14, color: "#555", fontWeight: "600" }}>
              Giá:
            </Text>

            <TextInput
              ref={priceInputRef}
              onFocus={handlePriceFocus}
              placeholder="Nhập giá (17k,1k5)"
              placeholderTextColor="#aaa"
              value={priceInput}
              showSoftInputOnFocus={false}
              contextMenuHidden={true}
              selectTextOnFocus={false}
              caretHidden={true}
              textAlign="right"
              style={{
                width: 170,
                height: 30,
                paddingHorizontal: 10,
                paddingTop: 0,
                paddingBottom: 0,
                borderWidth: 2,
                borderColor: isPriceFocused ? "#333" : "#dfe3e6",
                borderRadius: 10,
                fontSize: 15,
                backgroundColor: "#fff",
                color: "#333333",
                fontWeight: "600",
              }}
            />
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              backgroundColor: "#e6f4ea",
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 10,
            }}
          >
            <View style={{ alignItems: "center", flex: 1 }}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "#137333" }}
              >
                {formattedAmount}
              </Text>
              {totalAmount > 0 && (
                <Text
                  numberOfLines={2}
                  style={{ fontSize: 11, color: "#137333", fontWeight: "600" }}
                >
                  {wordsAmount}
                </Text>
              )}
            </View>
          </View>
        </View>
      </Animated.View>

      {isKeyboardVisible && isActiveColumn && expanded && (
        <CustomKeypadAdvanced
          onKeyPress={handleKeyPress}
          onDelete={handleDelete}
          onPrevInput={hideKeyboard}
          onNextInput={hideKeyboard}
          onHideKeyboard={hideKeyboard}
          isReset={handleResetPrice}
          isKeyboardVisible={isKeyboardVisible}
          setIsKeyboardVisible={setIsKeyboardVisible}
        />
      )}
    </Animated.View>
  );
}
