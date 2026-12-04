import {
  formatShortAmount,
  numberToWords,
  useColumnStore,
  useColumnSumStore,
} from "@/context";
import { usePathname } from "expo-router";
import {
  ChevronsLeftRight,
  ChevronsRightLeft,
  RotateCcw,
} from "lucide-react-native";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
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

const EDITABLE_ROWS = [
  { key: "tare", label: "trừ bì", title: "Trừ bì:" },
  { key: "price", label: "giá", title: "Giá:" },
];
const DIVISOR_CYCLE = [10, 100, 1];
const TARE_SCALE = 1000;

const MENU_CLOSED_WIDTH = 28;
const MENU_CLOSED_HEIGHT = 16;
const MENU_OPEN_WIDTH = 66;
const MENU_OPEN_HEIGHT = 30;

const BTN_CLOSED_SIZE = 0;
const BTN_OPEN_SIZE = 23;
const BTN_GAP = 7;

const roundClean = (num) => Number(Number(num || 0).toFixed(4));

const getNextDivisor = (current) => {
  const idx = DIVISOR_CYCLE.indexOf(current);
  if (idx === -1) return 10;
  return DIVISOR_CYCLE[(idx + 1) % DIVISOR_CYCLE.length];
};

const formatDividedTotal = (rawTotal, divisor) => {
  const safeTotal = Number(rawTotal) || 0;
  const safeDivisor = divisor || 1;
  return roundClean(safeTotal / safeDivisor);
};

const evaluateMultiplyIfNeeded = (rawValue) => {
  const trimmed = String(rawValue ?? "").trim();
  if (!trimmed || !/[xX*]/.test(trimmed)) return null;

  const parts = trimmed.split(/[xX*]/);
  if (parts.some((p) => p === "")) return null;

  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => Number.isNaN(n) || !Number.isFinite(n))) return null;

  return roundClean(nums.reduce((acc, n) => acc * n, 1));
};

const parseRawTareNumber = (rawValue) => {
  const trimmed = String(rawValue ?? "").trim();
  if (!trimmed) return null;

  if (/[xX*]/.test(trimmed)) {
    return evaluateMultiplyIfNeeded(trimmed);
  }

  if (trimmed.endsWith(".")) return null;

  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num)) return null;
  return roundClean(num);
};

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

const SumResultSection = memo(function SumResultSection({
  isCompact,
  divisor,
  onCycleDivisor,
}) {
  const sumsByCol = useColumnSumStore((state) => state.sumsByCol);
  const grandTotal = useMemo(
    () =>
      Object.values(sumsByCol).reduce(
        (acc, val) => acc + (Number(val) || 0),
        0,
      ),
    [sumsByCol],
  );
  const scaledTotal = useMemo(
    () => formatDividedTotal(grandTotal, divisor),
    [grandTotal, divisor],
  );

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onCycleDivisor}
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: "#DFE3E6",
        borderRadius: 10,
        alignItems: "center",
        paddingHorizontal: 5,
        marginBottom: 4,
        height: 28,
      }}
    >
      {!isCompact && (
        <Text style={{ textAlign: "center", fontSize: 14 }}>
          Tổng: (/{divisor})
        </Text>
      )}
      <TextInput
        style={{
          flex: 1,
          height: 25,
          borderWidth: 2,
          borderColor: "transparent",
          borderRadius: 10,
          paddingBottom: 0,
          paddingTop: 0,
          fontSize: 16,
          backgroundColor: "#DFE3E6",
          color: "#333333",
          fontWeight: "500",
        }}
        value={String(scaledTotal)}
        showSoftInputOnFocus={false}
        contextMenuHidden={true}
        selectTextOnFocus={false}
        caretHidden={true}
        textAlign={!isCompact ? "right" : "left"}
        editable={false}
        pointerEvents="none"
      />
      {isCompact && (
        <Text style={{ fontSize: 11, color: "#555", fontWeight: "600" }}>
          /{divisor}
        </Text>
      )}
    </TouchableOpacity>
  );
});

