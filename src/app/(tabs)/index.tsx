import Layout from "@/components/layout";
import MovieCard from "@/components/MovieCard";
import SearchBar from "@/components/SearchBar";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text } from "react-native";
import { fetchMovies } from "../../../services/api";
import useFetch from "../../../services/useFetch";

const COLUMNS = 2; // Two per row for bigger posters
const PADDING = 16; // Space on the left and right of the list

// Home screen: search bar, title, then movie cards in a 2-column grid
export default function Index() {
  const [query, setQuery] = useState(""); // Already debounced and trimmed by SearchBar

  // autofetch is off because the effect below handles the first load too
  const {
    data: movies,
    loading: moviesLoading,
    error: moviesError,
    refetch,
  } = useFetch(() => fetchMovies({ query }), false);

  // Fetch on mount and whenever the (debounced) query changes
  useEffect(() => {
    refetch();
  }, [query]);

  return (
    <Layout>
      <SearchBar onChangeText={setQuery} />

      {/* Title switches while searching */}
      <Text className="px-4 pb-2 pt-4 text-lg font-bold text-ink dark:text-ink-dark">
        {query ? "Search Results" : "Latest Movies"}
      </Text>

      {moviesLoading && !movies ? (
        // Spinner only on the very first load; later updates keep the old list visible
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
          keyboardShouldPersistTaps="handled" // Cards stay tappable while the keyboard is open
          // Spreads the two cards across the row with an even gap between them
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 20 }}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-muted dark:text-muted-dark">
              No movies found
            </Text>
          }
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