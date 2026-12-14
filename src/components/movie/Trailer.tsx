import { PlayIcon } from "phosphor-react-native";
import { useState } from "react";
import { Image, Pressable, View } from "react-native";
import { WebView } from "react-native-webview";

// YouTube requires the app id as the referrer, or the player fails with error 153
const APP_ORIGIN = "https://com.anonymous.plotbook";

// Shows a thumbnail; the YouTube player loads inside the app when tapped
const Trailer = ({ videoKey }: { videoKey: string }) => {
  const [playing, setPlaying] = useState(false);

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="referrer" content="strict-origin-when-cross-origin">
        <style>body { margin: 0; background: #000; } iframe { width: 100vw; height: 100vh; border: 0; }</style>
      </head>
      <body>
        <iframe
          src="https://www.youtube.com/embed/${videoKey}?autoplay=1&playsinline=1&rel=0&origin=${APP_ORIGIN}"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowfullscreen
        ></iframe>
      </body>
    </html>
  `;

  return (
    <View className="aspect-video w-full overflow-hidden rounded-xl bg-raised dark:bg-raised-dark">
      {playing ? (
        <WebView
          source={{ html, baseUrl: APP_ORIGIN }}
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          setSupportMultipleWindows={false}
          // Stop taps inside the player from leaving for the browser or YouTube app
          onShouldStartLoadWithRequest={({ url }) =>
            !url.includes("/watch") && !url.startsWith("intent:") && !url.startsWith("vnd.youtube")
          }
        />
      ) : (
        <Pressable onPress={() => setPlaying(true)} className="flex-1 items-center justify-center">
          <Image
            source={{ uri: `https://img.youtube.com/vi/${videoKey}/hqdefault.jpg` }}
            className="absolute inset-0 h-full w-full"
          />
          <View className="h-14 w-14 items-center justify-center rounded-full bg-accent dark:bg-accent-dark">
            <PlayIcon size={26} color="#FFFFFF" weight="fill" />
          </View>
        </Pressable>
      )}
    </View>
  );
};

export default Trailer;