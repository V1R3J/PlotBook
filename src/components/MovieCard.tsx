import { Link } from "expo-router";
import { useColorScheme } from "nativewind";
import { FilmSlateIcon, StarIcon, TelevisionIcon } from "phosphor-react-native";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface Props {
  id: number;
  poster_path: string | null;
  title: string; // For a series this holds its name
  vote_average: number;
  release_date: string; // For a series this holds its first air date
  media_type?: "movie" | "tv"; // Missing means a movie
}

// Reusable card for movies and series: poster, type badge, title, rating and year
const MovieCard = ({ id, poster_path, title, vote_average, release_date, media_type = "movie" }: Props) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const gold = isDark ? "#FBBF24" : "#D99A00"; // gold token (icons need a color prop)
  const ink = isDark ? "#F5F5F1" : "#17171A"; // ink token
  const year = release_date?.split("-")[0];

  const isSeries = media_type === "tv";
  const BadgeIcon = isSeries ? TelevisionIcon : FilmSlateIcon;

  return (
    <Link href={isSeries ? `/tv/${id}` : `/movies/${id}`} asChild>
      <TouchableOpacity className="w-[45%]">
        <View>
          <Image
            source={{
              uri: poster_path
                ? `https://image.tmdb.org/t/p/w500${poster_path}`
                : "https://placehold.co/300x450/1a1a1a/ffffff.png",
            }}
            style={{ width: "100%", aspectRatio: 2 / 3, borderRadius: 12 }} // Poster shape with rounded corners
            resizeMode="cover"
          />

          {/* Badge in the poster's top-left corner */}
          <View className="absolute left-2 top-2 flex-row items-center gap-x-1 rounded-full bg-surface/90 px-2 py-1 dark:bg-surface-dark/90">
            <BadgeIcon size={12} color={ink} weight="fill" />
            <Text className="text-xs font-semibold text-ink dark:text-ink-dark">
              {isSeries ? "Series" : "Movie"}
            </Text>
          </View>
        </View>

        <View className="px-1 pt-2">
          <Text className="text-base font-bold text-ink dark:text-ink-dark" numberOfLines={1}>
            {title}
          </Text>

          {/* Rating on the left, year on the right */}
          <View className="mt-1 flex-row items-center justify-between">
            {/* Rating with a gold star, shown only when there are votes */}
            {vote_average > 0 ? (
              <View className="flex-row items-center gap-x-1">
                <StarIcon size={14} color={gold} weight="fill" />
                <Text className="text-sm text-muted dark:text-muted-dark">{vote_average.toFixed(1)}</Text>
              </View>
            ) : (
              <View /> // Empty spacer keeps the year on the right when there's no rating
            )}

            <Text className="text-sm text-muted dark:text-muted-dark">{year}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
};

export default MovieCard;