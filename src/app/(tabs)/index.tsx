import Layout from "@/components/layout";
import MovieCard from "@/components/MovieCard";
import { ActivityIndicator, FlatList, Text } from "react-native";
import { fetchMovies } from "../../../services/api";
import useFetch from "../../../services/useFetch";

const COLUMNS = 3;
const PADDING = 16; // Space on the left and right of the list
const GAP = 12; // Space between columns

// Home screen: title, then movie cards in a 3-column grid
export default function Index() {
  const {
    data: movies,
    loading: moviesLoading,
    error: moviesError,
  } = useFetch(() => fetchMovies({ query: "" }));

  return (
    <Layout>
      {/* Title shows first, before loading, error or list */}
      <Text className="px-4 pb-2 pt-4 text-lg font-bold text-ink dark:text-ink-dark">
        Latest Movies
      </Text>

      {moviesLoading ? (
        <ActivityIndicator size="large" className="mt-10 self-center" />
      ) : moviesError ? (
        <Text className="p-4 text-accent dark:text-accent-dark">
          Error: {moviesError.message}
        </Text>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id.toString()}
          numColumns={COLUMNS}
          renderItem={({ item }) => <MovieCard {...item} />}
          columnWrapperStyle={{ gap: GAP, marginBottom: 16 }}
          // Side padding for the grid, bottom padding to clear the floating tab bar
          contentContainerStyle={{
            paddingHorizontal: PADDING,
            paddingBottom: 112,
          }}
        />
      )}
    </Layout>
  );
}