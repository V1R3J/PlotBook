import { useRouter } from "expo-router";
import { useColorScheme } from "nativewind";
import { Eye, EyeSlash, X } from "phosphor-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { signIn } from "../../services/auth";

// Login screen: email and password
export default function Login() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const muted = colorScheme === "dark" ? "#A1A1AA" : "#6B6B73"; // muted token (icons and placeholders need a color prop)
  const ink = colorScheme === "dark" ? "#F5F5F1" : "#17171A"; // ink token

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Go back to wherever the user came from, or home if there is nowhere to go
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      await signIn(email, password);
      goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-bg dark:bg-bg-dark"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }}
        className="px-6"
      >
        {/* Close button */}
        <Pressable onPress={goBack} hitSlop={12} className="items-end">
          <X size={24} color={ink} weight="regular" />
        </Pressable>

        <Text className="mt-6 text-3xl font-bold text-ink dark:text-ink-dark">Welcome back</Text>
        <Text className="mt-2 text-base text-muted dark:text-muted-dark">
          Log in to see your saved movies and profile.
        </Text>

        {/* Email (autofill hints let Google or the keychain suggest saved logins) */}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="username"
          textContentType="username"
          importantForAutofill="yes"
          className="mt-8 h-12 rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />

        {/* Password with show/hide toggle */}
        <View className="mt-3 h-12 flex-row items-center rounded-xl border border-line bg-surface px-4 dark:border-line-dark dark:bg-surface-dark">
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            importantForAutofill="yes"
            className="flex-1 py-0 text-base text-ink dark:text-ink-dark"
          />
          <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={10}>
            {showPassword ? (
              <EyeSlash size={20} color={muted} weight="regular" />
            ) : (
              <Eye size={20} color={muted} weight="regular" />
            )}
          </Pressable>
        </View>

        {/* Error message */}
        {error !== "" && (
          <Text className="mt-3 text-sm text-accent dark:text-accent-dark">{error}</Text>
        )}

        {/* Log in button */}
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          className="mt-6 h-12 items-center justify-center rounded-full bg-accent active:bg-accent-press dark:bg-accent-dark dark:active:bg-accent-press-dark"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-base font-semibold text-white">Log in</Text>
          )}
        </Pressable>

        {/* Link to sign up */}
        <View className="mt-6 flex-row justify-center">
          <Text className="text-muted dark:text-muted-dark">Don't have an account? </Text>
          <Pressable onPress={() => router.replace("/sign-up")}>
            <Text className="font-semibold text-accent dark:text-accent-dark">Sign up</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}