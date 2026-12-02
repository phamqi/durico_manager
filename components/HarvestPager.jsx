// import { DEFAULT_WORKER_COLOR } from "@/constants";
// import { useFocusEffect, useRouter } from "expo-router";
// import { MoveRight } from "lucide-react-native";
// import { useCallback, useEffect, useState } from "react";
// import {
//   Dimensions,
//   RefreshControl,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import Animated, {
//   Easing,
//   useAnimatedScrollHandler,
//   useAnimatedStyle,
//   useSharedValue,
//   withTiming,
// } from "react-native-reanimated";
// import { useGlobalState, useWorkerStore } from "../context";
// import WorkerHistorySessionList from "./HistoryColumnCard";

// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
// const MAX_RADIUS = Math.hypot(SCREEN_WIDTH / 2, SCREEN_HEIGHT);
// const CIRCLE_BASE_SIZE = 50;
// const TARGET_SCALE = (MAX_RADIUS * 2) / CIRCLE_BASE_SIZE;

// export default function CoffeeHarvest({ scrollY }) {
//   const currentWorker = useWorkerStore((state) => state.currentWorker);

//   const { getDetailsByWorker, getTotalWeightByYear } = useGlobalState();
//   const router = useRouter();
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [transactionArray, setTransactionsArray] = useState([]);
//   const [totalWeight, setTotalWeight] = useState();

//   const rippleScale = useSharedValue(0);
//   const workerColor = currentWorker?.color || DEFAULT_WORKER_COLOR || "#137333";

//   useEffect(() => {
//     if (loading) {
//       rippleScale.value = 0;
//       return;
//     }

//     rippleScale.value = 0;
//     rippleScale.value = withTiming(TARGET_SCALE, {
//       duration: 1000,
//       easing: Easing.out(Easing.cubic),
//     });
//   }, [loading, currentWorker?.id]);

//   const rippleAnimatedStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: rippleScale.value }],
//   }));

//   useFocusEffect(
//     useCallback(() => {
//       let isMounted = true;
//       setLoading(true);

//       (async () => {
//         const rows = await getDetailsByWorker(0, currentWorker.id);
//         const total = await getTotalWeightByYear(currentWorker.id);
//         if (isMounted) {
//           setTransactionsArray(Array.isArray(rows) ? rows : []);
//           setTotalWeight(total);
//           setLoading(false);
//         }
//       })();
//       return () => {
//         isMounted = false;
//       };
//     }, [currentWorker.id]),
//   );

//   const onRefresh = useCallback(async () => {
//     setRefreshing(true);
//     try {
//       const rows = await getDetailsByWorker(0, currentWorker.id);
//       setTransactionsArray(Array.isArray(rows) ? rows : []);
//     } catch (error) {
//       console.error("Failed to refresh transactions:", error);
//     } finally {
//       setRefreshing(false);
//     }
//   }, [currentWorker.id]);

//   const scrollHandler = useAnimatedScrollHandler({
//     onScroll: (event) => {
//       if (scrollY) {
//         scrollY.value = event.contentOffset.y;
//       }
//     },
//   });

//   return (
//     <View style={{ flex: 1, overflow: "hidden", backgroundColor: "#fff" }}>
//       {/* NỀN BUNG TRÒN TỪ DƯỚI LÊN — nằm ở phía sau nội dung (zIndex: 0) */}
//       {!loading && (
//         <View
//           pointerEvents="none"
//           style={[
//             StyleSheet.absoluteFillObject,
//             {
//               alignItems: "flex-start",
//               justifyContent: "flex-end",
//               zIndex: 0,
//             },
//           ]}
//         >
//           <Animated.View
//             style={[
//               {
//                 width: CIRCLE_BASE_SIZE,
//                 height: CIRCLE_BASE_SIZE,
//                 borderRadius: CIRCLE_BASE_SIZE / 2,
//                 backgroundColor: workerColor,
//                 opacity: 0.5,
//                 marginBottom: -CIRCLE_BASE_SIZE / 2,
//               },
//               rippleAnimatedStyle,
//             ]}
//           />
//         </View>
//       )}

//       {/* NỘI DUNG CHÍNH — nằm phía trên nền (zIndex: 1) */}
//       {!loading && transactionArray.length > 0 && (
//         <View
//           style={{
//             paddingHorizontal: 20,
//             paddingVertical: 10,
//             backgroundColor: "rgba(255, 255, 255, 0.85)",
//             borderBottomWidth: 1,
//             borderBottomColor: "#e1e4e8",
//             flexDirection: "row",
//             justifyContent: "space-between",
//             alignItems: "center",
//             zIndex: 1,
//           }}
//         >
//           <Text style={{ fontSize: 15, color: "#555", fontWeight: "600" }}>
//             Tổng sản lượng năm:
//           </Text>
//           <Text style={{ fontSize: 18, fontWeight: "bold", color: "#137333" }}>
//             {totalWeight}
//           </Text>
//         </View>
//       )}