const NetWeightResultSection = memo(function NetWeightResultSection({
  isCompact,
  parsedTare,
  divisor,
}) {
  const sumsByCol = useColumnSumStore((state) => state.sumsByCol);
  const grandTotal = useMemo(
    () =>
      Object.values(sumsByCol).reduce(
        (acc, val) => acc + (Number(val) || 0),
        0,
      ),
    [sumsByCol],
  );
  const scaledTotal = useMemo(
    () => formatDividedTotal(grandTotal, divisor),
    [grandTotal, divisor],
  );
  const netWeight = useMemo(() => {
    return Math.max(0, roundClean(scaledTotal - parsedTare));
  }, [scaledTotal, parsedTare]);

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: "#DFE3E6",
        borderRadius: 10,
        alignItems: "center",
        paddingHorizontal: 5,
        marginBottom: 4,
        height: 28,
      }}
    >
      {!isCompact && <Text>Khối lượng tịnh:</Text>}
      <TextInput
        style={{
          height: 25,
          borderWidth: 2,
          borderColor: "transparent",
          borderRadius: 10,
          paddingBottom: 0,
          paddingTop: 0,
          fontSize: 16,
          backgroundColor: "#DFE3E6",
          color: "#333333",
          fontWeight: "500",
        }}
        value={String(netWeight)}
        showSoftInputOnFocus={false}
        contextMenuHidden={true}
        selectTextOnFocus={false}
        caretHidden={true}
        textAlign={!isCompact ? "right" : "left"}
        editable={false}
      />
    </View>
  );
});

const FinalResultSection = memo(function FinalResultSection({
  parsedTare,
  parsedPrice,
  isCompact,
  divisor,
}) {
  const sumsByCol = useColumnSumStore((state) => state.sumsByCol);
  const grandTotal = useMemo(
    () =>
      Object.values(sumsByCol).reduce(
        (acc, val) => acc + (Number(val) || 0),
        0,
      ),
    [sumsByCol],
  );
  const scaledTotal = useMemo(
    () => formatDividedTotal(grandTotal, divisor),
    [grandTotal, divisor],
  );
  const netWeight = useMemo(() => {
    return Math.max(0, roundClean(scaledTotal - parsedTare));
  }, [scaledTotal, parsedTare]);

  const finalResult = useMemo(() => {
    const num = parsedPrice > 0 ? Math.round(netWeight * parsedPrice) : 0;
    if (isCompact) {
      return formatShortAmount(num);
    }
    return numberToWords(num);
  }, [netWeight, parsedPrice, isCompact]);

  const formattedFinalResult = useMemo(() => {
    const num = parsedPrice > 0 ? Math.round(netWeight * parsedPrice) : 0;
    return num.toLocaleString("vi-VN");
  }, [netWeight, parsedPrice]);

  return (
    <>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "bold",
          color: "#333",
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        {formattedFinalResult}
      </Text>
      <View
        style={{
          marginTop: 4,
          padding: 3,
          borderRadius: 6,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: "bold",
            color: "#137333",
          }}
        >
          {finalResult}
        </Text>
      </View>
    </>
  );
});

