import { Tabs } from "expo-router";
import { Pressable, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BookmarkSimple, House, MagnifyingGlass, User, type Icon } from "phosphor-react-native";

// Theme colors from tailwind.config.js (inline styles can't use className here)
const COLORS = {
  light: { surface: "#FFFFFF", raised: "#F0EFEC", line: "#E4E2DE", muted: "#6B6B73", accent: "#C81E3C" },
  dark: { surface: "#1A1A1D", raised: "#242428", line: "#2E2E33", muted: "#A1A1AA", accent: "#E11D48" },
};

// Icon with a subtle grey pill behind it when its tab is active
const TabIcon = ({ Icon, focused, weight = "fill" }: { Icon: Icon; focused: boolean; weight?: "fill" | "bold" }) => {
  const c = COLORS[useColorScheme() === "dark" ? "dark" : "light"];
  return (
    <View
      style={{
        width: 56,
        height: 36,
        borderRadius: 999, // Oversized radius always renders a full pill
        overflow: "hidden", // Clips the background to the rounded shape
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: focused ? c.raised : "transparent",
      }}
    >
      <Icon size={24} color={focused ? c.accent : c.muted} weight={focused ? weight : "regular"} />
    </View>
  );
};

// Our own floating bar: a full-width wrapper that centers the pill
const FloatingTabBar = ({ state, descriptors }: BottomTabBarProps) => {
  const c = COLORS[useColorScheme() === "dark" ? "dark" : "light"];
  const insets = useSafeAreaInsets(); // Lift the bar above the home indicator

  return (
    <View
      pointerEvents="box-none" // Let touches pass through the empty area around the bar
      style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 13, alignItems: "center" }}
    >
      <View
        style={{
          flexDirection: "row",
          width: 335,
          maxWidth: "92%", // Never wider than the screen on small phones
          height: 55,
          borderRadius: 28,
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.line,
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options, navigation } = descriptors[route.key]; // Each tab has its own navigation

          // Navigate to this tab unless we're already on it
          const onPress = () => {
            if (!focused) navigation.navigate(route.name, route.params);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
            >
              {/* Render the icon defined in each Tabs.Screen below */}
              {options.tabBarIcon?.({ focused, color: "", size: 24 })}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const _layout = () => {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />} // Use our floating bar
      screenOptions={{
        headerShown: false, // No header on any screen
        tabBarStyle: { position: "absolute" }, // Content renders under the floating bar
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={House} focused={focused} /> }}
      />
      <Tabs.Screen
        name="search"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={MagnifyingGlass} focused={focused} weight="bold" /> }}
      />
      <Tabs.Screen
        name="saved"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={BookmarkSimple} focused={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={User} focused={focused} /> }}
      />
    </Tabs>
  );
};

export default _layout;