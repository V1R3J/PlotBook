import PasswordStrength, { isPasswordValid } from "@/components/PasswordStrength";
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
import { signUp } from "../../services/auth";

// Sign-up screen: email and password
export default function SignUp() {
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
  const [notice, setNotice] = useState("");

  const formValid = email.trim() !== "" && isPasswordValid(password);

  // Go back to wherever the user came from, or home if there is nowhere to go
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const handleSignUp = async () => {
    try {
      setLoading(true);
      setError("");
      setNotice("");
      const data = await signUp(email, password);
      if (data.session) {
        goBack(); // Logged in right away
      } else {
        // Only happens while "Confirm email" is still on in Supabase
        setNotice("Account created. Check your email to confirm it, then log in.");
      }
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

        <Text className="mt-6 text-3xl font-bold text-ink dark:text-ink-dark">Create account</Text>
        <Text className="mt-2 text-base text-muted dark:text-muted-dark">
          Save movies and get picks made for you.
        </Text>

        {/* Email */}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          importantForAutofill="yes"
          className="mt-8 h-12 rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />

        {/* Password with show/hide toggle (new-password lets Google and iOS suggest a strong one) */}
        <View className="mt-3 h-12 flex-row items-center rounded-xl border border-line bg-surface px-4 dark:border-line-dark dark:bg-surface-dark">
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            passwordRules="minlength: 8; required: lower; required: upper; required: digit;"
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

        {/* Strength meter and checklist, only once the user starts typing */}
        {password.length > 0 && <PasswordStrength password={password} />}

        {/* Error and notice messages */}
        {error !== "" && (
          <Text className="mt-3 text-sm text-accent dark:text-accent-dark">{error}</Text>
        )}
        {notice !== "" && (
          <Text className="mt-3 text-sm text-ink dark:text-ink-dark">{notice}</Text>
        )}

        {/* Sign up button (dimmed through style so its className never changes) */}
        <Pressable
          onPress={handleSignUp}
          disabled={!formValid || loading}
          style={{ opacity: formValid ? 1 : 0.5 }}
          className="mt-6 h-12 items-center justify-center rounded-full bg-accent active:bg-accent-press dark:bg-accent-dark dark:active:bg-accent-press-dark"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-base font-semibold text-white">Sign up</Text>
          )}
        </Pressable>

        {/* Link to login */}
        <View className="mt-6 flex-row justify-center">
          <Text className="text-muted dark:text-muted-dark">Already have an account? </Text>
          <Pressable onPress={() => router.replace("/login")}>
            <Text className="font-semibold text-accent dark:text-accent-dark">Log in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}