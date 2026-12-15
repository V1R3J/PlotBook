import AsyncStorage from "@react-native-async-storage/async-storage";
import { TMDB_CONFIG } from "./api";

export interface Episode {
  number: number;
  title: string;
  released: string | null; // "2019-05-12"
  rating: number | null; // null when neither IMDb nor TMDB has a usable rating
  source: "imdb" | "tmdb" | null; // Where the rating came from
  imdbId: string | null; // For the "Open on IMDb" link
  overview: string; // Plot summary (from TMDB)
}

export interface SeasonRatings {
  season: number;
  episodes: Episode[];
}

const DAY = 24 * 60 * 60 * 1000;
const BATCH_SIZE = 4; // Seasons requested at the same time
const MIN_TMDB_VOTES = 3; // A TMDB rating with fewer votes is too random to show

// Layer 1: lives until the app is closed. Stores the promise, so two taps
// on the button share one request instead of starting two.
const memory = new Map<string, Promise<SeasonRatings[]>>();

interface OmdbEpisode {
  number: number;
  title: string;
  released: string | null;
  rating: number | null;
  imdbId: string;
}

interface OmdbSeason {
  Response: "True" | "False";
  Error?: string;
  Episodes?: { Title: string; Released: string; Episode: string; imdbRating: string; imdbID: string }[];
}

// IMDb ratings (through OMDb) for one season
const fetchOmdbSeason = async (imdbId: string, season: number): Promise<OmdbEpisode[]> => {
  const response = await fetch(
    `https://www.omdbapi.com/?i=${imdbId}&Season=${season}&apikey=${process.env.EXPO_PUBLIC_OMDB_KEY}`,
  );
  if (!response.ok) throw new Error(`OMDb request failed (${response.status})`);

  const data: OmdbSeason = await response.json();
  if (data.Response === "False") {
    // A bad key or the daily limit must fail loudly and must not be cached
    if (/limit|api key/i.test(data.Error ?? "")) throw new Error(data.Error);
    return []; // This season just isn't on OMDb
  }

  return (data.Episodes ?? []).map((e) => {
    const rating = parseFloat(e.imdbRating);
    return {
      number: parseInt(e.Episode, 10),
      title: e.Title,
      released: e.Released === "N/A" ? null : e.Released,
      rating: Number.isNaN(rating) ? null : rating,
      imdbId: e.imdbID,
    };
  });
};

interface TmdbEpisode {
  episode_number: number;
  name: string;
  air_date: string | null;
  overview: string;
  vote_average: number;
  vote_count: number;
}

// Episode names, plots and backup ratings from TMDB. A failure here only means fewer details.
const fetchTmdbSeason = async (tvId: number, season: number): Promise<TmdbEpisode[]> => {
  try {
    const response = await fetch(`${TMDB_CONFIG.BASE_URL}/tv/${tvId}/season/${season}`, {
      headers: TMDB_CONFIG.headers,
    });
    if (!response.ok) return [];
    const data = await response.json();
    return data.episodes ?? [];
  } catch {
    return [];
  }
};

// Combine both sources: IMDb rating first, TMDB rating only to fill the gaps
const mergeSeason = (season: number, omdb: OmdbEpisode[], tmdb: TmdbEpisode[]): SeasonRatings => {
  const imdbByNumber = new Map(omdb.map((e) => [e.number, e]));
  const tmdbByNumber = new Map(tmdb.map((e) => [e.episode_number, e]));
  const numbers = [...new Set([...imdbByNumber.keys(), ...tmdbByNumber.keys()])].sort((a, b) => a - b);

  const episodes = numbers.map((number): Episode => {
    const imdb = imdbByNumber.get(number);
    const tmdbEp = tmdbByNumber.get(number);

    let rating: number | null = null;
    let source: Episode["source"] = null;
    if (imdb?.rating != null) {
      rating = imdb.rating;
      source = "imdb";
    } else if (tmdbEp && tmdbEp.vote_count >= MIN_TMDB_VOTES && tmdbEp.vote_average > 0) {
      rating = Math.round(tmdbEp.vote_average * 10) / 10;
      source = "tmdb";
    }

    return {
      number,
      title: imdb?.title ?? tmdbEp?.name ?? `Episode ${number}`,
      released: imdb?.released ?? tmdbEp?.air_date ?? null,
      rating,
      source,
      imdbId: imdb?.imdbId ?? null,
      overview: (tmdbEp?.overview ?? "").slice(0, 400), // Keeps the saved data small
    };
  });

  return { season, episodes };
};

const fetchAllSeasons = async (imdbId: string, tvId: number, seasonCount: number): Promise<SeasonRatings[]> => {
  const numbers = Array.from({ length: seasonCount }, (_, i) => i + 1);
  const results: SeasonRatings[] = [];
  for (let i = 0; i < numbers.length; i += BATCH_SIZE) {
    const batch = numbers.slice(i, i + BATCH_SIZE).map(async (n) => {
      const [omdb, tmdb] = await Promise.all([fetchOmdbSeason(imdbId, n), fetchTmdbSeason(tvId, n)]);
      return mergeSeason(n, omdb, tmdb);
    });
    results.push(...(await Promise.all(batch)));
  }
  return results;
};

// Ratings of every episode: memory first, then the phone's storage, then the network.
// Finished shows are kept for 30 days, running shows for 1 day.
export const fetchEpisodeRatings = (
  imdbId: string,
  tvId: number,
  seasonCount: number,
  ended: boolean,
): Promise<SeasonRatings[]> => {
  // The season count is part of the key, so a new season starts a fresh entry
  const key = `episode-grid:v2:${imdbId}:${seasonCount}`;
  const maxAge = ended ? 30 * DAY : DAY;

  const cached = memory.get(key);
  if (cached) return cached;

  const load = (async () => {
    try {
      const saved = await AsyncStorage.getItem(key);
      if (saved) {
        const { savedAt, data } = JSON.parse(saved) as { savedAt: number; data: SeasonRatings[] };
        if (Date.now() - savedAt < maxAge) return data;
      }
    } catch {
      // Unreadable storage just means a fresh download
    }

    const data = await fetchAllSeasons(imdbId, tvId, seasonCount);
    try {
      await AsyncStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
    } catch {
      // Not being able to save is fine; the data is still returned
    }
    return data;
  })();

  memory.set(key, load);
  load.catch(() => memory.delete(key)); // A failed attempt is never kept, so Retry works
  return load;
};