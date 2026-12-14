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