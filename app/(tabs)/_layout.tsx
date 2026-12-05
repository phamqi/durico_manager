import { Tabs } from "expo-router";
import CustomTabBar from "../../components/CustomTabBar";

export default function RootLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar />}>
      <Tabs.Screen
        name="index"
        options={{ headerShown: false, title: "Home" }}
      />
      <Tabs.Screen
        name="add"
        options={{ headerShown: false, title: "Add", animation: "shift" }}
      />
      <Tabs.Screen
        name="details"
        options={{
          headerShown: false,
          title: "Details",
          animation: "shift",
        }}
      />
    </Tabs>
  );
}
