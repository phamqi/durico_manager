import { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const START_YEAR = 2026;
const ITEM_HEIGHT = 40;

export default function YearSelectPicker({ selectedYear, onSelectYear }) {
  const currentYear = new Date().getFullYear();
  const endYear = Math.max(START_YEAR, currentYear + 2);

  const yearOptions = useMemo(() => {
    const list = [];
    for (let y = START_YEAR; y <= endYear; y += 1) {
      list.push(y);
    }
    return list;
  }, [endYear]);

  const activeYear = yearOptions.includes(selectedYear)
    ? selectedYear
    : yearOptions[0];

  const [showYearModal, setShowYearModal] = useState(false);
  const [yearBtnLayout, setYearBtnLayout] = useState(null);
  const yearBtnRef = useRef(null);
  const scrollRef = useRef(null);

  const popupScale = useRef(new Animated.Value(0.1)).current;
  const popupOpacity = useRef(new Animated.Value(0)).current;
  const btnScaleX = useRef(new Animated.Value(1)).current;
  const btnScaleY = useRef(new Animated.Value(1)).current;
  const btnOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!showYearModal) return;
    const idx = yearOptions.indexOf(activeYear);
    if (idx < 0) return;

    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, (idx - 2) * ITEM_HEIGHT),
        animated: false,
      });
    }, 30);

    return () => clearTimeout(timer);
  }, [showYearModal, activeYear, yearOptions]);

  const handleOpenYearModal = () => {
    if (!yearBtnRef.current) return;

    yearBtnRef.current.measureInWindow((x, y, width, height) => {
      setYearBtnLayout({ x, y, width, height });

      popupScale.setValue(0.1);
      popupOpacity.setValue(0);
      btnScaleX.setValue(1);
      btnScaleY.setValue(1);
      btnOpacity.setValue(1);

      setShowYearModal(true);

      requestAnimationFrame(() => {
        Animated.sequence([
          Animated.parallel([
            Animated.timing(btnScaleX, {
              toValue: 1.4,
              duration: 220,
              useNativeDriver: true,
            }),
            Animated.timing(btnScaleY, {
              toValue: 1.1,
              duration: 180,
              useNativeDriver: true,
            }),
            Animated.timing(btnOpacity, {
              toValue: 0,
              duration: 180,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.spring(popupScale, {
              toValue: 1,
              friction: 8,
              tension: 105,
              useNativeDriver: true,
            }),
            Animated.timing(popupOpacity, {
              toValue: 1,
              duration: 220,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });
    });
  };

  const handleCloseYearModal = (nextYear) => {
    Animated.parallel([
      Animated.timing(popupScale, {
        toValue: 0.15,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(popupOpacity, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(btnScaleX, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(btnScaleY, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(btnOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowYearModal(false);
      if (typeof nextYear === "number") {
        onSelectYear?.(nextYear);
      }
    });
  };

  return (
    <View>
      <Animated.View
        style={{
          transform: [{ scaleX: btnScaleX }, { scaleY: btnScaleY }],
          opacity: btnOpacity,
        }}
      >
        <TouchableOpacity
          ref={yearBtnRef}
          collapsable={false}
          onPress={handleOpenYearModal}
          activeOpacity={0.75}
          style={{
            borderRadius: 10,
            backgroundColor: "rgba(255, 255, 255, 0.92)",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: "#333333",
            }}
          >
            {activeYear}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <Modal visible={showYearModal} transparent animationType="none">
        <Pressable style={{ flex: 1 }} onPress={() => handleCloseYearModal()}>
          {yearBtnLayout && (
            <Animated.View
              style={{
                position: "absolute",
                top: yearBtnLayout.y,
                left: Math.max(12, yearBtnLayout.x + yearBtnLayout.width - 136),
                width: 136,
                maxHeight: ITEM_HEIGHT * 5 + 16,
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderRadius: 16,
                paddingVertical: 8,
                elevation: 6,
                transform: [
                  {
                    translateX: popupScale.interpolate({
                      inputRange: [0.15, 1],
                      outputRange: [-16, 0],
                    }),
                  },
                  {
                    translateY: popupScale.interpolate({
                      inputRange: [0.15, 1],
                      outputRange: [-16, 0],
                    }),
                  },
                  { scale: popupScale },
                ],
                opacity: popupOpacity,
              }}
            >
              <ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 2 }}
              >
                {yearOptions.map((year) => {
                  const isSelected = year === activeYear;
                  return (
                    <TouchableOpacity
                      key={year}
                      onPress={() => handleCloseYearModal(year)}
                      activeOpacity={0.7}
                      style={{
                        height: ITEM_HEIGHT,
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: isSelected ? 20 : 16,
                          fontWeight: isSelected ? "700" : "500",
                          color: isSelected ? "#333333" : "#333333b0",
                        }}
                      >
                        {year}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </Animated.View>
          )}
        </Pressable>
      </Modal>
    </View>
  );
}
