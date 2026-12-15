import * as WebBrowser from "expo-web-browser";
import { useColorScheme } from "nativewind";
import { ArrowSquareOutIcon, DownloadSimpleIcon, StarIcon, XIcon } from "phosphor-react-native";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { saveImageToGallery } from "../../../services/gallery";
import { fetchEpisodeRatings, type Episode, type SeasonRatings } from "../../../services/episodeRatings";

interface Props {
  imdbId: string;
  tvId: number; // TMDB id, used for episode names, plots and gap-filling ratings
  seasonCount: number;
  ended: boolean; // Finished shows are cached for longer
  showName: string;
  posterPath: string | null; // TMDB poster, shown beside the name
  onClose: () => void;
}

const CELL_W = 76;
const CELL_H = 62;
const LABEL_W = 34;
const GAP = 3;

// The grid is always dark, so the saved PNG looks the same in light and dark mode.
// These are data colors, not theme colors.
const GRID = { bg: "#000000", label: "#2A2A2A", empty: "#141414", unrated: "#262626", text: "#FFFFFF", dim: "#8A8A8A" };
const BANDS = [
  { min: 9.5, bg: "#6B0FA8", fg: "#FFFFFF", label: "9.5+" },
  { min: 9, bg: "#8E1048", fg: "#FFFFFF", label: "9 - 9.4" },
  { min: 8.6, bg: "#F2B01E", fg: "#1A1203", label: "8.6 - 8.9" },
  { min: 8, bg: "#FFD592", fg: "#1A1203", label: "8 - 8.5" },
  { min: 7, bg: "#7AB317", fg: "#10200A", label: "7 - 7.9" },
  { min: 0, bg: "#D9381E", fg: "#FFFFFF", label: "Below 7" },
];
const bandFor = (rating: number) => BANDS.find((b) => rating >= b.min)!;

