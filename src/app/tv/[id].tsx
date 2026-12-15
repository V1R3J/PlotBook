import GenrePill from "@/components/movie/GenrePill";
import PersonCard from "@/components/movie/PersonCard";
import RatingsAwards from "@/components/movie/RatingsAwards";
import StillViewer from "@/components/movie/StillViewer";
import Trailer from "@/components/movie/Trailer";
import EpisodeGrid from "@/components/tv/EpisodeGrid";
import { Stack, useLocalSearchParams, useRouter, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useColorScheme } from "nativewind";
import { ArrowLeftIcon, ArrowSquareOutIcon, TelevisionIcon } from "phosphor-react-native";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fetchTvDetails } from "../../../services/api";
import useFetch from "../../../services/useFetch";

const IMAGE = "https://image.tmdb.org/t/p";
const REGION = "IN"; // Country for the age rating

// A titled block
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="mt-7">
    <Text className="mb-3 px-5 text-xl font-bold text-ink dark:text-ink-dark">{title}</Text>
    {children}
  </View>
);

// Horizontally scrolling row
const Row = ({ children }: { children: ReactNode }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
  >
    {children}
  </ScrollView>
);

// Details screen for one TV series
const TvDetails = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  // Icons and the spinner need a color prop, so these mirror the theme tokens
  const ink = isDark ? "#F5F5F1" : "#17171A";
  const muted = isDark ? "#A1A1AA" : "#6B6B73";
  const accent = isDark ? "#E11D48" : "#C81E3C";

  const [openStill, setOpenStill] = useState<number | null>(null); // Index of the fullscreen still
  const [showGrid, setShowGrid] = useState(false); // Episode ratings grid
  const { data: show, loading, error } = useFetch(() => fetchTvDetails(id as string));

  // Go back to the previous screen, or home if there is nowhere to go
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const backButton = (
    <Pressable
      onPress={goBack}
      hitSlop={12}
      style={{ top: insets.top + 8 }}
      className="absolute left-4 h-10 w-10 items-center justify-center rounded-full bg-surface dark:bg-surface-dark"
    >
      <ArrowLeftIcon size={22} color={ink} />
    </Pressable>
  );

  if (loading || error || !show) {
    return (
      <View className="flex-1 items-center justify-center bg-bg px-6 dark:bg-bg-dark">
        <Stack.Screen options={{ headerShown: false }} />
        {loading ? (
          <ActivityIndicator size="large" color={accent} />
        ) : (
          <Text className="text-center text-base text-muted dark:text-muted-dark">
            Couldn't load this series. Please try again.
          </Text>
        )}
        {backButton}
      </View>
    );
  }

  const creators = show.created_by;
  const cast = show.credits.cast.slice(0, 15);
  const seasons = show.seasons.filter((s) => s.season_number > 0); // Season 0 is "Specials"

  const videos = show.videos.results.filter((v) => v.site === "YouTube");
  const trailer =
    videos.find((v) => v.type === "Trailer" && v.official) ??
    videos.find((v) => v.type === "Trailer") ??
    videos.find((v) => v.type === "Teaser");

  // Age rating for India, falling back to the US one
  const ratingFor = (region: string) =>
    show.content_ratings.results.find((r) => r.iso_3166_1 === region)?.rating;
  const certification = ratingFor(REGION) || ratingFor("US");

  const stills = show.images.backdrops.slice(0, 20).map((image) => image.file_path);

  const startYear = show.first_air_date?.slice(0, 4);
  const endYear = show.last_air_date?.slice(0, 4);
  // "2016 - 2025" for ended shows, "2016 - Present" for running ones
  const years = startYear
    ? show.status === "Ended" || show.status === "Canceled"
      ? startYear === endYear || !endYear
        ? startYear
        : `${startYear} - ${endYear}`
      : `${startYear} - Present`
    : null;
  const seasonCount = `${show.number_of_seasons} ${show.number_of_seasons === 1 ? "season" : "seasons"}`;
  const meta = [years, certification, seasonCount].filter(Boolean).join("  •  ");

  const language = show.spoken_languages.find((l) => l.iso_639_1 === show.original_language);
  const episodeLength = show.episode_run_time[0] ? `${show.episode_run_time[0]} min` : null;

  // Only facts that TMDB actually has are listed
  const facts = [
    ["Status", show.status],
    ["Type", show.type],
    ["First aired", show.first_air_date],
    ["Last aired", show.last_air_date],
    ["Seasons", String(show.number_of_seasons)],
    ["Episodes", String(show.number_of_episodes)],
    ["Episode length", episodeLength],
    ["Original title", show.original_name !== show.name ? show.original_name : null],
    ["Original language", language?.english_name ?? show.original_language.toUpperCase()],
    ["Spoken languages", show.spoken_languages.map((l) => l.english_name).join(", ")],
    ["Networks", show.networks.map((n) => n.name).join(", ")],
    ["Countries", show.production_countries.map((c) => c.name).join(", ")],
    ["Studios", show.production_companies.map((c) => c.name).join(", ")],
  ].filter(([, value]) => Boolean(value));

  const imdbId = show.external_ids.imdb_id;

  return (
    <View className="flex-1 bg-bg dark:bg-bg-dark">
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>
        {show.poster_path ? (
          <Image
            source={{ uri: `${IMAGE}/w780${show.poster_path}` }}
            className="aspect-[2/3] w-full"
          />
        ) : (
          <View className="aspect-[2/3] w-full items-center justify-center bg-raised dark:bg-raised-dark">
            <TelevisionIcon size={48} color={muted} />
          </View>
        )}

        {/* Info sheet overlaps the poster and casts a soft shadow onto it */}
        <View
          className="-mt-10 rounded-t-3xl bg-bg pt-6 dark:bg-bg-dark"
          style={{ boxShadow: "0px -12px 28px rgba(0, 0, 0, 0.28)" }}
        >
          <View className="px-5">
            <Text className="text-3xl font-bold text-ink dark:text-ink-dark">{show.name}</Text>
            {show.tagline !== "" && (
              <Text className="mt-1 text-base italic text-muted dark:text-muted-dark">{show.tagline}</Text>
            )}
            {meta !== "" && (
              <Text className="mt-2 text-base text-muted dark:text-muted-dark">{meta}</Text>
            )}

            <RatingsAwards
              imdbId={imdbId}
              tmdbRating={show.vote_average}
              tmdbVotes={show.vote_count}
            />

            <View className="mt-4 flex-row flex-wrap gap-2">
              {show.genres.map((genre) => (
                <GenrePill key={genre.id} id={genre.id} name={genre.name} />
              ))}
            </View>
          </View>

          {trailer && (
            <Section title="Trailer">
              <View className="px-5">
                <Trailer videoKey={trailer.key} />
              </View>
            </Section>
          )}

          <Section title="Overview">
            <Text className="px-5 text-lg leading-7 text-muted dark:text-muted-dark">
              {show.overview || "No overview available."}
            </Text>
          </Section>

          {creators.length > 0 && (
            <Section title={creators.length > 1 ? "Creators" : "Creator"}>
              <Row>
                {creators.map((p) => (
                  <PersonCard key={p.id} name={p.name} role="Creator" photo={p.profile_path} />
                ))}
              </Row>
            </Section>
          )}

          {cast.length > 0 && (
            <Section title="Cast">
              <Row>
                {cast.map((p) => (
                  <PersonCard key={p.id} name={p.name} role={p.character} photo={p.profile_path} />
                ))}
              </Row>
            </Section>
          )}

          {seasons.length > 0 && (
            <Section title="Seasons">
              <Row>
                {seasons.map((season) => (
                  <View key={season.id} className="w-40">
                    {season.poster_path ? (
                      <Image
                        source={{ uri: `${IMAGE}/w342${season.poster_path}` }}
                        className="aspect-[2/3] w-full rounded-xl"
                      />
                    ) : (
                      <View className="aspect-[2/3] w-full items-center justify-center rounded-xl bg-raised dark:bg-raised-dark">
                        <TelevisionIcon size={32} color={muted} />
                      </View>
                    )}
                    <Text numberOfLines={1} className="mt-2 text-base font-semibold text-ink dark:text-ink-dark">
                      {season.name}
                    </Text>
                    <Text className="text-sm text-muted dark:text-muted-dark">
                      {[`${season.episode_count} episodes`, season.air_date?.slice(0, 4)]
                        .filter(Boolean)
                        .join("  •  ")}
                    </Text>
                  </View>
                ))}
              </Row>
            </Section>
          )}

          {imdbId && seasons.length > 0 && (
            <Section title="Episode ratings">
              <Pressable
                onPress={() => setShowGrid(true)}
                className="mx-5 h-16 flex-row items-center justify-center gap-x-3 rounded-full border border-line bg-surface dark:border-line-dark dark:bg-surface-dark"
              >
                <Image
                  source={require("../../../assets/images/grid.png")}
                  style={{ width: 32, height: 32 }}
                  resizeMode="contain"
                />
                <Text className="text-base font-semibold text-ink dark:text-ink-dark">
                  View ratings of every episode
                </Text>
              </Pressable>
            </Section>
          )}

          <Section title="Details">
            <View className="mx-5 overflow-hidden rounded-xl border border-line dark:border-line-dark">
              {facts.map(([label, value], i) => (
                <View
                  key={label}
                  className="flex-row border-line dark:border-line-dark"
                  style={{ borderTopWidth: i === 0 ? 0 : 1 }}
                >
                  <View className="w-32 justify-center border-r border-line bg-raised px-3 py-3 dark:border-line-dark dark:bg-raised-dark">
                    <Text className="text-sm font-semibold text-ink dark:text-ink-dark">{label}</Text>
                  </View>
                  <View className="flex-1 justify-center bg-surface px-3 py-3 dark:bg-surface-dark">
                    <Text className="text-base text-ink dark:text-ink-dark">{value}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Section>

          {stills.length > 0 && (
            <Section title="Stills">
              <Row>
                {stills.map((path, i) => (
                  <Pressable key={path} onPress={() => setOpenStill(i)}>
                    <Image
                      source={{ uri: `${IMAGE}/w780${path}` }}
                      className="aspect-video w-72 rounded-xl"
                    />
                  </Pressable>
                ))}
              </Row>
            </Section>
          )}

          {show.keywords.results.length > 0 && (
            <Section title="Keywords">
              <View className="flex-row flex-wrap gap-2 px-5">
                {show.keywords.results.slice(0, 15).map((k) => (
                  <View key={k.id} className="rounded-full bg-raised px-4 py-2 dark:bg-raised-dark">
                    <Text className="text-sm capitalize text-muted dark:text-muted-dark">{k.name}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {(show.reviews.results.length > 0 || imdbId) && (
            <Section title="Reviews">
              <View className="gap-y-3 px-5">
                {show.reviews.results.slice(0, 3).map((review) => (
                  <View
                    key={review.id}
                    className="rounded-xl border border-line bg-surface p-4 dark:border-line-dark dark:bg-surface-dark"
                  >
                    <Text className="text-base font-semibold text-ink dark:text-ink-dark">{review.author}</Text>
                    <Text numberOfLines={5} className="mt-1 text-base leading-6 text-muted dark:text-muted-dark">
                      {review.content}
                    </Text>
                  </View>
                ))}

                {imdbId && (
                  <Pressable
                    onPress={() => WebBrowser.openBrowserAsync(`https://www.imdb.com/title/${imdbId}/reviews/`)}
                    className="h-14 flex-row items-center justify-center gap-x-2 rounded-full border border-line bg-surface dark:border-line-dark dark:bg-surface-dark"
                  >
                    <Text className="text-base font-semibold text-ink dark:text-ink-dark">
                      Read reviews on IMDb
                    </Text>
                    <ArrowSquareOutIcon size={20} color={ink} />
                  </Pressable>
                )}
              </View>
            </Section>
          )}

          {show.recommendations.results.length > 0 && (
            <Section title="You might also like">
              <Row>
                {show.recommendations.results
                  .filter((m) => m.poster_path)
                  .slice(0, 12)
                  .map((m) => (
                    <Pressable
                      key={m.id}
                      className="w-44"
                      onPress={() => router.push(`/tv/${m.id}` as Href)}
                    >
                      <Image
                        source={{ uri: `${IMAGE}/w342${m.poster_path}` }}
                        className="aspect-[2/3] w-full rounded-xl"
                      />
                      <Text numberOfLines={1} className="mt-2 text-base font-medium text-ink dark:text-ink-dark">
                        {m.name}
                      </Text>
                    </Pressable>
                  ))}
              </Row>
            </Section>
          )}
        </View>
      </ScrollView>

      {backButton}

      {showGrid && imdbId && (
        <EpisodeGrid
          imdbId={imdbId}
          tvId={show.id}
          seasonCount={show.number_of_seasons}
          ended={show.status === "Ended" || show.status === "Canceled"}
          showName={show.name}
          posterPath={show.poster_path}
          onClose={() => setShowGrid(false)}
        />
      )}

      {openStill !== null && (
        <StillViewer paths={stills} startIndex={openStill} onClose={() => setOpenStill(null)} />
      )}
    </View>
  );
};

export default TvDetails;