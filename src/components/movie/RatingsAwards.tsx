import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { fetchOmdbInfo, type OmdbInfo } from "../../../services/omdb";

// Brand logos; the file names are case-sensitive
const LOGOS = {
  imdb: require("../../../assets/images/imdb.png"),
  rotten: require("../../../assets/images/rotten.png"),
  metacritic: require("../../../assets/images/metacritic.png"),
  tmdb: require("../../../assets/images/tmdb.png"),
  award: require("../../../assets/images/award.png"),
};

interface Props {
  imdbId: string | null;
  tmdbRating: number;
  tmdbVotes: number;
}

interface Rating {
  source: string;
  value: string;
  note?: string;
  logo: number;
}

// Ratings from IMDb, Rotten Tomatoes, Metacritic and TMDB, plus an awards box
const RatingsAwards = ({ imdbId, tmdbRating, tmdbVotes }: Props) => {
  const [info, setInfo] = useState<OmdbInfo | null>(null);

  useEffect(() => {
    let active = true; // Ignore the response if the screen has moved on
    setInfo(null);
    if (!imdbId) return;

    fetchOmdbInfo(imdbId)
      .then((data) => active && setInfo(data))
      .catch((error) => console.log("[omdb]", error.message));

    return () => {
      active = false;
    };
  }, [imdbId]);

  const known = (value?: string) => (value && value !== "N/A" ? value : null);
  const fromSource = (source: string) =>
    known(info?.Ratings?.find((r) => r.Source === source)?.Value);

  const imdb = known(info?.imdbRating);
  const imdbVotes = known(info?.imdbVotes);
  const tomatoes = fromSource("Rotten Tomatoes");
  const metacritic = fromSource("Metacritic");

  // Only the ratings that exist are shown
  const ratings: Rating[] = [];
  if (imdb) {
    ratings.push({
      source: "IMDb",
      value: `${imdb}/10`,
      note: imdbVotes ? `${imdbVotes} votes` : undefined,
      logo: LOGOS.imdb,
    });
  }
  if (tomatoes)
    ratings.push({
      source: "Rotten Tomatoes",
      value: tomatoes,
      logo: LOGOS.rotten,
    });
  if (metacritic)
    ratings.push({
      source: "Metacritic",
      value: metacritic,
      logo: LOGOS.metacritic,
    });
  if (tmdbVotes > 0) {
    ratings.push({
      source: "TMDB",
      value: `${tmdbRating.toFixed(1)}/10`,
      note: `${tmdbVotes.toLocaleString("en-US")} votes`,
      logo: LOGOS.tmdb,
    });
  }

  // Show the box only for actual wins, not nominations alone
  const awards = known(info?.Awards);
  const hasWon = awards !== null && /\b(won|wins?)\b/i.test(awards);

  return (
    <View>
      <View className="mt-4 flex-row flex-wrap gap-2">
        {ratings.map(({ source, value, note, logo }) => (
          <View
            key={source}
            className="min-w-[46%] flex-1 rounded-xl border border-line bg-surface p-3 dark:border-line-dark dark:bg-surface-dark"
          >
            <View className="flex-row items-center gap-x-2">
              <Image
                source={logo}
                style={{ width: 24, height: 24 }}
                contentFit="contain"
              />
              {/* flex-1 keeps the label inside the card; long names shrink to fit on one line */}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                className="flex-1 text-sm text-muted dark:text-muted-dark"
              >
                {source}
              </Text>
            </View>
            <Text className="mt-1 text-xl font-bold text-ink dark:text-ink-dark">
              {value}
            </Text>
            {note && (
              <Text className="text-xs text-muted dark:text-muted-dark">
                {note}
              </Text>
            )}
          </View>
        ))}
      </View>

      {hasWon && (
        <View className="mt-3 flex-row items-center gap-x-3 rounded-xl border border-gold bg-surface p-4 dark:border-gold-dark dark:bg-surface-dark">
          <Image
            source={LOGOS.award}
            style={{ width: 44, height: 44 }}
            contentFit="contain"
          />
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink dark:text-ink-dark">
              Awards
            </Text>
            <Text className="mt-0.5 text-base text-muted dark:text-muted-dark">
              {awards}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default RatingsAwards;