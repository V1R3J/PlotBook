import { File, Paths } from "expo-file-system";
import * as MediaLibrary from "expo-media-library/legacy";
import { CheckIcon, DownloadSimpleIcon, XIcon } from "phosphor-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  paths: string[]; // TMDB file paths
  startIndex: number;
  onClose: () => void;
}

// Fullscreen, swipeable stills with a save-to-gallery button
const StillViewer = ({ paths, startIndex, onClose }: Props) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const current = paths[index];
  const isSaved = saved.includes(current);

  // Download the full-size image, then copy it into the phone's gallery
  const download = async () => {
    try {
      setSaving(true);
      setMessage("");

      const permission = await MediaLibrary.requestPermissionsAsync(true, ["photo"]);
      if (!permission.granted) {
        setMessage("Allow photo access to save stills.");
        return;
      }

      const file = await File.downloadFileAsync(
        `https://image.tmdb.org/t/p/original${current}`,
        new File(Paths.cache, current.replace("/", "")),
        { idempotent: true }, // Overwrite if it was downloaded before
      );
      await MediaLibrary.saveToLibraryAsync(file.uri);

      setSaved((list) => [...list, current]);
      setMessage("Saved to your gallery");
    } catch (error) {
      console.log("[stills] download error:", error);
      setMessage("Couldn't save the image. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-bg-dark">
        <FlatList
          data={paths}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={startIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(path) => path}
          onMomentumScrollEnd={(e) => {
            setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
            setMessage("");
          }}
          renderItem={({ item }) => (
            <Image
              source={{ uri: `https://image.tmdb.org/t/p/w1280${item}` }}
              style={{ width, height }}
              resizeMode="contain"
            />
          )}
        />

        {/* Top bar: close and position */}
        <View
          style={{ top: insets.top + 8 }}
          className="absolute left-4 right-4 flex-row items-center justify-between"
        >
          <Pressable
            onPress={onClose}
            hitSlop={12}
            className="h-11 w-11 items-center justify-center rounded-full bg-raised-dark"
          >
            <XIcon size={22} color="#F5F5F1" />
          </Pressable>
          <Text className="text-base text-ink-dark">
            {index + 1} / {paths.length}
          </Text>
        </View>

        {/* Bottom bar: status and download */}
        <View style={{ bottom: insets.bottom + 24 }} className="absolute left-5 right-5 items-center">
          {message !== "" && <Text className="mb-3 text-sm text-ink-dark">{message}</Text>}
          <Pressable
            onPress={download}
            disabled={saving || isSaved}
            className="h-12 flex-row items-center justify-center gap-x-2 rounded-full bg-accent-dark px-8 active:bg-accent-press-dark"
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                {isSaved ? (
                  <CheckIcon size={20} color="#FFFFFF" weight="bold" />
                ) : (
                  <DownloadSimpleIcon size={20} color="#FFFFFF" weight="bold" />
                )}
                <Text className="text-base font-semibold text-white">
                  {isSaved ? "Saved" : "Download"}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default StillViewer;