const ColumnSumCard = ({ rowWidth = 0, handleResetColumn }) => {
  const colIdx = "sum";
  const formSum = useColumnSumStore((state) => state.formSum);
  const setFormSumField = useColumnSumStore((state) => state.setFormSumField);
  const resetFormSum = useColumnSumStore((state) => state.resetFormSum);

  const isActiveColumn = useColumnStore(
    (state) => state.activeColumnIndex === colIdx,
  );
  const setActiveColumn = useColumnStore((state) => state.setActiveColumn);
  const setKeyMode = useColumnStore((state) => state.setKeyMode);

  const [activeInputIdx, setActiveInputIdx] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(true);
  const [totalDivisor, setTotalDivisor] = useState(10);
  const inputRefs = useRef({});

  const openProgress = useSharedValue(0);
  const scaleProgress = useSharedValue(1);

  const tareTimerRef = useRef(null);
  const isTareScaledRef = useRef(false);
  const justExpandedTareRef = useRef(false);
  const latestTareRef = useRef("");
  latestTareRef.current = formSum.tare;

  const priceTimerRef = useRef(null);
  const latestPriceRef = useRef("");
  latestPriceRef.current = formSum.price;

  const activeRow = EDITABLE_ROWS[activeInputIdx] ?? EDITABLE_ROWS[0];

  const handleCycleDivisor = useCallback(() => {
    setTotalDivisor((prev) => getNextDivisor(prev));
  }, []);

  useEffect(() => {
    if (!isKeyboardVisible || !isActiveColumn) return;
    setKeyMode(activeRow?.key === "tare" ? "multiply" : "thousand");
  }, [isKeyboardVisible, isActiveColumn, activeRow?.key, setKeyMode]);

  const clearTareTimer = useCallback(() => {
    if (tareTimerRef.current) {
      clearTimeout(tareTimerRef.current);
      tareTimerRef.current = null;
    }
  }, []);

  const clearPriceTimer = useCallback(() => {
    if (priceTimerRef.current) {
      clearTimeout(priceTimerRef.current);
      priceTimerRef.current = null;
    }
  }, []);

  const runTareTransform = useCallback(() => {
    clearTareTimer();
    justExpandedTareRef.current = false;
    if (isTareScaledRef.current) return;

    const raw = String(latestTareRef.current ?? "").trim();
    if (!raw) return;

    const rawNum = parseRawTareNumber(raw);
    if (rawNum === null || rawNum <= 0) return;

    const scaledStr = String(roundClean(rawNum / TARE_SCALE));
    isTareScaledRef.current = true;
    latestTareRef.current = scaledStr;
    setFormSumField("tare", scaledStr);
  }, [clearTareTimer, setFormSumField]);

  const scheduleTareTimer = useCallback(
    (val) => {
      clearTareTimer();
      if (isTareScaledRef.current) return;

      const trimmed = String(val ?? "").trim();
      if (!trimmed) return;

      const rawNum = parseRawTareNumber(trimmed);
      if (rawNum === null || rawNum <= 0) return;

      tareTimerRef.current = setTimeout(() => {
        tareTimerRef.current = null;
        runTareTransform();
      }, 2000);
    },
    [clearTareTimer, runTareTransform],
  );

  const handleTareFocusCountdown = useCallback(() => {
    clearTareTimer();

    const currentRaw = String(
      useColumnSumStore.getState().formSum.tare ?? latestTareRef.current ?? "",
    ).trim();

    let nextRaw = currentRaw;
    if (isTareScaledRef.current && currentRaw && !/[xX*]/.test(currentRaw)) {
      const num = Number(currentRaw);
      if (!Number.isNaN(num) && Number.isFinite(num) && num > 0) {
        nextRaw = String(roundClean(num * TARE_SCALE));
        isTareScaledRef.current = false;
        justExpandedTareRef.current = true;
        latestTareRef.current = nextRaw;
        setFormSumField("tare", nextRaw);
      }
    }

    scheduleTareTimer(nextRaw);
  }, [clearTareTimer, scheduleTareTimer, setFormSumField]);

  const handleTareBlur = useCallback(() => {
    if (justExpandedTareRef.current) {
      justExpandedTareRef.current = false;
      return;
    }
    clearTareTimer();
    if (!isTareScaledRef.current) {
      runTareTransform();
    }
  }, [clearTareTimer, runTareTransform]);

  const resolvePriceIfThousand = useCallback(() => {
    clearPriceTimer();
    const raw = latestPriceRef.current;
    if (!/k/i.test(raw)) return;

    const computed = evaluateThousandIfNeeded(raw);
    if (computed !== null) {
      const nextStr = String(computed);
      latestPriceRef.current = nextStr;
      setFormSumField("price", nextStr);
    }
  }, [clearPriceTimer, setFormSumField]);

  const flushPendingConversions = useCallback(() => {
    runTareTransform();
    resolvePriceIfThousand();
  }, [runTareTransform, resolvePriceIfThousand]);

  const updateActiveValue = useCallback(
    (nextVal) => {
      const key = activeRow?.key;
      if (!key) return;

      setFormSumField(key, nextVal);

      if (key === "tare") {
        isTareScaledRef.current = false;
        justExpandedTareRef.current = false;
        latestTareRef.current = nextVal;
        scheduleTareTimer(nextVal);
      } else if (key === "price") {
        latestPriceRef.current = nextVal;
        clearPriceTimer();

        if (/k/i.test(nextVal)) {
          priceTimerRef.current = setTimeout(() => {
            resolvePriceIfThousand();
          }, 2000);
        }
      }
    },
    [
      activeRow,
      clearPriceTimer,
      resolvePriceIfThousand,
      scheduleTareTimer,
      setFormSumField,
    ],
  );

  const handleKeyPress = useCallback(
    (num) => {
      const key = activeRow?.key;
      if (!key || num == null) return;
      const strKey = String(num);
      const currentVal = useColumnSumStore.getState().formSum[key] || "";

      if (strKey === "x" || strKey === "*") {
        if (key !== "tare") return;
        if (!currentVal || /[xX*]$/.test(currentVal)) return;
        updateActiveValue(`${currentVal}x`);
        return;
      }

      if (strKey.toLowerCase() === "k") {
        if (key !== "price") return;
        if (!currentVal || /k/i.test(currentVal)) return;
        updateActiveValue(`${currentVal}k`);
        return;
      }

      if (strKey === ".") {
        const lastSegment = currentVal.split(/[xXkK*]/).pop() || "";
        if (lastSegment.includes(".")) return;
        if (!lastSegment) {
          updateActiveValue(`${currentVal}0.`);
          return;
        }
      }

      updateActiveValue(`${currentVal}${strKey}`);
    },
    [activeRow, updateActiveValue],
  );

  const handleDelete = useCallback(() => {
    const key = activeRow?.key;
    if (!key) return;
    const currentVal = useColumnSumStore.getState().formSum[key] || "";
    if (currentVal.length > 0) {
      updateActiveValue(currentVal.slice(0, -1));
    }
  }, [activeRow, updateActiveValue]);

  const handleResetForm = useCallback(() => {
    handleResetColumn?.();
    clearTareTimer();
    clearPriceTimer();
    isTareScaledRef.current = false;
    justExpandedTareRef.current = false;
    latestTareRef.current = "";
    latestPriceRef.current = "";
    resetFormSum();
  }, [clearPriceTimer, clearTareTimer, resetFormSum, handleResetColumn]);

  useEffect(() => {
    return () => {
      clearTareTimer();
      clearPriceTimer();
    };
  }, [clearPriceTimer, clearTareTimer]);

  const showKeyboard = useCallback(() => {
    setIsKeyboardVisible(true);
  }, []);

  const focusInputAt = useCallback(
    (idx) => {
      const clampedIdx = Math.max(0, Math.min(idx, EDITABLE_ROWS.length - 1));
      const targetRow = EDITABLE_ROWS[clampedIdx];

      if (targetRow?.key === "price") {
        runTareTransform();
      } else if (targetRow?.key === "tare") {
        resolvePriceIfThousand();
      }

      setActiveInputIdx(clampedIdx);

      if (targetRow?.key === "tare") {
        handleTareFocusCountdown();
      }

      if (targetRow?.key && inputRefs.current[targetRow.key]) {
        inputRefs.current[targetRow.key].focus();
      }
    },
    [handleTareFocusCountdown, resolvePriceIfThousand, runTareTransform],
  );

  const handleInputFocus = useCallback(
    (idx) => {
      Keyboard.dismiss();
      const targetRow = EDITABLE_ROWS[idx];

      if (targetRow?.key === "price") {
        runTareTransform();
      } else if (targetRow?.key === "tare") {
        resolvePriceIfThousand();
      }

      setActiveColumn(colIdx);
      showKeyboard();
      setActiveInputIdx(idx);

      if (targetRow?.key === "tare") {
        handleTareFocusCountdown();
      }
    },
    [
      handleTareFocusCountdown,
      resolvePriceIfThousand,
      runTareTransform,
      setActiveColumn,
      showKeyboard,
    ],
  );

  const hideKeyboard = useCallback(() => {
    flushPendingConversions();
    const currentKey = activeRow?.key;
    if (currentKey && inputRefs.current[currentKey]) {
      inputRefs.current[currentKey].blur();
    }
  }, [activeRow, flushPendingConversions]);

  const handlePrevInput = useCallback(() => {
    if (activeInputIdx > 0) {
      focusInputAt(activeInputIdx - 1);
    }
  }, [activeInputIdx, focusInputAt]);

  const handleNextInput = useCallback(() => {
    if (activeInputIdx < EDITABLE_ROWS.length - 1) {
      focusInputAt(activeInputIdx + 1);
    }
  }, [activeInputIdx, focusInputAt]);

  const pathname = usePathname();
  useEffect(() => {
    flushPendingConversions();
    setIsKeyboardVisible(false);
  }, [pathname, flushPendingConversions]);

  useEffect(() => {
    if (!isActiveColumn) {
      flushPendingConversions();
      setIsKeyboardVisible(false);
    }
  }, [flushPendingConversions, isActiveColumn]);

  const parsedTare = useMemo(() => {
    const raw = formSum.tare;
    if (/[xX*]/.test(raw)) {
      const multiplied = evaluateMultiplyIfNeeded(raw);
      return multiplied !== null ? multiplied : 0;
    }
    const num = Number(raw);
    return Number.isNaN(num) ? 0 : roundClean(num);
  }, [formSum.tare]);

  const parsedPrice = useMemo(() => {
    const raw = formSum.price;
    if (/k/i.test(raw)) {
      const converted = evaluateThousandIfNeeded(raw);
      return converted !== null ? converted : 0;
    }
    const num = Number(raw);
    return Number.isNaN(num) ? 0 : num;
  }, [formSum.price]);

  const renderEditableRow = (row, rowIdx) => {
    const displayValue = formSum[row.key] ?? "";
    const isActive =
      isKeyboardVisible && isActiveColumn && activeInputIdx === rowIdx;

    return (
      <View
        key={row.key}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          borderRadius: 10,
          alignItems: "center",
          marginBottom: 4,
        }}
      >
        {!isCompact && <Text style={{ paddingLeft: 5 }}>{row.title}</Text>}
        <TextInput
          ref={(el) => {
            inputRefs.current[row.key] = el;
          }}
          onFocus={() => handleInputFocus(rowIdx)}
          onBlur={row.key === "tare" ? handleTareBlur : undefined}
          style={{
            width: !isCompact ? "40%" : "100%",
            height: 28,
            paddingHorizontal: 5,
            borderWidth: 2,
            borderColor: isActive ? "#333" : "transparent",
            borderRadius: 10,
            paddingBottom: 0,
            paddingTop: 0,
            fontSize: 16,
            backgroundColor: "#fff",
            color: "#333333",
            fontWeight: "500",
          }}
          placeholder={`Nhập ${row.label}`}
          placeholderTextColor="#aaa"
          value={displayValue}
          showSoftInputOnFocus={false}
          contextMenuHidden={true}
          selectTextOnFocus={false}
          caretHidden={true}
          textAlign={!isCompact ? "right" : "left"}
        />
      </View>
    );
  };

  useEffect(() => {
    openProgress.value = withTiming(menuOpen ? 1 : 0, {
      duration: 350,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [menuOpen, openProgress]);

  useEffect(() => {
    scaleProgress.value = withTiming(isCompact ? 1 : 0, {
      duration: 280,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [isCompact, scaleProgress]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    width: interpolate(
      openProgress.value,
      [0, 1],
      [MENU_CLOSED_WIDTH, MENU_OPEN_WIDTH],
    ),
    height: interpolate(
      openProgress.value,
      [0, 1],
      [MENU_CLOSED_HEIGHT, MENU_OPEN_HEIGHT],
    ),
  }));

  const dotsAnimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(openProgress.value, [0, 0.45], [1, 0]),
    width: interpolate(openProgress.value, [0, 1], [20, 0]),
    transform: [{ scale: interpolate(openProgress.value, [0, 1], [1, 0.3]) }],
  }));

  const firstButtonAnimStyle = useAnimatedStyle(() => {
    const size = interpolate(
      openProgress.value,
      [0, 1],
      [BTN_CLOSED_SIZE, BTN_OPEN_SIZE],
    );
    return {
      width: size,
      height: size,
      borderRadius: size / 2,
      opacity: openProgress.value,
      transform: [{ scale: interpolate(openProgress.value, [0, 1], [0.4, 1]) }],
    };
  });

  const actionButtonAnimStyle = useAnimatedStyle(() => {
    const size = interpolate(
      openProgress.value,
      [0, 1],
      [BTN_CLOSED_SIZE, BTN_OPEN_SIZE],
    );
    return {
      width: size,
      height: size,
      borderRadius: size / 2,
      marginLeft: interpolate(openProgress.value, [0, 1], [0, BTN_GAP]),
      opacity: openProgress.value,
      transform: [{ scale: interpolate(openProgress.value, [0, 1], [0.4, 1]) }],
    };
  });

  const cardWidthAnimStyle = useAnimatedStyle(() => {
    if (!rowWidth) return {};
    return {
      width: interpolate(
        scaleProgress.value,
        [0, 1],
        [rowWidth, Math.floor(rowWidth * 0.48)],
      ),
    };
  });

  const handleRefreshCurrentColumn = () => {
    setMenuOpen(false);
    clearTareTimer();
    clearPriceTimer();
    isTareScaledRef.current = false;
    justExpandedTareRef.current = false;
    latestTareRef.current = "";
    latestPriceRef.current = "";
    resetFormSum();
  };

  const handleScaleSumColumn = () => {
    setIsCompact((prev) => !prev);
    setMenuOpen(false);
  };
  const addColumn = () => {};

  return (
    <Animated.View
      layout={LinearTransition.duration(260)}
      style={[
        {
          width: isCompact ? "48%" : "100%",
          marginBottom: 10,
        },
        cardWidthAnimStyle,
      ]}
    >
      <View
        style={{
          width: "100%",
          height: 248,
          backgroundColor: "#fff",
          borderRadius: 18,
          padding: 12,
          borderWidth: 1,
          borderColor: "#e1e4e8",
          elevation: 2,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
          marginBottom: 10,
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {menuOpen && (
          <Pressable
            onPress={() => setMenuOpen(false)}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 0,
              left: 0,
              backgroundColor: "rgba(0,0,0, 0.2)",
              zIndex: 10,
            }}
          />
        )}
        <View
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 20,
          }}
        >
          <Animated.View
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#dfe3e6b1",
                borderRadius: 14,
                overflow: "hidden",
                paddingHorizontal: 4,
              },
              containerAnimStyle,
            ]}
          >
            <Animated.View
              pointerEvents={menuOpen ? "none" : "auto"}
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                },
                dotsAnimStyle,
              ]}
            >
              <TouchableOpacity
                onPress={() => setMenuOpen(true)}
                hitSlop={15}
                activeOpacity={0.7}
                style={{
                  width: "100%",
                  height: 20,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 2.5,
                    backgroundColor: "#2b9a50",
                  }}
                />
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 2.5,
                    backgroundColor: "#72bfff",
                  }}
                />
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              pointerEvents={menuOpen ? "auto" : "none"}
              style={[
                {
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#2b9a50",
                  overflow: "hidden",
                },
                firstButtonAnimStyle,
              ]}
            >
              <TouchableOpacity
                onPress={handleScaleSumColumn}
                hitSlop={{ top: 6, bottom: 6, left: 15, right: 0 }}
                activeOpacity={0.75}
                style={{
                  width: "100%",
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isCompact ? (
                  <ChevronsLeftRight size={16} color="#333" strokeWidth={3.5} />
                ) : (
                  <ChevronsRightLeft size={16} color="#333" strokeWidth={3.5} />
                )}
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              pointerEvents={menuOpen ? "auto" : "none"}
              style={[
                {
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#72bfff",
                  overflow: "hidden",
                },
                actionButtonAnimStyle,
              ]}
            >
              <TouchableOpacity
                onPress={handleRefreshCurrentColumn}
                hitSlop={{ top: 6, bottom: 6, left: 0, right: 15 }}
                activeOpacity={0.75}
                style={{
                  width: "100%",
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RotateCcw size={16} color="#333" strokeWidth={3.5} />
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>

        <Text
          style={{
            fontSize: 14,
            fontWeight: "bold",
            color: "#333",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Tong
        </Text>
        <SumResultSection
          isCompact={isCompact}
          divisor={totalDivisor}
          onCycleDivisor={handleCycleDivisor}
        />

        {renderEditableRow(EDITABLE_ROWS[0], 0)}

        <NetWeightResultSection
          isCompact={isCompact}
          parsedTare={parsedTare}
          divisor={totalDivisor}
        />
        {renderEditableRow(EDITABLE_ROWS[1], 1)}
        <FinalResultSection
          isCompact={isCompact}
          parsedTare={parsedTare}
          parsedPrice={parsedPrice}
          divisor={totalDivisor}
        />
      </View>

      {isKeyboardVisible && isActiveColumn && (
        <CustomKeypadAdvanced
          onKeyPress={handleKeyPress}
          onDelete={handleDelete}
          onPrevInput={handlePrevInput}
          onNextInput={handleNextInput}
          onHideKeyboard={hideKeyboard}
          isReset={handleResetForm}
          isKeyboardVisible={isKeyboardVisible}
          setIsKeyboardVisible={setIsKeyboardVisible}
          isAdColumn={addColumn}
        />
      )}
    </Animated.View>
  );
};

export default memo(ColumnSumCard);
