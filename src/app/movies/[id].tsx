import GenrePill from "@/components/movie/GenrePill";
import PersonCard from "@/components/movie/PersonCard";
import RatingsAwards from "@/components/movie/RatingsAwards";
import StillViewer from "@/components/movie/StillViewer";
import Trailer from "@/components/movie/Trailer";
import { Stack, useLocalSearchParams, usePathname, useRouter, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useColorScheme } from "nativewind";
import { ArrowLeftIcon, ArrowSquareOutIcon, FilmSlateIcon } from "phosphor-react-native";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fetchMovieDetails } from "../../../services/api";
import useFetch from "../../../services/useFetch";

const IMAGE = "https://image.tmdb.org/t/p";
const REGION = "IN"; // Country for the age rating

// $160M style; TMDB uses 0 when the figure is unknown
const money = (value: number) => (value > 0 ? `$${(value / 1_000_000).toFixed(1)}M` : null);

// A titled block that is only rendered when its content is passed in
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

// Details screen for one movie
const MovieDetailsScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const pathname = usePathname(); // e.g. /movie/123
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  // Icons and the spinner need a color prop, so these mirror the theme tokens
  const ink = isDark ? "#F5F5F1" : "#17171A";
  const muted = isDark ? "#A1A1AA" : "#6B6B73";
  const accent = isDark ? "#E11D48" : "#C81E3C";

  const [openStill, setOpenStill] = useState<number | null>(null); // Index of the fullscreen still
  const { data: movie, loading, error } = useFetch(() => fetchMovieDetails(id as string));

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

  if (loading || error || !movie) {
    return (
      <View className="flex-1 items-center justify-center bg-bg px-6 dark:bg-bg-dark">
        <Stack.Screen options={{ headerShown: false }} />
        {loading ? (
          <ActivityIndicator size="large" color={accent} />
        ) : (
          <Text className="text-center text-base text-muted dark:text-muted-dark">
            Couldn't load this movie. Please try again.
          </Text>
        )}
        {backButton}
      </View>
    );
  }

  const directors = movie.credits.crew.filter((p) => p.job === "Director");
  const writers = movie.credits.crew.filter((p) => ["Screenplay", "Writer", "Story"].includes(p.job));
  const cast = movie.credits.cast.slice(0, 15);

  const videos = movie.videos.results.filter((v) => v.site === "YouTube");
  const trailer =
    videos.find((v) => v.type === "Trailer" && v.official) ??
    videos.find((v) => v.type === "Trailer") ??
    videos.find((v) => v.type === "Teaser");

  // Age rating for India, falling back to the US one
  const certificationFor = (region: string) =>
    movie.release_dates.results
      .find((r) => r.iso_3166_1 === region)
      ?.release_dates.find((r) => r.certification)?.certification;
  const certification = certificationFor(REGION) || certificationFor("US");

  const stills = movie.images.backdrops.slice(0, 20).map((image) => image.file_path);

  const year = movie.release_date?.slice(0, 4);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const meta = [year, certification, runtime].filter(Boolean).join("  •  ");
  const language = movie.spoken_languages.find((l) => l.iso_639_1 === movie.original_language);

  // Only facts that TMDB actually has are listed
  const facts = [
    ["Status", movie.status],
    ["Release date", movie.release_date],
    ["Original title", movie.original_title !== movie.title ? movie.original_title : null],
    ["Original language", language?.english_name ?? movie.original_language.toUpperCase()],
    ["Spoken languages", movie.spoken_languages.map((l) => l.english_name).join(", ")],
    ["Writers", [...new Set(writers.map((w) => w.name))].join(", ")],
    ["Countries", movie.production_countries.map((c) => c.name).join(", ")],
    ["Studios", movie.production_companies.map((c) => c.name).join(", ")],
    ["Collection", movie.belongs_to_collection?.name],
    ["Budget", money(movie.budget)],
    ["Revenue", money(movie.revenue)],
  ].filter(([, value]) => Boolean(value));

  return (
    <View className="flex-1 bg-bg dark:bg-bg-dark">
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>
        {movie.poster_path ? (
          <Image
            source={{ uri: `${IMAGE}/w780${movie.poster_path}` }}
            className="aspect-[2/3] w-full"
          />
        ) : (
          <View className="aspect-[2/3] w-full items-center justify-center bg-raised dark:bg-raised-dark">
            <FilmSlateIcon size={48} color={muted} />
          </View>
        )}

        {/* Info sheet overlaps the poster and casts a soft shadow onto it */}
        <View
          className="-mt-10 rounded-t-3xl bg-bg pt-6 dark:bg-bg-dark"
          style={{ boxShadow: "0px -12px 28px rgba(0, 0, 0, 0.28)" }}
        >
          <View className="px-5">
            <Text className="text-3xl font-bold text-ink dark:text-ink-dark">{movie.title}</Text>
            {movie.tagline !== "" && (
              <Text className="mt-1 text-base italic text-muted dark:text-muted-dark">{movie.tagline}</Text>
            )}
            {meta !== "" && (
              <Text className="mt-2 text-base text-muted dark:text-muted-dark">{meta}</Text>
            )}

            <RatingsAwards
              imdbId={movie.imdb_id}
              tmdbRating={movie.vote_average}
              tmdbVotes={movie.vote_count}
            />

            <View className="mt-4 flex-row flex-wrap gap-2">
              {movie.genres.map((genre) => (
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
              {movie.overview || "No overview available."}
            </Text>
          </Section>

          {directors.length > 0 && (
            <Section title={directors.length > 1 ? "Directors" : "Director"}>
              <Row>
                {directors.map((p) => (
                  <PersonCard key={p.id} name={p.name} role="Director" photo={p.profile_path} />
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

          {movie.keywords.keywords.length > 0 && (
            <Section title="Keywords">
              <View className="flex-row flex-wrap gap-2 px-5">
                {movie.keywords.keywords.slice(0, 15).map((k) => (
                  <View key={k.id} className="rounded-full bg-raised px-4 py-2 dark:bg-raised-dark">
                    <Text className="text-sm capitalize text-muted dark:text-muted-dark">{k.name}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {(movie.reviews.results.length > 0 || movie.imdb_id) && (
            <Section title="Reviews">
              <View className="gap-y-3 px-5">
                {movie.reviews.results.slice(0, 3).map((review) => (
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

                {movie.imdb_id && (
                  <Pressable
                    onPress={() =>
                      WebBrowser.openBrowserAsync(`https://www.imdb.com/title/${movie.imdb_id}/reviews/`)
                    }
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

          {movie.recommendations.results.length > 0 && (
            <Section title="You might also like">
              <Row>
                {movie.recommendations.results
                  .filter((m) => m.poster_path)
                  .slice(0, 12)
                  .map((m) => (
                    <Pressable
                      key={m.id}
                      className="w-44"
                      onPress={() => router.push(pathname.replace(String(id), String(m.id)) as Href)}
                    >
                      <Image
                        source={{ uri: `${IMAGE}/w342${m.poster_path}` }}
                        className="aspect-[2/3] w-full rounded-xl"
                      />
                      <Text numberOfLines={1} className="mt-2 text-base font-medium text-ink dark:text-ink-dark">
                        {m.title}
                      </Text>
                    </Pressable>
                  ))}
              </Row>
            </Section>
          )}
        </View>
      </ScrollView>

      {backButton}

      {openStill !== null && (
        <StillViewer paths={stills} startIndex={openStill} onClose={() => setOpenStill(null)} />
      )}
    </View>
  );
};

export default MovieDetailsScreen;