// Fullscreen grid: one column per season, one row per episode
const EpisodeGrid = ({ imdbId, tvId, seasonCount, ended, showName, posterPath, onClose }: Props) => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const ink = isDark ? "#F5F5F1" : "#17171A"; // ink token (icons need a color prop)
  const accent = isDark ? "#E11D48" : "#C81E3C"; // accent token

  const gridRef = useRef<ComponentRef<typeof View>>(null); // The part that is saved as a PNG
  const [data, setData] = useState<SeasonRatings[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // Bumped by the Retry button
  const [selected, setSelected] = useState<{ season: number; episode: Episode } | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    setData(null);
    setError("");
    fetchEpisodeRatings(imdbId, tvId, seasonCount, ended)
      .then((result) => active && setData(result))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [imdbId, tvId, seasonCount, ended, attempt]);

  // Look up an episode by its number inside each season, and count the rows
  const { lookup, rows, hasRatings } = useMemo(() => {
    const seasons = data ?? [];
    return {
      lookup: seasons.map((s) => new Map(s.episodes.map((e) => [e.number, e]))),
      rows: Math.max(0, ...seasons.flatMap((s) => s.episodes.map((e) => e.number))),
      hasRatings: seasons.some((s) => s.episodes.some((e) => e.rating !== null)),
    };
  }, [data]);

  // Capture the grid as an image and put it in the phone's gallery
  const download = async () => {
    try {
      setSaving(true);
      setNotice("");

      const uri = await captureRef(gridRef, { format: "png", quality: 1, result: "tmpfile" });
      await saveImageToGallery(uri);
      setNotice("Saved to your gallery");
    } catch (e) {
      console.log("[grid] download error:", e);
      setNotice(
        e instanceof Error && e.message === "PERMISSION_DENIED"
          ? "Allow photo access to save the grid."
          : "Couldn't save the grid. Try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const ready = data !== null && hasRatings;

  return (
    <Modal visible animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-bg dark:bg-bg-dark" style={{ paddingTop: insets.top + 8 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pb-3">
          <View className="flex-1 pr-4">
            <Text className="text-2xl font-bold text-ink dark:text-ink-dark">Episode ratings</Text>
            <Text numberOfLines={1} className="mt-0.5 text-base text-muted dark:text-muted-dark">
              {showName}
            </Text>
          </View>
          {ready && (
            <Pressable
              onPress={download}
              disabled={saving}
              hitSlop={8}
              className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-accent active:bg-accent-press dark:bg-accent-dark dark:active:bg-accent-press-dark"
            >
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <DownloadSimpleIcon size={22} color="#FFFFFF" weight="bold" />}
            </Pressable>
          )}
          <Pressable
            onPress={onClose}
            hitSlop={12}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
          >
            <XIcon size={22} color={ink} />
          </Pressable>
        </View>
        {notice !== "" && <Text className="px-5 pb-2 text-sm text-muted dark:text-muted-dark">{notice}</Text>}

        {!data && !error && (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={accent} />
            <Text className="mt-3 text-base text-muted dark:text-muted-dark">Loading episode ratings...</Text>
          </View>
        )}

        {error !== "" && (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-center text-base text-muted dark:text-muted-dark">
              Couldn't load the ratings. {error}
            </Text>
            <Pressable
              onPress={() => setAttempt((n) => n + 1)}
              className="mt-4 h-12 items-center justify-center rounded-full bg-accent px-8 active:bg-accent-press dark:bg-accent-dark dark:active:bg-accent-press-dark"
            >
              <Text className="text-base font-semibold text-white">Retry</Text>
            </Pressable>
          </View>
        )}

        {data && !hasRatings && (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-center text-base text-muted dark:text-muted-dark">
              No episode ratings are available for this series yet.
            </Text>
          </View>
        )}

        {ready && (
          <ScrollView contentContainerStyle={{ paddingBottom: selected ? 280 : insets.bottom + 40 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }}>
              {/* Everything inside this view is saved in the PNG */}
              <View ref={gridRef} collapsable={false} style={{ backgroundColor: GRID.bg, padding: 12, minWidth: 300 }}>
                {/* Small poster on the left, name beside it */}
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  {posterPath && (
                    <Image
                      source={{ uri: `https://image.tmdb.org/t/p/w185${posterPath}` }}
                      style={{ width: 52, height: 78, borderRadius: 6, backgroundColor: GRID.label }}
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={{ color: GRID.text, fontSize: 20, fontWeight: "800" }}>
                      {showName}
                    </Text>
                    <Text style={{ color: GRID.dim, fontSize: 12, marginTop: 3 }}>Episode ratings</Text>
                  </View>
                </View>

                {/* Season headings */}
                <View style={{ flexDirection: "row", gap: GAP }}>
                  <View style={{ width: LABEL_W }} />
                  {data.map((s) => (
                    <View
                      key={s.season}
                      style={{ width: CELL_W, height: 34, backgroundColor: GRID.label, alignItems: "center", justifyContent: "center" }}
                    >
                      <Text style={{ color: GRID.text, fontSize: 13, fontWeight: "700" }}>S {s.season}</Text>
                    </View>
                  ))}
                </View>

                {/* One row per episode number */}
                {Array.from({ length: rows }, (_, i) => i + 1).map((n) => (
                  <View key={n} style={{ flexDirection: "row", gap: GAP, marginTop: GAP }}>
                    <View
                      style={{ width: LABEL_W, height: CELL_H, backgroundColor: GRID.label, alignItems: "center", justifyContent: "center" }}
                    >
                      <Text style={{ color: GRID.text, fontSize: 13, fontWeight: "700" }}>{n}</Text>
                    </View>

                    {data.map((s, col) => {
                      const episode = lookup[col].get(n);
                      if (!episode) {
                        return <View key={s.season} style={{ width: CELL_W, height: CELL_H, backgroundColor: GRID.empty }} />;
                      }

                      // Episode exists but nobody has rated it: a dark cell with a dash
                      if (episode.rating === null) {
                        return (
                          <Pressable
                            key={s.season}
                            onPress={() => setSelected({ season: s.season, episode })}
                            style={{ width: CELL_W, height: CELL_H, backgroundColor: GRID.unrated, alignItems: "center", justifyContent: "center" }}
                          >
                            <Text style={{ color: GRID.dim, fontSize: 14 }}>-</Text>
                          </Pressable>
                        );
                      }

                      const band = bandFor(episode.rating);
                      return (
                        <Pressable
                          key={s.season}
                          onPress={() => setSelected({ season: s.season, episode })}
                          style={{
                            width: CELL_W,
                            height: CELL_H,
                            backgroundColor: band.bg,
                            alignItems: "center",
                            justifyContent: "center",
                            paddingHorizontal: 4,
                          }}
                        >
                          <Text style={{ color: band.fg, fontSize: 16, fontWeight: "800" }}>
                            {episode.rating.toFixed(1)}
                          </Text>
                          <Text
                            numberOfLines={2}
                            style={{ color: band.fg, fontSize: 9, textAlign: "center", marginTop: 1, opacity: 0.9 }}
                          >
                            {episode.title}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}

                {/* Legend */}
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 14 }}>
                  {BANDS.map((b) => (
                    <View key={b.label} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: b.bg }} />
                      <Text style={{ color: GRID.dim, fontSize: 11 }}>{b.label}</Text>
                    </View>
                  ))}
                </View>
                <Text style={{ color: GRID.dim, fontSize: 10, marginTop: 8 }}>PlotBook</Text>
              </View>
            </ScrollView>
          </ScrollView>
        )}

        {/* Details of the tapped episode (not part of the saved PNG) */}
        {selected && (
          <View
            style={{ paddingBottom: insets.bottom + 16 }}
            className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-line bg-surface px-5 pt-5 dark:border-line-dark dark:bg-surface-dark"
          >
            <View className="flex-row items-start justify-between gap-x-3">
              <View className="flex-1">
                <Text className="text-sm text-muted dark:text-muted-dark">
                  Season {selected.season} • Episode {selected.episode.number}
                  {selected.episode.released ? `  •  ${selected.episode.released}` : ""}
                </Text>
                <Text className="mt-0.5 text-xl font-bold text-ink dark:text-ink-dark">{selected.episode.title}</Text>
              </View>
              <Pressable onPress={() => setSelected(null)} hitSlop={12}>
                <XIcon size={20} color={ink} />
              </Pressable>
            </View>

            {selected.episode.overview !== "" && (
              <Text numberOfLines={4} className="mt-2 text-base leading-6 text-muted dark:text-muted-dark">
                {selected.episode.overview}
              </Text>
            )}

            <View className="mt-3 flex-row items-center justify-between">
              <View className="flex-row items-center gap-x-1.5">
                <StarIcon size={22} color={accent} weight="fill" />
                <Text className="text-xl font-bold text-ink dark:text-ink-dark">
                  {selected.episode.rating !== null ? `${selected.episode.rating.toFixed(1)}/10` : "Not rated yet"}
                </Text>
                {selected.episode.source && (
                  <Text className="text-sm text-muted dark:text-muted-dark">
                    {selected.episode.source === "imdb" ? "IMDb" : "TMDB"}
                  </Text>
                )}
              </View>
              {selected.episode.imdbId && (
                <Pressable
                  onPress={() => WebBrowser.openBrowserAsync(`https://www.imdb.com/title/${selected.episode.imdbId}/`)}
                  className="flex-row items-center gap-x-1.5"
                >
                  <Text className="text-base font-semibold text-accent dark:text-accent-dark">Open on IMDb</Text>
                  <ArrowSquareOutIcon size={18} color={accent} />
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default EpisodeGrid;