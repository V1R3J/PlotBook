import { File, Paths } from "expo-file-system";
import { CheckIcon, DownloadSimpleIcon, XIcon } from "phosphor-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { saveImageToGallery } from "../../../services/gallery";
import ZoomableImage from "./ZoomableImage";

const IMAGE = "https://image.tmdb.org/t/p";

interface Props {
  paths: string[]; // TMDB file paths
  startIndex: number;
  onClose: () => void;
}

// Fullscreen stills: swipe to change image, pinch or double-tap to zoom, plus a save-to-gallery button
const StillViewer = ({ paths, startIndex, onClose }: Props) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);
  const [swipeLocked, setSwipeLocked] = useState(false); // Swiping between images pauses while zoomed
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

      const file = await File.downloadFileAsync(
        `${IMAGE}/original${current}`,
        new File(Paths.cache, current.replace("/", "")),
        { idempotent: true }, // Overwrite if it was downloaded before
      );
      await saveImageToGallery(file.uri);

      setSaved((list) => [...list, current]);
      setMessage("Saved to your gallery");
    } catch (error) {
      console.log("[stills] download error:", error);
      setMessage(
        error instanceof Error && error.message === "PERMISSION_DENIED"
          ? "Allow photo access to save stills."
          : "Couldn't save the image. Try again.",
      );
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
          scrollEnabled={!swipeLocked}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={startIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(path) => path}
          onMomentumScrollEnd={(e) => {
            setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
            setMessage("");
          }}
          renderItem={({ item }) => (
            <ZoomableImage
              uri={`${IMAGE}/w1280${item}`}
              hiResUri={`${IMAGE}/original${item}`}
              width={width}
              height={height}
              onLockSwipe={setSwipeLocked}
            />
          )}
        />

        {/* Top bar: close and position (box-none lets pinches pass through the empty parts) */}
        <View
          pointerEvents="box-none"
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
        <View
          pointerEvents="box-none"
          style={{ bottom: insets.bottom + 24 }}
          className="absolute left-5 right-5 items-center"
        >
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