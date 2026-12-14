import { useColorScheme } from "nativewind";
import { CheckCircleIcon, CircleIcon } from "phosphor-react-native";
import { Text, View } from "react-native";

// Theme colors mirrored from tailwind.config.js (colors that change at runtime use style, not className)
const COLORS = {
  light: { raised: "#F0EFEC", ink: "#17171A", muted: "#6B6B73", accent: "#C81E3C", gold: "#D99A00" },
  dark: { raised: "#242428", ink: "#F5F5F1", muted: "#A1A1AA", accent: "#E11D48", gold: "#FBBF24" },
};
const GREEN = "#16A34A"; // For "Good" and "Strong" (your theme has no green)
const LABELS = ["", "Weak", "Fair", "Good", "Strong"];

// The five checks shown to the user
export const getPasswordChecks = (password: string) => ({
  length: password.length >= 8,
  lower: /[a-z]/.test(password),
  upper: /[A-Z]/.test(password),
  number: /[0-9]/.test(password),
  symbol: /[^A-Za-z0-9]/.test(password), // Bonus: makes the password "Strong"
});

// A password is accepted when length, lowercase, uppercase and number are all met
export const isPasswordValid = (password: string) => {
  const c = getPasswordChecks(password);
  return c.length && c.lower && c.upper && c.number;
};

// Strength meter and checklist, shown while the user types a password
const PasswordStrength = ({ password }: { password: string }) => {
  const { colorScheme } = useColorScheme();
  const c = COLORS[colorScheme === "dark" ? "dark" : "light"];
  const checks = getPasswordChecks(password);
  const missing = [checks.length, checks.lower, checks.upper, checks.number].filter((ok) => !ok).length;

  // 1 weak, 2 fair, 3 good (valid), 4 strong (valid plus a special character)
  const level = missing >= 2 ? 1 : missing === 1 ? 2 : checks.symbol ? 4 : 3;
  const barColor = [c.muted, c.accent, c.gold, GREEN, GREEN][level];

  const rules = [
    { ok: checks.length, text: "At least 8 characters" },
    { ok: checks.lower, text: "A lowercase letter" },
    { ok: checks.upper, text: "An uppercase letter" },
    { ok: checks.number, text: "A number" },
    { ok: checks.symbol, text: "A special character (optional)" },
  ];

  return (
    <View className="mt-3">
      {/* Four-segment meter with a label */}
      <View className="flex-row items-center gap-x-1">
        {[1, 2, 3, 4].map((segment) => (
          <View
            key={segment}
            className="h-1 flex-1 rounded-full"
            style={{ backgroundColor: segment <= level ? barColor : c.raised }}
          />
        ))}
        <Text className="ml-2 text-xs font-semibold" style={{ color: c.ink }}>
          {LABELS[level]}
        </Text>
      </View>

      {/* Checklist */}
      <View className="mt-3 gap-y-1.5">
        {rules.map((rule) => (
          <View key={rule.text} className="flex-row items-center gap-x-2">
            {rule.ok ? (
              <CheckCircleIcon size={16} color={GREEN} weight="fill" />
            ) : (
              <CircleIcon size={16} color={c.muted} weight="regular" />
            )}
            <Text className="text-xs" style={{ color: rule.ok ? c.ink : c.muted }}>
              {rule.text}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default PasswordStrength;