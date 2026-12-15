import { MagnifyingGlassIcon, XIcon } from "phosphor-react-native";
import { useColorScheme } from "nativewind";
import { useEffect, useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";

// Placeholders that take turns while the bar is empty (add or edit freely)
const PLACEHOLDERS = [
  "Search movies and series...",
  "Looking for a good cry?",
  "Try \"Inception\" or \"Dark\"...",
  "Need a plot twist tonight?",
  "Find your next binge...",
  "Something cozy to watch?",
  "Heist movies, anyone?",
  "Who directed it again?",
];

interface Props {
  onChangeText?: (text: string) => void; // Called only after the user pauses typing
  delay?: number; // Pause in milliseconds before searching (default 500)
}

// Rounded search bar with a rotating placeholder, a clear button and a debounced search
const SearchBar = ({ onChangeText, delay = 500 }: Props) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const muted = isDark ? "#A1A1AA" : "#6B6B73"; // muted token (icons and placeholder need a color prop)
  const accent = isDark ? "#E11D48" : "#C81E3C"; // accent token for the cursor
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(""); // What the user sees, updates on every keystroke
  const lastSent = useRef(""); // The last text we passed to the parent

  // Wait for a pause in typing, then send the text to the parent
  useEffect(() => {
    const clean = text.trim();
    if (clean === lastSent.current) return; // Nothing new to send

    const timer = setTimeout(() => {
      lastSent.current = clean;
      onChangeText?.(clean);
    }, delay);

    return () => clearTimeout(timer); // Typing again cancels the pending search
  }, [text]);

  // Clear button resets instantly, with no waiting
  const handleClear = () => {
    setText("");
    lastSent.current = "";
    onChangeText?.("");
  };

  // Move to the next placeholder every 3 seconds, looping back to the first
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % PLACEHOLDERS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View className="mx-4 mt-4 h-12 flex-row items-center rounded-full border border-line bg-surface px-4 dark:border-line-dark dark:bg-surface-dark">
      <MagnifyingGlassIcon size={20} color={muted} weight="regular" />

      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={PLACEHOLDERS[index]}
        placeholderTextColor={muted}
        selectionColor={accent}
        returnKeyType="search"
        autoCorrect={false}
        className="ml-2 flex-1 py-0 text-base text-ink dark:text-ink-dark"
      />

      {/* Clear button appears only when there is text */}
      {text.length > 0 && (
        <Pressable onPress={handleClear} hitSlop={10} accessibilityLabel="Clear search">
          <XIcon size={18} color={muted} weight="bold" />
        </Pressable>
      )}
    </View>
  );
};

export default SearchBar;