//       <Animated.ScrollView
//         onScroll={scrollHandler}
//         scrollEventThrottle={16}
//         bounces={true}
//         overScrollMode="always"
//         style={{ zIndex: 1, backgroundColor: "transparent" }}
//         contentContainerStyle={{
//           paddingHorizontal: 10,
//           paddingBottom: 250,
//           paddingTop: 10,
//           flexGrow: 1,
//         }}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         {loading ? (
//           <View
//             style={{
//               flex: 1,
//               alignItems: "center",
//               justifyContent: "center",
//               marginTop: 40,
//             }}
//           >
//             <Text style={{ fontWeight: "600", fontSize: 16 }}>Loading...</Text>
//           </View>
//         ) : transactionArray.length > 0 ? (
//           <WorkerHistorySessionList rawRows={transactionArray} />
//         ) : (
//           <View
//             style={{
//               flex: 1,
//               alignItems: "center",
//               justifyContent: "center",
//               paddingVertical: 60,
//             }}
//           >
//             <Text
//               style={{
//                 fontSize: 18,
//                 fontWeight: "bold",
//                 color: "#333",
//                 textAlign: "center",
//                 marginBottom: 6,
//               }}
//             >
//               Chưa có giao dịch nào
//             </Text>
//             <Text
//               style={{
//                 fontSize: 14,
//                 color: "#666",
//                 textAlign: "center",
//                 marginBottom: 20,
//               }}
//             >
//               Bắt đầu ngay
//             </Text>

//             <TouchableOpacity
//               onPress={() => router.push("/add")}
//               style={{
//                 backgroundColor: "transparent",
//                 paddingHorizontal: 24,
//                 paddingVertical: 12,
//                 borderRadius: 8,
//               }}
//             >
//               <Text
//                 style={{
//                   color: "#fff",
//                   fontSize: 15,
//                   fontWeight: "600",
//                 }}
//               >
//                 <MoveRight />
//               </Text>
//             </TouchableOpacity>
//           </View>
//         )}
//       </Animated.ScrollView>
//     </View>
//   );
// }
//
import { DEFAULT_WORKER_COLOR } from "@/constants";
import {
  Canvas,
  Circle,
  LinearGradient,
  vec,
} from "@shopify/react-native-skia";
import { useFocusEffect, useRouter } from "expo-router";
import { MoveRight } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useGlobalState, useWorkerStore } from "../context";
import WorkerHistorySessionList from "./HistoryColumnCard";
import YearlyWeighWorker from "./YearlyWeightWorker";
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const MAX_RADIUS = Math.hypot(SCREEN_WIDTH, SCREEN_HEIGHT);
function toRgba(hex, alpha) {
  if (!hex || typeof hex !== "string") {
    return `rgba(19, 115, 51, ${alpha})`;
  }
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}
export default function CoffeeHarvest({ scrollY }) {
  const currentWorker = useWorkerStore((state) => state.currentWorker);
  const { getDetailsByWorker, getTotalWeightByYear } = useGlobalState();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactionArray, setTransactionsArray] = useState([]);

  const radiusAnim = useSharedValue(0);
  const workerColor = currentWorker?.color || DEFAULT_WORKER_COLOR;
  const lightColor = toRgba(workerColor, 0.2);
  const midColor = toRgba(workerColor, 0.5);
  const darkColor = toRgba(workerColor, 0.78);
  useEffect(() => {
    if (loading) {
      radiusAnim.value = 0;
      return;
    }

    radiusAnim.value = 0;
    radiusAnim.value = withTiming(MAX_RADIUS, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [loading, currentWorker?.id]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      setLoading(true);

      (async () => {
        const rows = await getDetailsByWorker(0, currentWorker.id);
        const total = await getTotalWeightByYear(currentWorker.id);
        if (isMounted) {
          setTransactionsArray(Array.isArray(rows) ? rows : []);
          setTotalWeight(total);
          setLoading(false);
        }
      })();
      return () => {
        isMounted = false;
      };
    }, [currentWorker.id]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const rows = await getDetailsByWorker(0, currentWorker.id);
      setTransactionsArray(Array.isArray(rows) ? rows : []);
    } catch (error) {
      console.error("Failed to refresh transactions:", error);
    } finally {
      setRefreshing(false);
    }
  }, [currentWorker.id]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      if (scrollY) {
        scrollY.value = event.contentOffset.y;
      }
    },
  });

  return (
    <View style={{ flex: 1, overflow: "hidden", backgroundColor: "#fff" }}>
      {!loading && (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFillObject, { zIndex: 0 }]}
        >
          <Canvas style={{ flex: 1 }}>
            <Circle
              cx={0}
              cy={SCREEN_HEIGHT}
              r={radiusAnim}
              color={workerColor}
              opacity={1}
            >
              <LinearGradient
                start={vec(SCREEN_WIDTH * 0.5, SCREEN_HEIGHT)}
                end={vec(SCREEN_WIDTH * 0.5, 0)}
                colors={[darkColor, midColor, lightColor]}
                positions={[0, 0.55, 1]}
              />
            </Circle>
          </Canvas>
        </View>
      )}
      {!loading && transactionArray.length > 0 && (
        <YearlyWeighWorker totalWeight={totalWeight} />
      )}

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        bounces={true}
        overScrollMode="always"
        style={{ zIndex: 1, backgroundColor: "transparent" }}
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingBottom: 250,
          paddingTop: 10,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              marginTop: 40,
            }}
          >
            <Text style={{ fontWeight: "600", fontSize: 16 }}>Loading...</Text>
          </View>
        ) : transactionArray.length > 0 ? (
          <WorkerHistorySessionList rawRows={transactionArray} />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 60,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#333",
                textAlign: "center",
                marginBottom: 6,
              }}
            >
              Chưa có giao dịch nào
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#666",
                textAlign: "center",
                marginBottom: 20,
              }}
            >
              Bắt đầu ngay
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/add")}
              style={{
                backgroundColor: "transparent",
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: "600",
                }}
              >
                <MoveRight />
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}
