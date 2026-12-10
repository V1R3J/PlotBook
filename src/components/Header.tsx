import { Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { Moon, SunDim } from "phosphor-react-native";

// Top header: logo and app name on the left, theme toggle and auth buttons on the right
const Header = () => {
  const { colorScheme, toggleColorScheme } = useColorScheme(); // NativeWind's theme switcher
  const insets = useSafeAreaInsets(); // Extends the header background under the status bar
  const isDark = colorScheme === "dark";
  const iconColor = isDark ? "#F5F5F1" : "#17171A"; // ink token (icons need a color prop)

  return (
    <View
      className="flex-row items-center justify-between border-b border-line bg-surface px-4 pb-3 dark:border-line-dark dark:bg-surface-dark"
      style={{ paddingTop: insets.top + 12 }}
    >
      {/* Logo and app name */}
      <View className="flex-row items-center gap-2">
        <Image
          source={require("../../assets/images/logo.png")} // Up from src/components to the project root
          className="h-8 w-8"
          resizeMode="contain"
        />
        <Text className="text-lg font-bold text-ink dark:text-ink-dark">PlotBook</Text>
      </View>

      {/* Theme toggle and auth buttons */}
      <View className="flex-row items-center gap-2">
        {/* Moon in light mode (tap for dark), SunDim in dark mode (tap for light) */}
        <Pressable
          onPress={() => toggleColorScheme()}
          accessibilityLabel="Toggle dark mode"
          className="h-9 w-9 items-center justify-center rounded-full bg-raised active:opacity-70 dark:bg-raised-dark"
        >
          {isDark ? (
            <SunDim size={20} color={iconColor} weight="regular" />
          ) : (
            <Moon size={20} color={iconColor} weight="regular" />
          )}
        </Pressable>

        {/* Sign in: outlined accent button (no action yet) */}
        <Pressable
          onPress={() => {}} // TODO: connect sign-in
          className="h-9 items-center justify-center rounded-full border border-accent px-3 active:bg-accent/10 dark:border-accent-dark dark:active:bg-accent-dark/15"
        >
          <Text className="text-sm font-semibold text-accent dark:text-accent-dark">Sign in</Text>
        </Pressable>

        {/* Log in: filled accent button (no action yet) */}
        <Pressable
          onPress={() => {}} // TODO: connect log-in
          className="h-9 items-center justify-center rounded-full bg-accent px-3 active:bg-accent-press dark:bg-accent-dark dark:active:bg-accent-press-dark"
        >
          <Text className="text-sm font-semibold text-white">Log in</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default Header;