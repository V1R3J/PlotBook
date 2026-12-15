import { useColorScheme } from "nativewind";
import {
  AlienIcon,
  BankIcon,
  BooksIcon,
  CompassIcon,
  DetectiveIcon,
  FilmSlateIcon,
  GhostIcon,
  HeartIcon,
  KnifeIcon,
  LightningIcon,
  MagicWandIcon,
  MaskHappyIcon,
  MusicNotesIcon,
  PaintBrushIcon,
  ShieldIcon,
  SmileyIcon,
  SwordIcon,
  TelevisionIcon,
  UsersThreeIcon,
  VideoCameraIcon,
  type Icon,
} from "phosphor-react-native";
import { Text, View } from "react-native";

// TMDB genre id -> icon
const GENRE_ICONS: Record<number, Icon> = {
  28: LightningIcon, // Action
  12: CompassIcon, // Adventure
  16: PaintBrushIcon, // Animation
  35: SmileyIcon, // Comedy
  80: KnifeIcon, // Crime
  99: VideoCameraIcon, // Documentary
  18: MaskHappyIcon, // Drama
  10751: UsersThreeIcon, // Family
  14: MagicWandIcon, // Fantasy
  36: BankIcon, // History
  27: GhostIcon, // Horror
  10402: MusicNotesIcon, // Music
  9648: DetectiveIcon, // Mystery
  10749: HeartIcon, // Romance
  878: AlienIcon, // Science Fiction
  10770: TelevisionIcon, // TV Movie
  53: BooksIcon, // Thriller
  10752: ShieldIcon, // War
  37: SwordIcon, // Western

  // TV-only genres
  10759: LightningIcon, // Action & Adventure
  10762: SmileyIcon, // Kids
  10763: TelevisionIcon, // News
  10764: UsersThreeIcon, // Reality
  10765: AlienIcon, // Sci-Fi & Fantasy
  10766: HeartIcon, // Soap
  10767: MusicNotesIcon, // Talk
  10768: ShieldIcon, // War & Politics
};

const GenrePill = ({ id, name }: { id: number; name: string }) => {
  const { colorScheme } = useColorScheme();
  const accent = colorScheme === "dark" ? "#E11D48" : "#C81E3C"; // accent token
  const GenreIcon = GENRE_ICONS[id] ?? FilmSlateIcon;

  return (
    <View className="flex-row items-center gap-x-1.5 rounded-full border border-line bg-surface px-4 py-2 dark:border-line-dark dark:bg-surface-dark">
      <GenreIcon size={18} color={accent} weight="fill" />
      <Text className="text-sm font-medium text-ink dark:text-ink-dark">{name}</Text>
    </View>
  );
};

export default GenrePill;