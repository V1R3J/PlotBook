import type { MediaItem, TmdbMovie, TmdbTv } from "./types";

export const TMDB_CONFIG = {
  BASE_URL: "https://api.themoviedb.org/3", // No trailing slash (endpoints add their own)
  API_KEY: process.env.EXPO_PUBLIC_MOVIE_API_KEY, // TMDB "API Read Access Token"
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_MOVIE_API_KEY}`, // Backticks so the key is inserted
  },
};

// Popular movies, or movies AND TV shows matching the query
export const fetchMovies = async ({ query }: { query: string }): Promise<MediaItem[]> => {
  const endpoint = query
    ? `${TMDB_CONFIG.BASE_URL}/search/multi?query=${encodeURIComponent(query)}`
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

  // search/multi also returns people; keep movies and shows, and give both the same fields
  return data.results
    .filter((item: any) => !query || item.media_type === "movie" || item.media_type === "tv")
    .map((item: any) => ({
      ...item,
      media_type: item.media_type ?? "movie", // discover/movie results have no media_type
      title: item.title ?? item.name,
      release_date: item.release_date ?? item.first_air_date ?? "",
    }));
};

// Fetches one movie with cast, crew, videos and more in a single request
export const fetchMovieDetails = async (movieId: string): Promise<TmdbMovie> => {
  const extras = [
    "credits",
    "videos",
    "images",
    "keywords",
    "release_dates",
    "reviews",
    "recommendations",
  ].join(",");

  const response = await fetch(
    `${TMDB_CONFIG.BASE_URL}/movie/${movieId}?append_to_response=${extras}&include_image_language=en,null`,
    { method: "GET", headers: TMDB_CONFIG.headers },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch movie details! ${response.status} ${response.statusText}`);
  }

  return response.json();
};

// Fetches one TV show with cast, crew, videos and more in a single request
export const fetchTvDetails = async (tvId: string): Promise<TmdbTv> => {
  const extras = [
    "credits",
    "videos",
    "images",
    "keywords",
    "content_ratings",
    "reviews",
    "recommendations",
    "external_ids",
  ].join(",");

  const response = await fetch(
    `${TMDB_CONFIG.BASE_URL}/tv/${tvId}?append_to_response=${extras}&include_image_language=en,null`,
    { method: "GET", headers: TMDB_CONFIG.headers },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch show details! ${response.status} ${response.statusText}`);
  }

  return response.json();
};