export const TMDB_CONFIG = {
  BASE_URL: "https://api.themoviedb.org/3", // No trailing slash (endpoints add their own)
  API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY,
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`, // Backticks so the key is inserted
  },
};

// Fetches popular movies, or search results when a query is given
export const fetchMovies = async ({ query }: { query: string }) => {
  const endpoint = query
    ? `${TMDB_CONFIG.BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
    : `${TMDB_CONFIG.BASE_URL}/discover/movie?sort_by=popularity.desc`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: TMDB_CONFIG.headers,
  });

  // Include the status so you can tell a bad token (401) from a bad URL (404)
  if (!response.ok) {
    throw new Error(`Failed to fetch movies! ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.results; // TMDB puts the movies in "results"
};