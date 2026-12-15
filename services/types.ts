export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  profile_path: string | null;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  tagline: string;
  overview: string;
  status: string;
  release_date: string;
  runtime: number | null;
  budget: number;
  revenue: number;
  vote_average: number;
  vote_count: number;
  poster_path: string | null;
  original_language: string;
  imdb_id: string | null;
  genres: Genre[];
  spoken_languages: { iso_639_1: string; english_name: string }[];
  production_countries: { iso_3166_1: string; name: string }[];
  production_companies: { id: number; name: string }[];
  belongs_to_collection: { id: number; name: string } | null;

  // Extra blocks added by append_to_response
  credits: { cast: CastMember[]; crew: CrewMember[] };
  videos: { results: Video[] };
  images: { backdrops: { file_path: string }[] };
  keywords: { keywords: { id: number; name: string }[] };
  release_dates: {
    results: { iso_3166_1: string; release_dates: { certification: string }[] }[];
  };
  reviews: { results: { id: string; author: string; content: string }[] };
  recommendations: {
    results: { id: number; title: string; poster_path: string | null }[];
  };
}

// One entry in a mixed movie / TV search or list
export interface MediaItem {
  id: number;
  media_type: "movie" | "tv";
  title: string; // TV "name" is copied here so cards work for both
  release_date: string; // TV "first_air_date" is copied here
  poster_path: string | null;
  vote_average: number;
  overview: string;
  genre_ids: number[];
}

// A TV show with the extra blocks added by append_to_response
export interface TmdbTv {
  id: number;
  name: string;
  original_name: string;
  tagline: string;
  overview: string;
  status: string;
  type: string;
  first_air_date: string;
  last_air_date: string | null;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  vote_average: number;
  vote_count: number;
  poster_path: string | null;
  original_language: string;
  genres: Genre[];
  networks: { id: number; name: string }[];
  created_by: { id: number; name: string; profile_path: string | null }[];
  seasons: {
    id: number;
    name: string;
    season_number: number;
    episode_count: number;
    poster_path: string | null;
    air_date: string | null;
  }[];
  spoken_languages: { iso_639_1: string; english_name: string }[];
  production_countries: { iso_3166_1: string; name: string }[];
  production_companies: { id: number; name: string }[];
  external_ids: { imdb_id: string | null };
  credits: { cast: CastMember[]; crew: CrewMember[] };
  videos: { results: Video[] };
  images: { backdrops: { file_path: string }[] };
  keywords: { results: { id: number; name: string }[] };
  content_ratings: { results: { iso_3166_1: string; rating: string }[] };
  reviews: { results: { id: string; author: string; content: string }[] };
  recommendations: {
    results: { id: number; name: string; poster_path: string | null }[];
  };
}