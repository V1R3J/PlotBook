import * as MediaLibrary from "expo-media-library/legacy";
import { Platform } from "react-native";

// Saves an image file into the phone's gallery.
// Android 13 and newer let an app add images with no permission at all, so asking
// there only gets a confusing "denied". iOS and older Android ask first.
export const saveImageToGallery = async (fileUri: string) => {
  const needsPermission =
    Platform.OS === "ios" || (Platform.OS === "android" && Number(Platform.Version) < 33);

  if (needsPermission) {
    const permission = await MediaLibrary.requestPermissionsAsync(true); // true = only add, never read
    if (!permission.granted) throw new Error("PERMISSION_DENIED");
  }

  await MediaLibrary.saveToLibraryAsync(fileUri);
};