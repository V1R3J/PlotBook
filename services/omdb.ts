export interface OmdbInfo {
  Response: "True" | "False";
  Error?: string;
  imdbRating: string; // "8.7" or "N/A"
  imdbVotes: string; // "2,345,678" or "N/A"
  Awards: string; // "Won 4 Oscars. 159 wins & 220 nominations total" or "N/A"
  Ratings: { Source: string; Value: string }[];
}

// Looks up a movie or series on OMDb by its IMDb id (for example "tt0133093")
export const fetchOmdbInfo = async (imdbId: string): Promise<OmdbInfo> => {
  const response = await fetch(
    `https://www.omdbapi.com/?i=${imdbId}&apikey=${process.env.EXPO_PUBLIC_OMDB_KEY}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch OMDb data! ${response.status}`);
  }

  const data: OmdbInfo = await response.json();
  // OMDb reports problems such as a bad key or the daily limit in the body
  if (data.Response === "False") throw new Error(data.Error ?? "OMDb request failed");
  return data;
};