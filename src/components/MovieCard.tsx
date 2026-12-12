import { Link } from "expo-router";
import { useColorScheme } from "nativewind";
import { Star } from "phosphor-react-native";
import { Image, Text, TouchableOpacity, View } from "react-native";

// Reusable movie card: poster, title, rating and year
const MovieCard = ({
  id,
  poster_path,
  title,
  vote_average,
  release_date,
}: Movie) => {
  const { colorScheme } = useColorScheme();
  const gold = colorScheme === "dark" ? "#FBBF24" : "#D99A00"; // gold token (icons need a color prop)
  const year = release_date?.split("-")[0];

  return (
    <Link href={`/movies/${id}`} asChild>
      <TouchableOpacity className="w-[45%]">
        <Image
          source={{
            uri: poster_path
              ? `https://image.tmdb.org/t/p/w500${poster_path}`
              : "https://placehold.co/300x450/1a1a1a/ffffff.png",
          }}
          style={{ width: "100%", aspectRatio: 2 / 3, borderRadius: 12 }} // Poster shape with rounded corners
          resizeMode="cover"
        />

        <View className="px-1 pt-2">
          <Text
            className="text-base font-bold text-ink dark:text-ink-dark"
            numberOfLines={1}
          >
            {title}
          </Text>

          {/* Rating on the left, year on the right */}
          <View className="mt-1 flex-row items-center justify-between">
            {/* Rating with a gold star, shown only when the movie has votes */}
            {vote_average > 0 ? (
              <View className="flex-row items-center gap-x-1">
                <Star size={14} color={gold} weight="fill" />
                <Text className="text-sm text-muted dark:text-muted-dark">
                  {vote_average.toFixed(1)}
                </Text>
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