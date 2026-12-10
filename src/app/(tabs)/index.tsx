import Footer from "@/components/footer";
import Layout from "@/components/layout";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <Layout>
      <View className="flex-1 items-center justify-center bg-bg dark:bg-bg-dark">
        <Text className="text-5xl text-accent dark:text-accent-dark">
          Welcome Viraj!
        </Text>
        <Text className="mt-2 text-xl text-ink dark:text-ink-dark">
          Light/dark test
        </Text>
      </View>
      <Footer />
    </Layout>
  );
}
