import type { ReactNode } from "react";
import { View } from "react-native";
import Header from "./Header";

// Page wrapper: themed background, header on top, screen content below
const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <View className="flex-1 bg-bg dark:bg-bg-dark">
      <Header />
      {/* Screen content; footer can be added below once it's built */}
      <View className="flex-1">{children}</View>
    </View>
  );
};

export default Layout;
