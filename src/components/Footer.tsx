import { Text, View } from "react-native";

// Simple footer shown at the end of the home screen only
const Footer = () => {
  return (
    <View className="mt-8 items-center border-t border-line px-4 py-6 dark:border-line-dark">
      <Text className="text-base font-bold text-ink dark:text-ink-dark">PlotBook</Text>
      {/* Year updates automatically */}
      <Text className="mt-2 text-xs text-muted dark:text-muted-dark">
        © {new Date().getFullYear()} PlotBook. All rights reserved.
      </Text>
    </View>
  );
};

export default Footer;